// src/features/teams/actions.ts
'use server'

import { revalidatePath, updateTag } from 'next/cache'

import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { getOrCreateDbUser } from '@/services/user.service'
import { createTeam, updateTeam, deleteTeam } from '@/services/team.service'
import { registerTeamToTournament, removeTeamFromTournament } from '@/services/tournament-team.service'
import { teamSchema, type TeamFormValues } from '@/validators/team.schema'
import { tournamentTeamRegistrationSchema, type TournamentTeamRegistrationValues } from '@/validators/registration.schema'
import { formatErrorMessage } from '@/lib/errors'
import { CACHE_TAGS } from '@/constants/cache-tags'

export async function createTeamAction(values: TeamFormValues) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Sesi login Anda telah berakhir. Silakan login kembali.' }
    }

    const dbUser = await getOrCreateDbUser(user)
    const validated = teamSchema.parse(values)
    const team = await createTeam(validated, dbUser?.id)

    revalidatePath('/admin/clubs')
    revalidatePath('/admin/teams')
    updateTag(CACHE_TAGS.TEAMS)
    return { success: true, team }
  } catch (err: unknown) {
    return { success: false, error: formatErrorMessage(err) }
  }
}

export async function updateTeamAction(id: string, values: Partial<TeamFormValues>) {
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

    const team = await updateTeam(id, values, dbUser?.id, isSuperAdmin)
    revalidatePath('/admin/clubs')
    revalidatePath('/admin/teams')
    updateTag(CACHE_TAGS.TEAMS)
    return { success: true, team }
  } catch (err: unknown) {
    return { success: false, error: formatErrorMessage(err) }
  }
}

export async function deleteTeamAction(id: string) {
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

    await deleteTeam(id, dbUser?.id, isSuperAdmin)
    revalidatePath('/admin/clubs')
    revalidatePath('/admin/teams')
    updateTag(CACHE_TAGS.TEAMS)
    return { success: true }
  } catch (err: unknown) {
    return { success: false, error: formatErrorMessage(err) }
  }
}

export async function registerTeamAction(values: TournamentTeamRegistrationValues) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Sesi login Anda telah berakhir. Silakan login kembali.' }
    }

    const validated = tournamentTeamRegistrationSchema.parse(values)
    const registered = await registerTeamToTournament(validated)

    revalidatePath(`/admin/tournaments/${values.tournamentId}`)
    revalidatePath(`/admin/tournaments/${values.tournamentId}/teams`)
    updateTag(CACHE_TAGS.TOURNAMENTS)
    updateTag(CACHE_TAGS.TOURNAMENT_TEAMS(values.tournamentId))
    updateTag(CACHE_TAGS.PAYMENTS(values.tournamentId))
    return { success: true, registered }
  } catch (err: unknown) {
    return { success: false, error: formatErrorMessage(err) }
  }
}

export async function removeTeamFromTournamentAction(id: string, tournamentId: string) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Sesi login Anda telah berakhir. Silakan login kembali.' }
    }

    await removeTeamFromTournament(id)
    revalidatePath(`/admin/tournaments/${tournamentId}`)
    revalidatePath(`/admin/tournaments/${tournamentId}/teams`)
    updateTag(CACHE_TAGS.TOURNAMENTS)
    updateTag(CACHE_TAGS.TOURNAMENT_TEAMS(tournamentId))
    updateTag(CACHE_TAGS.PAYMENTS(tournamentId))
    return { success: true }
  } catch (err: unknown) {
    return { success: false, error: formatErrorMessage(err) }
  }
}

export async function batchRegisterTeamsAction(
  tournamentId: string,
  teamIds: string[]
) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Sesi login Anda telah berakhir. Silakan login kembali.' }
    }

    const teams = await prisma.team.findMany({
      where: { id: { in: teamIds }, deletedAt: null },
    })

    const registrations = await prisma.$transaction(
      teams.map((team) =>
        prisma.tournamentTeam.create({
          data: {
            tournamentId,
            teamId: team.id,
            picName: team.picName || '',
            picWhatsapp: team.picWhatsapp || '',
            verificationStatus: 'VERIFIED',
          },
        })
      )
    )

    revalidatePath(`/admin/tournaments/${tournamentId}`)
    revalidatePath(`/admin/tournaments/${tournamentId}/teams`)
    updateTag(CACHE_TAGS.TOURNAMENTS)
    updateTag(CACHE_TAGS.TOURNAMENT_TEAMS(tournamentId))
    updateTag(CACHE_TAGS.PAYMENTS(tournamentId))
    return { success: true, count: registrations.length }
  } catch (err: unknown) {
    return { success: false, error: formatErrorMessage(err) }
  }
}
