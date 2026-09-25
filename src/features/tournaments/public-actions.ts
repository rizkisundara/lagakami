// src/features/tournaments/public-actions.ts
'use server'

import { revalidatePath } from 'next/cache'
import {
  publicTournamentRegistrationSchema,
  type PublicTournamentRegistrationValues,
} from '@/validators/public-registration.schema'
import { registerTeamPublicly } from '@/services/tournament-team.service'
import { formatErrorMessage } from '@/lib/errors'

export async function registerTeamPublicAction(rawValues: PublicTournamentRegistrationValues) {
  try {
    const parsed = publicTournamentRegistrationSchema.safeParse(rawValues)
    if (!parsed.success) {
      return {
        success: false as const,
        error: formatErrorMessage(parsed.error),
      }
    }

    const result = await registerTeamPublicly(parsed.data)

    // Revalidate paths for admin and public
    revalidatePath(`/admin/tournaments/${result.tournament.id}/teams`)
    revalidatePath(`/admin/clubs`)
    revalidatePath(`/turnamen/${result.tournament.slug}`)
    revalidatePath(`/turnamen/${result.tournament.slug}/daftar`)

    return {
      success: true as const,
      teamName: result.team.name,
      tournamentName: result.tournament.name,
      organizerName: result.tournament.organizerName,
      organizerContact: result.tournament.organizerContact,
      registrationFee: Number(result.tournament.registrationFee),
    }
  } catch (err: unknown) {
    return {
      success: false as const,
      error: formatErrorMessage(err),
    }
  }
}
