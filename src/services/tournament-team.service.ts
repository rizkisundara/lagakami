// src/services/tournament-team.service.ts
import { unstable_cache } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { Prisma, type PaymentStatus, type VerificationStatus } from '@prisma/client'
import { normalizeWhatsApp } from '@/lib/utils'
import type { TournamentTeamRegistrationValues } from '@/validators/registration.schema'
import type { PublicTournamentRegistrationValues } from '@/validators/public-registration.schema'
import { CACHE_TAGS } from '@/constants/cache-tags'

export async function getTournamentTeams(tournamentId: string) {
  return unstable_cache(
    async (tId: string) => {
      return prisma.tournamentTeam.findMany({
        where: { tournamentId: tId },
        relationLoadStrategy: 'join',
        orderBy: [
          { seedNumber: 'asc' },
          { registeredAt: 'asc' },
        ],
        include: {
          team: {
            include: {
              club: true,
            },
          },
          payments: {
            orderBy: { createdAt: 'desc' },
          },
        },
      })
    },
    ['getTournamentTeams', tournamentId],
    {
      tags: [CACHE_TAGS.TOURNAMENT_TEAMS(tournamentId)],
      revalidate: 60,
    }
  )(tournamentId)
}

export async function getTournamentTeamById(id: string) {
  return prisma.tournamentTeam.findUnique({
    where: { id },
    include: {
      team: {
        include: {
          club: true,
        },
      },
      tournament: true,
      payments: {
        orderBy: { createdAt: 'desc' },
      },
    },
  })
}

export async function registerTeamToTournament(data: TournamentTeamRegistrationValues) {
  // 1. Validasi: Tim tidak boleh terdaftar dua kali di turnamen yang sama
  const existing = await prisma.tournamentTeam.findUnique({
    where: {
      tournamentId_teamId: {
        tournamentId: data.tournamentId,
        teamId: data.teamId,
      },
    },
  })

  if (existing) {
    throw new Error('Tim ini sudah terdaftar di turnamen ini.')
  }

  // 2. Normalisasi nomor WhatsApp ke format internasional 628xxx
  const normalizedWhatsapp = normalizeWhatsApp(data.picWhatsapp)
  const normalizedAlt = data.picWhatsappAlt ? normalizeWhatsApp(data.picWhatsappAlt) : null

  return prisma.tournamentTeam.create({
    data: {
      tournamentId: data.tournamentId,
      teamId: data.teamId,
      picName: data.picName,
      picWhatsapp: normalizedWhatsapp,
      picWhatsappAlt: normalizedAlt,
      seedNumber: data.seedNumber || null,
      adminNotes: data.adminNotes || null,
      verificationStatus: 'VERIFIED',
      paymentStatus: 'UNPAID',
    },
    include: {
      team: {
        include: { club: true },
      },
    },
  })
}

export async function updateTournamentTeam(
  id: string,
  data: Partial<TournamentTeamRegistrationValues> & {
    paymentStatus?: PaymentStatus
    verificationStatus?: VerificationStatus
  }
) {
  const updateData: Prisma.TournamentTeamUpdateInput = {
    ...data,
    picWhatsapp: data.picWhatsapp ? normalizeWhatsApp(data.picWhatsapp) : undefined,
    picWhatsappAlt: data.picWhatsappAlt ? normalizeWhatsApp(data.picWhatsappAlt) : undefined,
  }

  return prisma.tournamentTeam.update({
    where: { id },
    data: updateData,
    include: {
      team: {
        include: { club: true },
      },
    },
  })
}

export async function removeTeamFromTournament(id: string) {
  return prisma.tournamentTeam.delete({
    where: { id },
  })
}

/**
 * Pendaftaran publik memakai identitas tim berdasarkan nama dan penyelenggara.
 * Serialisasi mencegah dua permintaan melihat tim yang sama sebagai belum ada.
 */
export async function registerTeamPublicly(data: PublicTournamentRegistrationValues) {
  const name = data.name.trim()
  const picName = data.picName.trim()
  const picWhatsapp = normalizeWhatsApp(data.picWhatsapp)
  const duplicateError = (teamName: string) => new Error('Tim "' + teamName + '" sudah terdaftar pada turnamen ini.')

  for (let retries = 4; ; retries--) {
    try {
      return await prisma.$transaction(async (tx) => {
        const tournament = await tx.tournament.findFirst({
          where: { slug: data.tournamentSlug, deletedAt: null, isPublished: true },
        })

        if (!tournament) {
          throw new Error('Turnamen tidak tersedia untuk publik atau tautan pendaftaran tidak valid.')
        }

        if (!tournament.isRegistrationOpen || tournament.status === 'COMPLETED' || tournament.status === 'ARCHIVED') {
          throw new Error('Pendaftaran untuk turnamen ini sudah ditutup oleh panitia.')
        }

        const teamWhere = {
          // Prisma uses ILIKE for insensitive equality on PostgreSQL.
          name: { equals: name.replace(/[\\%_]/g, '\\$&'), mode: 'insensitive' as const },
          deletedAt: null,
          createdById: tournament.createdById,
        }
        const duplicate = await tx.tournamentTeam.findFirst({
          where: { tournamentId: tournament.id, team: teamWhere },
          select: { team: { select: { name: true } } },
        })
        if (duplicate) throw duplicateError(duplicate.team.name)

        const existingTeam = await tx.team.findFirst({ where: teamWhere, orderBy: { id: 'asc' } })
        const profile = {
          groupName: data.groupName?.trim() || undefined,
          region: data.region.trim() || undefined,
          captainName: data.captainName?.trim() || undefined,
          picName: picName || undefined,
          picWhatsapp: picWhatsapp || undefined,
          logoUrl: data.logoUrl?.trim() || undefined,
        }
        const team = existingTeam
          ? await tx.team.update({ where: { id: existingTeam.id }, data: profile })
          : await tx.team.create({
              data: {
                ...profile, name, createdById: tournament.createdById,
                region: data.region.trim(), picName, picWhatsapp,
              },
            })

        try {
          const tournamentTeam = await tx.tournamentTeam.create({
            data: {
              tournamentId: tournament.id,
              teamId: team.id,
              picName,
              picWhatsapp,
              verificationStatus: 'UNVERIFIED',
              paymentStatus: Number(tournament.registrationFee) === 0 ? 'PAID' : 'UNPAID',
            },
          })

          return { tournamentTeam: { ...tournamentTeam, team, tournament }, tournament, team }
        } catch (error) {
          // Translate only the compound registration constraint. Throwing still rolls back the team write.
          if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
            const target = error.meta?.target
            if (Array.isArray(target) && target.includes('tournament_id') && target.includes('team_id')) {
              throw duplicateError(team.name)
            }
          }
          throw error
        }
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable })
    } catch (error) {
      if (retries === 0 || !(error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034')) {
        throw error
      }
    }
  }
}
