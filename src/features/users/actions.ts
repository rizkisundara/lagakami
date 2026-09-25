// src/features/users/actions.ts
'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import {
  getOrCreateDbUser,
  createUser,
  updateUser,
  deleteUser,
  toggleUserStatus,
} from '@/services/user.service'
import type { UserRole } from '@prisma/client'

const createUserSchema = z.object({
  fullName: z.string().min(2, 'Nama minimal 2 karakter'),
  email: z.string().email('Format email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
  role: z.enum(['SUPER_ADMIN', 'ADMIN', 'OPERATOR']),
})

export type CreateUserState = {
  success: boolean
  message?: string
  error?: string
  errors?: Record<string, string[]>
}

/**
 * Server Action: Tambah Pengguna Baru
 */
export async function handleCreateUser(
  _prevState: CreateUserState | null,
  formData: FormData
): Promise<CreateUserState> {
  const supabase = await createClient()
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser()

  if (!authUser) {
    return { success: false, error: 'Anda harus login untuk melakukan aksi ini.' }
  }

  const currentUser = await getOrCreateDbUser(authUser)
  if (!currentUser || currentUser.role !== 'SUPER_ADMIN') {
    return {
      success: false,
      error: 'Akses ditolak: Hanya Super Admin yang berwenang menambahkan pengguna baru.',
    }
  }

  const rawData = {
    fullName: formData.get('fullName'),
    email: formData.get('email'),
    password: formData.get('password'),
    role: formData.get('role'),
  }

  const parseResult = createUserSchema.safeParse(rawData)
  if (!parseResult.success) {
    return {
      success: false,
      errors: parseResult.error.flatten().fieldErrors,
    }
  }

  try {
    await createUser(parseResult.data)
    revalidatePath('/admin/users')
    return {
      success: true,
      message: `Pengguna ${parseResult.data.fullName} (${parseResult.data.role}) berhasil ditambahkan!`,
    }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Gagal menambahkan pengguna.'
    return {
      success: false,
      error: errorMsg,
    }
  }
}

/**
 * Server Action: Update Pengguna
 */
export async function handleUpdateUser(
  userId: string,
  data: {
    fullName: string
    role: UserRole
    isActive: boolean
  }
) {
  const supabase = await createClient()
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser()

  if (!authUser) {
    return { success: false, error: 'Sesi telah berakhir. Silakan login kembali.' }
  }

  const currentUser = await getOrCreateDbUser(authUser)
  if (!currentUser || currentUser.role !== 'SUPER_ADMIN') {
    return {
      success: false,
      error: 'Akses ditolak: Hanya Super Admin yang berwenang mengubah data pengguna.',
    }
  }

  try {
    await updateUser(userId, data, currentUser.id)
    revalidatePath('/admin/users')
    return { success: true, message: 'Data pengguna berhasil diperbarui.' }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Gagal memperbarui pengguna.'
    return { success: false, error: errorMsg }
  }
}

/**
 * Server Action: Toggle Status Aktif / Non-Aktif
 */
export async function handleToggleUserStatus(userId: string) {
  const supabase = await createClient()
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser()

  if (!authUser) {
    return { success: false, error: 'Sesi telah berakhir. Silakan login kembali.' }
  }

  const currentUser = await getOrCreateDbUser(authUser)
  if (!currentUser || currentUser.role !== 'SUPER_ADMIN') {
    return {
      success: false,
      error: 'Akses ditolak: Hanya Super Admin yang berwenang mengubah status akun.',
    }
  }

  try {
    const updated = await toggleUserStatus(userId, currentUser.id)
    revalidatePath('/admin/users')
    return {
      success: true,
      message: `Status akun diubah menjadi ${updated.isActive ? 'Aktif' : 'Non-Aktif'}.`,
    }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Gagal mengubah status akun.'
    return { success: false, error: errorMsg }
  }
}

/**
 * Server Action: Hapus Pengguna
 */
export async function handleDeleteUser(userId: string) {
  const supabase = await createClient()
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser()

  if (!authUser) {
    return { success: false, error: 'Sesi telah berakhir. Silakan login kembali.' }
  }

  const currentUser = await getOrCreateDbUser(authUser)
  if (!currentUser || currentUser.role !== 'SUPER_ADMIN') {
    return {
      success: false,
      error: 'Akses ditolak: Hanya Super Admin yang berwenang menghapus akun.',
    }
  }

  try {
    await deleteUser(userId, currentUser.id)
    revalidatePath('/admin/users')
    return { success: true, message: 'Akun berhasil dihapus / dinonaktifkan.' }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Gagal menghapus pengguna.'
    return { success: false, error: errorMsg }
  }
}
