import { cache } from 'react'
import type { User as SupabaseUser } from '@supabase/supabase-js'
import { prisma } from '@/lib/prisma'
import { createAdminClient } from '@/lib/supabase/admin'
import { Prisma, type UserRole } from '@prisma/client'

/**
 * Mendapatkan atau otomatis membuat profil user di tabel public.users
 * berdasarkan session Supabase Auth yang sedang aktif.
 * Dimemoize per-request menggunakan React cache().
 */
export const getOrCreateDbUser = cache(async (supabaseUser: SupabaseUser | null) => {
  if (!supabaseUser || !supabaseUser.email) {
    return null
  }

  // 1. Cari user berdasarkan supabaseAuthId atau email
  let dbUser = await prisma.user.findFirst({
    where: {
      OR: [
        { supabaseAuthId: supabaseUser.id },
        { email: supabaseUser.email },
      ],
    },
    include: {
      createdBy: {
        select: { id: true, fullName: true, role: true },
      },
    },
  })

  // 2. Jika user ditemukan tapi supabaseAuthId belum sinkron, perbarui
  if (dbUser) {
    if (dbUser.supabaseAuthId !== supabaseUser.id) {
      dbUser = await prisma.user.update({
        where: { id: dbUser.id },
        data: { supabaseAuthId: supabaseUser.id },
        include: {
          createdBy: {
            select: { id: true, fullName: true, role: true },
          },
        },
      })
    }
    return dbUser
  }

  // 3. Jika belum ada sama sekali di tabel public.users, buat baru otomatis
  // Jika belum ada SUPER_ADMIN di database, jadikan user pertama ini SUPER_ADMIN
  const superAdminCount = await prisma.user.count({
    where: { role: 'SUPER_ADMIN' },
  })
  const initialRole: UserRole = superAdminCount === 0 ? 'SUPER_ADMIN' : 'ADMIN'

  try {
    dbUser = await prisma.user.create({
      data: {
        supabaseAuthId: supabaseUser.id,
        email: supabaseUser.email,
        fullName:
          supabaseUser.user_metadata?.full_name ||
          supabaseUser.email.split('@')[0] ||
          'Admin',
        role: initialRole,
      },
      include: {
        createdBy: {
          select: { id: true, fullName: true, role: true },
        },
      },
    })
    return dbUser
  } catch (err: unknown) {
    // Penanganan race-condition (konkurensi Next.js SSR):
    // Jika proses lain baru saja menyisipkan user ini (P2002 Unique constraint)
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === 'P2002'
    ) {
      return await prisma.user.findFirst({
        where: {
          OR: [
            { supabaseAuthId: supabaseUser.id },
            { email: supabaseUser.email },
          ],
        },
        include: {
          createdBy: {
            select: { id: true, fullName: true, role: true },
          },
        },
      })
    }
    throw err
  }
})

/**
 * Mengambil data auth session dan record profil DB user saat ini secara efisien.
 * Menggunakan React cache() sehingga Layout & Page tidak memicu query berulang.
 */
export const getCurrentDbUser = cache(async () => {
  const { createClient } = await import('@/lib/supabase/server')
  const supabase = await createClient()
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser()

  if (!authUser) return null
  const dbUser = await getOrCreateDbUser(authUser)
  return { authUser, dbUser }
})

export interface GetUsersParams {
  search?: string
  role?: UserRole | 'ALL'
  status?: 'ALL' | 'ACTIVE' | 'INACTIVE'
  page?: number
  pageSize?: number
}

/**
 * Mendapatkan daftar seluruh user dengan filter, pencarian, dan pagination
 */
export async function getUsers(params?: GetUsersParams) {
  const {
    search = '',
    role = 'ALL',
    status = 'ALL',
    page = 1,
    pageSize = 20,
  } = params || {}

  const where: Prisma.UserWhereInput = {}

  if (search.trim()) {
    where.OR = [
      { fullName: { contains: search.trim(), mode: 'insensitive' } },
      { email: { contains: search.trim(), mode: 'insensitive' } },
    ]
  }

  if (role !== 'ALL') {
    where.role = role
  }

  if (status === 'ACTIVE') {
    where.isActive = true
  } else if (status === 'INACTIVE') {
    where.isActive = false
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        _count: {
          select: {
            tournaments: true,
          },
        },
      },
    }),
    prisma.user.count({ where }),
  ])

  return {
    users,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  }
}

/**
 * Mendapatkan detail user berdasarkan ID
 */
export async function getUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    include: {
      _count: {
        select: {
          tournaments: true,
        },
      },
    },
  })
}

export interface CreateUserData {
  email: string
  password: string
  fullName: string
  role: UserRole
  createdById?: string | null
}

/**
 * Membuat user baru via Supabase Admin API dan menyimpannya ke tabel public.users
 */
export async function createUser(data: CreateUserData) {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!serviceRoleKey || serviceRoleKey.includes('placeholder')) {
    throw new Error(
      'SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi di file .env. Diperlukan untuk membuat user Supabase Auth secara programmatic.'
    )
  }

  // 1. Cek apakah email sudah terdaftar di database
  const existingUser = await prisma.user.findUnique({
    where: { email: data.email },
  })

  if (existingUser) {
    throw new Error(`Email ${data.email} sudah terdaftar di sistem.`)
  }

  // 2. Buat akun di Supabase Auth
  const adminClient = createAdminClient()
  const { data: authData, error: authError } =
    await adminClient.auth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: true,
      user_metadata: {
        full_name: data.fullName,
      },
    })

  if (authError || !authData.user) {
    throw new Error(
      `Gagal mendaftarkan akun di Supabase Auth: ${authError?.message || 'Unknown error'}`
    )
  }

  // 3. Simpan profil ke public.users
  const newUser = await prisma.user.create({
    data: {
      supabaseAuthId: authData.user.id,
      email: data.email,
      fullName: data.fullName,
      role: data.role,
      isActive: true,
      createdById: data.createdById || null,
    },
  })

  return newUser
}

/**
 * Mengambil daftar Operator/Wasit yang dibuat oleh Admin tertentu
 */
export async function getOperatorsByAdmin(adminId: string, search?: string) {
  const where: Prisma.UserWhereInput = {
    createdById: adminId,
    role: 'OPERATOR',
  }

  if (search && search.trim()) {
    where.OR = [
      { fullName: { contains: search.trim(), mode: 'insensitive' } },
      { email: { contains: search.trim(), mode: 'insensitive' } },
    ]
  }

  return prisma.user.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      createdBy: {
        select: {
          id: true,
          fullName: true,
          email: true,
          role: true,
          _count: {
            select: {
              tournaments: {
                where: { deletedAt: null },
              },
            },
          },
        },
      },
      _count: {
        select: {
          matchConfirms: true,
        },
      },
    },
  })
}

export interface UpdateUserData {
  fullName?: string
  role?: UserRole
  isActive?: boolean
}

/**
 * Memperbarui profil dan role user
 */
export async function updateUser(
  id: string,
  data: UpdateUserData,
  currentUserId?: string
) {
  const targetUser = await prisma.user.findUnique({
    where: { id },
  })

  if (!targetUser) {
    throw new Error('Pengguna tidak ditemukan.')
  }

  // Cegah user menonaktifkan akun sendiri
  if (
    currentUserId &&
    targetUser.id === currentUserId &&
    data.isActive === false
  ) {
    throw new Error('Anda tidak dapat menonaktifkan akun Anda sendiri.')
  }

  // Cegah user menurunkan role SUPER_ADMIN dirinya sendiri jika dia satu-satunya SUPER_ADMIN
  if (
    targetUser.role === 'SUPER_ADMIN' &&
    data.role &&
    data.role !== 'SUPER_ADMIN'
  ) {
    const superAdminCount = await prisma.user.count({
      where: { role: 'SUPER_ADMIN', isActive: true },
    })
    if (superAdminCount <= 1) {
      throw new Error(
        'Tidak dapat mengubah role karena ini adalah satu-satunya Super Admin aktif di sistem.'
      )
    }
  }

  const updatedUser = await prisma.user.update({
    where: { id },
    data: {
      ...(data.fullName !== undefined ? { fullName: data.fullName } : {}),
      ...(data.role !== undefined ? { role: data.role } : {}),
      ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
    },
  })

  return updatedUser
}

/**
 * Menghapus pengguna (Soft delete atau hard delete)
 */
export async function deleteUser(id: string, currentUserId?: string) {
  const targetUser = await prisma.user.findUnique({
    where: { id },
    include: {
      _count: {
        select: { tournaments: true },
      },
    },
  })

  if (!targetUser) {
    throw new Error('Pengguna tidak ditemukan.')
  }

  if (currentUserId && targetUser.id === currentUserId) {
    throw new Error('Anda tidak dapat menghapus akun Anda sendiri.')
  }

  if (targetUser.role === 'SUPER_ADMIN') {
    const superAdminCount = await prisma.user.count({
      where: { role: 'SUPER_ADMIN' },
    })
    if (superAdminCount <= 1) {
      throw new Error(
        'Tidak dapat menghapus satu-satunya Super Admin di sistem.'
      )
    }
  }

  // Jika user sudah memiliki relasi turnamen, lakukan penonaktifan (soft delete) demi integritas data
  if (targetUser._count.tournaments > 0) {
    return prisma.user.update({
      where: { id },
      data: { isActive: false },
    })
  }

  // Jika aman untuk hard delete
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (serviceRoleKey && !serviceRoleKey.includes('placeholder')) {
    try {
      const adminClient = createAdminClient()
      await adminClient.auth.admin.deleteUser(targetUser.supabaseAuthId)
    } catch {
      // Lanjutkan jika auth user sudah terhapus di Supabase
    }
  }

  return prisma.user.delete({
    where: { id },
  })
}

/**
 * Toggle status aktif/non-aktif pengguna
 */
export async function toggleUserStatus(id: string, currentUserId?: string) {
  const user = await prisma.user.findUnique({ where: { id } })
  if (!user) throw new Error('Pengguna tidak ditemukan.')

  return updateUser(id, { isActive: !user.isActive }, currentUserId)
}
