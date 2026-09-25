// src/services/tournament-team.service.ts
import { unstable_cache } from 'next/cache'
import { prisma } from '@/lib/prisma'
import type { Prisma, PaymentStatus, VerificationStatus } from '@prisma/client'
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
 * Pendaftaran tim publik tanpa login admin.
 * Data tim otomatis berelasi dengan user admin pembuat turnamen (createdById).
 */
export async function registerTeamPublicly(data: PublicTournamentRegistrationValues) {
  // 1. Cari turnamen berdasarkan slug
  const tournament = await prisma.tournament.findFirst({
    where: { slug: data.tournamentSlug, deletedAt: null },
    include: {
      createdBy: {
        select: { id: true, fullName: true, email: true },
      },
    },
  })

  if (!tournament) {
    throw new Error('Turnamen tidak ditemukan atau tautan pendaftaran tidak valid.')
  }

  if (tournament.isRegistrationOpen === false || tournament.status === 'COMPLETED' || tournament.status === 'ARCHIVED') {
    throw new Error('Pendaftaran untuk turnamen ini sudah ditutup oleh panitia.')
  }

  const normalizedWhatsapp = normalizeWhatsApp(data.picWhatsapp)
  const organizerAdminId = tournament.createdById

  // 2. Cek apakah tim dengan nama yang sama sudah ada di master list milik admin ini
  let team = await prisma.team.findFirst({
    where: {
      name: { equals: data.name.trim(), mode: 'insensitive' },
      deletedAt: null,
      ...(organizerAdminId ? { createdById: organizerAdminId } : {}),
    },
  })

  if (!team) {
    // Buat tim baru yang otomatis berelasi dengan admin penyelenggara turnamen
    team = await prisma.team.create({
      data: {
        name: data.name.trim(),
        groupName: data.groupName?.trim() || null,
        region: data.region.trim(),
        captainName: data.captainName?.trim() || null,
        picName: data.picName.trim(),
        picWhatsapp: normalizedWhatsapp,
        logoUrl: data.logoUrl?.trim() || null,
        ...(organizerAdminId ? { createdBy: { connect: { id: organizerAdminId } } } : {}),
      },
    })
  } else {
    // Tim sudah ada di master tim admin, update informasi tambahan
    team = await prisma.team.update({
      where: { id: team.id },
      data: {
        groupName: data.groupName?.trim() || team.groupName,
        region: data.region?.trim() || team.region,
        captainName: data.captainName?.trim() || team.captainName,
        picName: data.picName?.trim() || team.picName,
        picWhatsapp: normalizedWhatsapp || team.picWhatsapp,
        logoUrl: data.logoUrl?.trim() || team.logoUrl,
      },
    })
  }

  // 3. Cek apakah tim sudah terdaftar pada turnamen ini
  const existingRegistration = await prisma.tournamentTeam.findUnique({
    where: {
      tournamentId_teamId: {
        tournamentId: tournament.id,
        teamId: team.id,
      },
    },
  })

  if (existingRegistration) {
    throw new Error(`Tim "${team.name}" sudah terdaftar pada turnamen ini.`)
  }

  // 4. Daftarkan tim ke turnamen
  const isFree = Number(tournament.registrationFee) === 0
  const tournamentTeam = await prisma.tournamentTeam.create({
    data: {
      tournamentId: tournament.id,
      teamId: team.id,
      picName: data.picName.trim(),
      picWhatsapp: normalizedWhatsapp,
      verificationStatus: 'UNVERIFIED',
      paymentStatus: isFree ? 'PAID' : 'UNPAID',
    },
    include: {
      team: true,
      tournament: true,
    },
  })

  return {
    tournamentTeam,
    tournament,
    team,
  }
}
