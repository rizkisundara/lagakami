// src/features/operators/actions.ts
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
  getUserById,
} from '@/services/user.service'

const createOperatorSchema = z.object({
  fullName: z.string().min(2, 'Nama minimal 2 karakter'),
  email: z.string().email('Format email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
})

export type CreateOperatorState = {
  success: boolean
  message?: string
  error?: string
  errors?: Record<string, string[]>
}

/**
 * Server Action: Tambah Wasit / Operator Lapangan Baru oleh Admin
 */
export async function handleCreateOperator(
  _prevState: CreateOperatorState | null,
  formData: FormData
): Promise<CreateOperatorState> {
  const supabase = await createClient()
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser()

  if (!authUser) {
    return { success: false, error: 'Anda harus login untuk melakukan aksi ini.' }
  }

  const currentUser = await getOrCreateDbUser(authUser)
  if (!currentUser || (currentUser.role !== 'ADMIN' && currentUser.role !== 'SUPER_ADMIN')) {
    return {
      success: false,
      error: 'Akses ditolak: Hanya Admin Penyelenggara atau Super Admin yang dapat menambahkan wasit.',
    }
  }

  const rawData = {
    fullName: formData.get('fullName'),
    email: formData.get('email'),
    password: formData.get('password'),
  }

  const parseResult = createOperatorSchema.safeParse(rawData)
  if (!parseResult.success) {
    return {
      success: false,
      errors: parseResult.error.flatten().fieldErrors,
    }
  }

  try {
    await createUser({
      fullName: parseResult.data.fullName,
      email: parseResult.data.email,
      password: parseResult.data.password,
      role: 'OPERATOR',
      createdById: currentUser.id,
    })

    revalidatePath('/admin/operators')
    return {
      success: true,
      message: `Akun Wasit/Operator ${parseResult.data.fullName} berhasil dibuat dan ditugaskan ke turnamen Anda!`,
    }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Gagal menambahkan wasit/operator.'
    return {
      success: false,
      error: errorMsg,
    }
  }
}

/**
 * Server Action: Update Wasit / Operator
 */
export async function handleUpdateOperator(
  operatorId: string,
  data: {
    fullName: string
    isActive: boolean
  }
) {
  const supabase = await createClient()
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser()

  if (!authUser) {
    return { success: false, error: 'Anda harus login untuk melakukan aksi ini.' }
  }

  const currentUser = await getOrCreateDbUser(authUser)
  if (!currentUser || (currentUser.role !== 'ADMIN' && currentUser.role !== 'SUPER_ADMIN')) {
    return { success: false, error: 'Akses ditolak.' }
  }

  const targetUser = await getUserById(operatorId)
  if (!targetUser) {
    return { success: false, error: 'Akun wasit tidak ditemukan.' }
  }

  // Admin hanya boleh mengedit wasit yang ia buat
  if (currentUser.role !== 'SUPER_ADMIN' && targetUser.createdById !== currentUser.id) {
    return { success: false, error: 'Anda tidak memiliki hak untuk mengubah akun wasit ini.' }
  }

  try {
    await updateUser(
      operatorId,
      {
        fullName: data.fullName,
        isActive: data.isActive,
        role: 'OPERATOR',
      },
      currentUser.id
    )

    revalidatePath('/admin/operators')
    return { success: true, message: 'Data wasit/operator berhasil diperbarui.' }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Gagal memperbarui data wasit.'
    return { success: false, error: errorMsg }
  }
}

/**
 * Server Action: Toggle Status Aktif Wasit / Operator
 */
export async function handleToggleOperatorStatus(operatorId: string) {
  const supabase = await createClient()
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser()

  if (!authUser) {
    return { success: false, error: 'Anda harus login untuk melakukan aksi ini.' }
  }

  const currentUser = await getOrCreateDbUser(authUser)
  if (!currentUser || (currentUser.role !== 'ADMIN' && currentUser.role !== 'SUPER_ADMIN')) {
    return { success: false, error: 'Akses ditolak.' }
  }

  const targetUser = await getUserById(operatorId)
  if (!targetUser) {
    return { success: false, error: 'Akun wasit tidak ditemukan.' }
  }

  if (currentUser.role !== 'SUPER_ADMIN' && targetUser.createdById !== currentUser.id) {
    return { success: false, error: 'Anda tidak memiliki hak untuk mengubah akun wasit ini.' }
  }

  try {
    await toggleUserStatus(operatorId, currentUser.id)
    revalidatePath('/admin/operators')
    return { success: true, message: 'Status akun wasit berhasil diubah.' }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Gagal mengubah status wasit.'
    return { success: false, error: errorMsg }
  }
}

/**
 * Server Action: Hapus Wasit / Operator
 */
export async function handleDeleteOperator(operatorId: string) {
  const supabase = await createClient()
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser()

  if (!authUser) {
    return { success: false, error: 'Anda harus login untuk melakukan aksi ini.' }
  }

  const currentUser = await getOrCreateDbUser(authUser)
  if (!currentUser || (currentUser.role !== 'ADMIN' && currentUser.role !== 'SUPER_ADMIN')) {
    return { success: false, error: 'Akses ditolak.' }
  }

  const targetUser = await getUserById(operatorId)
  if (!targetUser) {
    return { success: false, error: 'Akun wasit tidak ditemukan.' }
  }

  if (currentUser.role !== 'SUPER_ADMIN' && targetUser.createdById !== currentUser.id) {
    return { success: false, error: 'Anda tidak memiliki hak untuk menghapus akun wasit ini.' }
  }

  try {
    await deleteUser(operatorId, currentUser.id)
    revalidatePath('/admin/operators')
    return { success: true, message: 'Akun wasit/operator berhasil dihapus.' }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Gagal menghapus wasit/operator.'
    return { success: false, error: errorMsg }
  }
}
