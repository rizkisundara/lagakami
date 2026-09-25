// src/features/clubs/actions.ts
'use server'

import { revalidatePath } from 'next/cache'

import { createClient } from '@/lib/supabase/server'
import { getOrCreateDbUser } from '@/services/user.service'
import { createClub, updateClub, deleteClub } from '@/services/club.service'
import { clubSchema, type ClubFormValues } from '@/validators/club.schema'
import { formatErrorMessage } from '@/lib/errors'

export async function createClubAction(values: ClubFormValues) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Sesi login Anda telah berakhir. Silakan login kembali.' }
    }

    const dbUser = await getOrCreateDbUser(user)
    const validated = clubSchema.parse(values)
    const club = await createClub(validated, dbUser?.id)

    revalidatePath('/admin/clubs')
    return { success: true, club }
  } catch (err: unknown) {
    return { success: false, error: formatErrorMessage(err) }
  }
}

export async function updateClubAction(id: string, values: Partial<ClubFormValues>) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Sesi login Anda telah berakhir. Silakan login kembali.' }
    }

    const dbUser = await getOrCreateDbUser(user)
    const isSuperAdmin = dbUser?.role === 'SUPER_ADMIN'

    const club = await updateClub(id, values, dbUser?.id, isSuperAdmin)
    revalidatePath('/admin/clubs')
    return { success: true, club }
  } catch (err: unknown) {
    return { success: false, error: formatErrorMessage(err) }
  }
}

export async function deleteClubAction(id: string) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Sesi login Anda telah berakhir. Silakan login kembali.' }
    }

    const dbUser = await getOrCreateDbUser(user)
    const isSuperAdmin = dbUser?.role === 'SUPER_ADMIN'

    await deleteClub(id, dbUser?.id, isSuperAdmin)
    revalidatePath('/admin/clubs')
    return { success: true }
  } catch (err: unknown) {
    return { success: false, error: formatErrorMessage(err) }
  }
}
