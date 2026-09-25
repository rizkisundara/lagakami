// src/features/tournaments/actions.ts
'use server'

import { revalidatePath, updateTag } from 'next/cache'
import { redirect } from 'next/navigation'
import { CACHE_TAGS } from '@/constants/cache-tags'

import { createClient } from '@/lib/supabase/server'
import {
  createTournament,
  updateTournament,
  deleteTournament,
  getTournamentById,
} from '@/services/tournament.service'
import { tournamentSchema, type TournamentFormValues } from '@/validators/tournament.schema'
import { getOrCreateDbUser } from '@/services/user.service'
import { deleteStorageFile } from '@/lib/storage'

export async function createTournamentAction(values: TournamentFormValues) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized: Anda harus login sebagai admin.')
  }

  const dbUser = await getOrCreateDbUser(user)
  const validated = tournamentSchema.parse(values)
  const tournament = await createTournament(validated, dbUser?.id)

  revalidatePath('/admin/tournaments')
  revalidatePath('/turnamen')
  updateTag(CACHE_TAGS.TOURNAMENTS)
  return { success: true, id: tournament.id, slug: tournament.slug }
}

export async function updateTournamentAction(id: string, values: Partial<TournamentFormValues>) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized')
  }

  // Jika logo diganti atau dihapus, hapus logo lama secara permanen dari storage
  const existing = await getTournamentById(id)
  if (
    existing?.logoUrl &&
    values.logoUrl !== undefined &&
    values.logoUrl !== existing.logoUrl
  ) {
    await deleteStorageFile(existing.logoUrl)
  }

  const tournament = await updateTournament(id, values)

  revalidatePath('/admin/tournaments')
  revalidatePath(`/admin/tournaments/${id}`)
  revalidatePath(`/turnamen/${tournament.slug}`)
  revalidatePath('/turnamen')
  updateTag(CACHE_TAGS.TOURNAMENTS)
  updateTag(CACHE_TAGS.TOURNAMENT_DETAIL(id))
  updateTag(CACHE_TAGS.TOURNAMENT_PUBLIC_SLUG(tournament.slug))
  return { success: true, id: tournament.id }
}

/**
 * Menghapus logo turnamen secara permanen dari Supabase Storage dan mengosongkan record di DB.
 */
export async function deleteTournamentLogoAction(id: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized: Anda harus login sebagai admin.')
  }

  const tournament = await getTournamentById(id)
  if (!tournament) {
    throw new Error('Turnamen tidak ditemukan.')
  }

  if (tournament.logoUrl) {
    const delResult = await deleteStorageFile(tournament.logoUrl)
    if (!delResult.success) {
      console.warn('Gagal menghapus file dari storage:', delResult.error)
    }
  }

  await updateTournament(id, { logoUrl: '' })

  revalidatePath('/admin/tournaments')
  revalidatePath(`/admin/tournaments/${id}`)
  revalidatePath(`/turnamen/${tournament.slug}`)
  revalidatePath('/turnamen')
  updateTag(CACHE_TAGS.TOURNAMENTS)
  updateTag(CACHE_TAGS.TOURNAMENT_DETAIL(id))
  updateTag(CACHE_TAGS.TOURNAMENT_PUBLIC_SLUG(tournament.slug))

  return { success: true }
}

export async function deleteTournamentAction(id: string) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Unauthorized: Sesi login Anda telah berakhir. Silakan login kembali.' }
    }

    const dbUser = await getOrCreateDbUser(user)
    const tournament = await getTournamentById(id)
    if (!tournament) {
      return { success: false, error: 'Turnamen tidak ditemukan.' }
    }

    // Role check: Only SUPER_ADMIN, ADMIN, or creator can delete
    if (dbUser?.role !== 'SUPER_ADMIN' && tournament.createdById && tournament.createdById !== dbUser?.id) {
      return { success: false, error: 'Anda tidak memiliki hak akses untuk menghapus turnamen ini.' }
    }

    if (tournament.logoUrl) {
      const delResult = await deleteStorageFile(tournament.logoUrl)
      if (!delResult.success) {
        console.warn('Gagal menghapus logo turnamen:', delResult.error)
      }
    }

    await deleteTournament(id, dbUser?.id)
    revalidatePath('/admin/tournaments')
    revalidatePath(`/admin/tournaments/${id}`)
    revalidatePath(`/turnamen/${tournament.slug}`)
    revalidatePath('/turnamen')
    updateTag(CACHE_TAGS.TOURNAMENTS)
    updateTag(CACHE_TAGS.TOURNAMENT_DETAIL(id))
    updateTag(CACHE_TAGS.TOURNAMENT_PUBLIC_SLUG(tournament.slug))

    return { success: true }
  } catch (err: unknown) {
    console.error('Error deleting tournament:', err)
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Terjadi kesalahan saat menghapus turnamen.',
    }
  }
}

export async function toggleTournamentRegistrationAction(id: string, isOpen: boolean) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Sesi login Anda telah berakhir. Silakan login kembali.' }
    }

    const tournament = await updateTournament(id, { isRegistrationOpen: isOpen })

    revalidatePath('/admin/tournaments')
    revalidatePath(`/admin/tournaments/${id}`)
    revalidatePath(`/admin/tournaments/${id}/teams`)
    revalidatePath(`/turnamen/${tournament.slug}`)
    revalidatePath(`/turnamen/${tournament.slug}/daftar`)
    revalidatePath('/turnamen')
    updateTag(CACHE_TAGS.TOURNAMENTS)
    updateTag(CACHE_TAGS.TOURNAMENT_DETAIL(id))
    updateTag(CACHE_TAGS.TOURNAMENT_PUBLIC_SLUG(tournament.slug))

    return { success: true, isRegistrationOpen: tournament.isRegistrationOpen }
  } catch (err: unknown) {
    console.error('Error toggling tournament registration:', err)
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Terjadi kesalahan saat mengubah status pendaftaran.',
    }
  }
}

export async function updateTournamentStatusAction(
  id: string,
  status: 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'ARCHIVED'
) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized: Anda harus login sebagai admin.')
  }

  const tournament = await updateTournament(id, { status })

  revalidatePath('/admin/tournaments')
  revalidatePath(`/admin/tournaments/${id}`)
  revalidatePath(`/admin/tournaments/${id}/teams`)
  revalidatePath(`/turnamen/${tournament.slug}`)
  revalidatePath(`/turnamen/${tournament.slug}/daftar`)
  revalidatePath('/turnamen')
  updateTag(CACHE_TAGS.TOURNAMENTS)
  updateTag(CACHE_TAGS.TOURNAMENT_DETAIL(id))
  updateTag(CACHE_TAGS.TOURNAMENT_PUBLIC_SLUG(tournament.slug))

  return { success: true, status: tournament.status }
}

