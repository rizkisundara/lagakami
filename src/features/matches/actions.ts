// src/features/matches/actions.ts
'use server'

import { revalidatePath, updateTag } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getOrCreateDbUser } from '@/services/user.service'
import { getTournamentById } from '@/services/tournament.service'
import {
  updateMatchSchedule,
  submitMatchScore,
  resetMatchScore,
  getMatchById,
} from '@/services/match.service'
import {
  updateScheduleSchema,
  submitScoreSchema,
  type UpdateScheduleInput,
  type SubmitScoreInput,
} from '@/validators/match.schema'
import { CACHE_TAGS } from '@/constants/cache-tags'
import { formatErrorMessage } from '@/lib/errors'

export interface ActionResponse {
  success: boolean
  error?: string
  fieldErrors?: Record<string, string[]>
}

/**
 * Memperbarui jadwal pertandingan (tanggal, jam, nomor lapangan)
 */
export async function updateMatchScheduleAction(
  tournamentId: string,
  matchId: string,
  rawValues: UpdateScheduleInput
): Promise<ActionResponse> {
  try {
    const supabase = await createClient()
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser()

    if (!authUser) {
      return { success: false, error: 'Sesi login telah berakhir. Silakan login kembali.' }
    }

    const dbUser = await getOrCreateDbUser(authUser)
    if (!dbUser) {
      return { success: false, error: 'Akun admin/operator tidak ditemukan.' }
    }

    const tournament = await getTournamentById(tournamentId)
    if (!tournament) {
      return { success: false, error: 'Turnamen tidak ditemukan.' }
    }

    const isSuperAdmin = dbUser.role === 'SUPER_ADMIN'
    const isOwner = tournament.createdById === dbUser.id
    const isAssignedOperator =
      dbUser.role === 'OPERATOR' &&
      (!dbUser.createdById ||
        dbUser.createdBy?.role === 'SUPER_ADMIN' ||
        dbUser.createdById === tournament.createdById)

    if (!isSuperAdmin && !isOwner && !isAssignedOperator) {
      return {
        success: false,
        error: 'Anda tidak memiliki hak akses untuk mengubah jadwal pertandingan pada turnamen ini.',
      }
    }

    const parsed = updateScheduleSchema.safeParse(rawValues)
    if (!parsed.success) {
      const flattened = parsed.error.flatten()
      const firstMsg =
        Object.values(flattened.fieldErrors).flat()[0] ||
        flattened.formErrors[0] ||
        'Format jadwal tidak valid.'
      return {
        success: false,
        error: firstMsg,
        fieldErrors: flattened.fieldErrors as Record<string, string[]>,
      }
    }

    await updateMatchSchedule(matchId, parsed.data, dbUser.id)

    // Revalidate caches & paths
    updateTag(CACHE_TAGS.BRACKET(tournamentId))
    updateTag(CACHE_TAGS.TOURNAMENT_DETAIL(tournamentId))
    updateTag(CACHE_TAGS.TOURNAMENT_PUBLIC_SLUG(tournament.slug))

    revalidatePath(`/admin/tournaments/${tournamentId}/matches`)
    revalidatePath(`/admin/draw`)
    revalidatePath(`/admin/tournaments/${tournamentId}`)
    revalidatePath(`/turnamen/${tournament.slug}`)

    return { success: true }
  } catch (err: unknown) {
    console.error('Error in updateMatchScheduleAction:', err)
    return { success: false, error: formatErrorMessage(err) }
  }
}

/**
 * Memasukkan / memperbarui skor pertandingan per set
 */
export async function submitMatchScoreAction(
  tournamentId: string,
  matchId: string,
  rawValues: SubmitScoreInput
): Promise<ActionResponse> {
  try {
    const supabase = await createClient()
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser()

    if (!authUser) {
      return { success: false, error: 'Sesi login telah berakhir. Silakan login kembali.' }
    }

    const dbUser = await getOrCreateDbUser(authUser)
    if (!dbUser) {
      return { success: false, error: 'Akun admin/operator tidak ditemukan.' }
    }

    const tournament = await getTournamentById(tournamentId)
    if (!tournament) {
      return { success: false, error: 'Turnamen tidak ditemukan.' }
    }

    const isSuperAdmin = dbUser.role === 'SUPER_ADMIN'
    const isOwner = tournament.createdById === dbUser.id
    const isAssignedOperator =
      dbUser.role === 'OPERATOR' &&
      (!dbUser.createdById ||
        dbUser.createdBy?.role === 'SUPER_ADMIN' ||
        dbUser.createdById === tournament.createdById)

    if (!isSuperAdmin && !isOwner && !isAssignedOperator) {
      return {
        success: false,
        error: 'Anda tidak memiliki hak akses untuk menginput skor pertandingan pada turnamen ini.',
      }
    }

    const parsed = submitScoreSchema.safeParse(rawValues)
    if (!parsed.success) {
      const flattened = parsed.error.flatten()
      const firstMsg =
        Object.values(flattened.fieldErrors).flat()[0] ||
        flattened.formErrors[0] ||
        'Format skor pertandingan tidak valid.'
      return {
        success: false,
        error: firstMsg,
        fieldErrors: flattened.fieldErrors as Record<string, string[]>,
      }
    }

    await submitMatchScore(matchId, parsed.data, dbUser.id)

    // Revalidate caches & paths
    updateTag(CACHE_TAGS.BRACKET(tournamentId))
    updateTag(CACHE_TAGS.TOURNAMENT_DETAIL(tournamentId))
    updateTag(CACHE_TAGS.TOURNAMENT_PUBLIC_SLUG(tournament.slug))

    revalidatePath(`/admin/tournaments/${tournamentId}/matches`)
    revalidatePath(`/admin/draw`)
    revalidatePath(`/admin/tournaments/${tournamentId}`)
    revalidatePath(`/turnamen/${tournament.slug}`)

    return { success: true }
  } catch (err: unknown) {
    console.error('Error in submitMatchScoreAction:', err)
    return { success: false, error: formatErrorMessage(err) }
  }
}

/**
 * Mereset skor pertandingan ke status awal (0-0)
 */
export async function resetMatchScoreAction(
  tournamentId: string,
  matchId: string
): Promise<ActionResponse> {
  try {
    const supabase = await createClient()
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser()

    if (!authUser) {
      return { success: false, error: 'Sesi login telah berakhir. Silakan login kembali.' }
    }

    const dbUser = await getOrCreateDbUser(authUser)
    if (!dbUser) {
      return { success: false, error: 'Akun admin/operator tidak ditemukan.' }
    }

    const tournament = await getTournamentById(tournamentId)
    if (!tournament) {
      return { success: false, error: 'Turnamen tidak ditemukan.' }
    }

    const isSuperAdmin = dbUser.role === 'SUPER_ADMIN'
    const isOwner = tournament.createdById === dbUser.id

    // Hanya Pemilik Turnamen atau Super Admin yang dapat mereset skor resmi
    if (!isSuperAdmin && !isOwner) {
      return {
        success: false,
        error: 'Akses ditolak: Hanya panitia penanggung jawab atau Super Admin yang berhak mereset skor resmi.',
      }
    }

    await resetMatchScore(matchId, dbUser.id)

    // Revalidate caches & paths
    updateTag(CACHE_TAGS.BRACKET(tournamentId))
    updateTag(CACHE_TAGS.TOURNAMENT_DETAIL(tournamentId))
    updateTag(CACHE_TAGS.TOURNAMENT_PUBLIC_SLUG(tournament.slug))

    revalidatePath(`/admin/tournaments/${tournamentId}/matches`)
    revalidatePath(`/admin/draw`)
    revalidatePath(`/admin/tournaments/${tournamentId}`)
    revalidatePath(`/turnamen/${tournament.slug}`)

    return { success: true }
  } catch (err: unknown) {
    console.error('Error in resetMatchScoreAction:', err)
    return { success: false, error: formatErrorMessage(err) }
  }
}
