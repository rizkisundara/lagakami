// src/features/bracket/actions.ts
'use server'

import { revalidatePath, updateTag } from 'next/cache'
import { CACHE_TAGS } from '@/constants/cache-tags'
import { createClient } from '@/lib/supabase/server'
import { getOrCreateDbUser } from '@/services/user.service'
import { getTournamentById } from '@/services/tournament.service'
import { getTournamentTeams } from '@/services/tournament-team.service'
import { executeDraw } from '@/core/bracket/draw-engine'
import { generateEmptyBracket } from '@/core/bracket/bracket-generator'
import {
  DrawParticipant,
  DrawConstraintConfig,
  GeneratedBracket,
  DrawResult,
} from '@/core/bracket/types'
import { saveAndLockBracket, resetBracket, updateMatchTeams } from '@/services/bracket.service'

/**
 * Menghasilkan kerangka bagan kosong sesuai parameter jumlah tim yang dipilih panitia.
 */
export async function generateEmptyBracketAction(
  teamCount: number
): Promise<{ success: boolean; bracket?: GeneratedBracket; error?: string }> {
  try {
    if (teamCount < 2) {
      return { success: false, error: 'Minimal 2 tim untuk membuat kerangka bagan.' }
    }
    const bracket = generateEmptyBracket(teamCount)
    return { success: true, bracket }
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Gagal membuat kerangka bagan.',
    }
  }
}

/**
 * Mengocok tim peserta ke dalam slot bagan di memori (belum disimpan ke database).
 * Mendukung filter tim tertentu jika panitia hanya memilih sebagian tim terdaftar.
 */
export async function previewDrawAction(
  tournamentId: string,
  config: DrawConstraintConfig,
  selectedTeamIds?: string[]
): Promise<DrawResult> {
  try {
    const tournament = await getTournamentById(tournamentId)
    if (!tournament) {
      return { success: false, error: 'Turnamen tidak ditemukan.' }
    }

    let registeredTeams = await getTournamentTeams(tournamentId)
    if (selectedTeamIds && selectedTeamIds.length > 0) {
      registeredTeams = registeredTeams.filter((rt) => selectedTeamIds.includes(rt.id))
    }

    if (registeredTeams.length < 2) {
      return {
        success: false,
        error: `Minimal 2 tim untuk mengundi bagan. Tim terpilih saat ini: ${registeredTeams.length}.`,
      }
    }

    // Ubah ke format DrawParticipant
    const participants: DrawParticipant[] = registeredTeams.map((rt) => ({
      id: rt.id,
      teamId: rt.team.id,
      name: rt.team.name,
      groupName: rt.team.groupName,
      clubId: rt.team.clubId,
      clubName: rt.team.club?.name || null,
      seedNumber: rt.seedNumber,
      logoUrl: rt.team.logoUrl,
      region: rt.team.region,
      captainName: rt.team.captainName,
    }))

    const result = executeDraw(participants, config)
    return result
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Terjadi kesalahan saat mengocok bagan.',
    }
  }
}

/**
 * Menyimpan bagan ke database dan menguncinya agar siap dipertandingkan.
 */
export async function saveAndLockBracketAction(
  tournamentId: string,
  bracketData: GeneratedBracket
) {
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
      return { success: false, error: 'Akun pengguna tidak ditemukan di database.' }
    }

    const tournament = await getTournamentById(tournamentId)
    if (!tournament) {
      return { success: false, error: 'Turnamen tidak ditemukan.' }
    }

    // Otorisasi: hanya Super Admin atau pembuat turnamen yang boleh mengunci bagan
    const isOwner = tournament.createdById === dbUser.id
    const isSuperAdmin = dbUser.role === 'SUPER_ADMIN'

    if (!isOwner && !isSuperAdmin) {
      return { success: false, error: 'Anda tidak memiliki hak akses untuk mengunci bagan turnamen ini.' }
    }

    await saveAndLockBracket(tournamentId, bracketData, dbUser.id)

    revalidatePath(`/admin/draw`)
    revalidatePath(`/admin/tournaments/${tournamentId}`)
    revalidatePath(`/admin/tournaments/${tournamentId}/teams`)
    revalidatePath(`/turnamen/${tournament.slug}`)

    updateTag(CACHE_TAGS.BRACKET(tournamentId))
    updateTag(CACHE_TAGS.TOURNAMENT_DETAIL(tournamentId))
    updateTag(CACHE_TAGS.TOURNAMENT_PUBLIC_SLUG(tournament.slug))
    updateTag(CACHE_TAGS.TOURNAMENTS)

    return { success: true }
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Gagal menyimpan dan mengunci bagan.',
    }
  }
}

/**
 * Mereset / membuka kunci bagan turnamen.
 */
export async function resetBracketAction(tournamentId: string) {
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
      return { success: false, error: 'Akun pengguna tidak ditemukan di database.' }
    }

    const tournament = await getTournamentById(tournamentId)
    if (!tournament) {
      return { success: false, error: 'Turnamen tidak ditemukan.' }
    }

    const isOwner = tournament.createdById === dbUser.id
    const isSuperAdmin = dbUser.role === 'SUPER_ADMIN'

    if (!isOwner && !isSuperAdmin) {
      return { success: false, error: 'Anda tidak memiliki hak akses untuk mereset bagan.' }
    }

    await resetBracket(tournamentId, dbUser.id)

    revalidatePath(`/admin/draw`)
    revalidatePath(`/admin/tournaments/${tournamentId}`)
    revalidatePath(`/turnamen/${tournament.slug}`)

    updateTag(CACHE_TAGS.BRACKET(tournamentId))
    updateTag(CACHE_TAGS.TOURNAMENT_DETAIL(tournamentId))
    updateTag(CACHE_TAGS.TOURNAMENT_PUBLIC_SLUG(tournament.slug))
    updateTag(CACHE_TAGS.TOURNAMENTS)

    return { success: true }
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Gagal mereset bagan.',
    }
  }
}

/**
 * Memperbarui tim peserta pada pertandingan tertentu di bagan yang sudah tersimpan / berjalan
 * (Mendukung pemilihan tim terdaftar maupun ketik nama tim manual).
 */
export async function updateMatchTeamsAction(
  tournamentId: string,
  matchId: string,
  homeInput?: { teamId?: string | null; customName?: string | null } | null,
  awayInput?: { teamId?: string | null; customName?: string | null } | null
) {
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
      return { success: false, error: 'Akun pengguna tidak ditemukan di database.' }
    }

    const tournament = await getTournamentById(tournamentId)
    if (!tournament) {
      return { success: false, error: 'Turnamen tidak ditemukan.' }
    }

    const isOwner = tournament.createdById === dbUser.id
    const isSuperAdmin = dbUser.role === 'SUPER_ADMIN'

    if (!isOwner && !isSuperAdmin) {
      return { success: false, error: 'Anda tidak memiliki hak akses untuk mengedit pertandingan.' }
    }

    const updated = await updateMatchTeams(tournamentId, matchId, homeInput, awayInput, dbUser.id)

    revalidatePath(`/admin/draw`)
    revalidatePath(`/admin/tournaments/${tournamentId}`)
    revalidatePath(`/turnamen/${tournament.slug}`)

    updateTag(CACHE_TAGS.BRACKET(tournamentId))
    updateTag(CACHE_TAGS.TOURNAMENT_DETAIL(tournamentId))
    updateTag(CACHE_TAGS.TOURNAMENT_PUBLIC_SLUG(tournament.slug))

    return { success: true, matchId: updated.id }
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Gagal memperbarui tim pertandingan.',
    }
  }
}

