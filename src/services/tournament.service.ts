import { cache } from 'react'
import { prisma } from '@/lib/prisma'
import { Prisma } from '@prisma/client'
import { generateSlug } from '@/lib/utils'
import type { TournamentStatus, SportType } from '@/types/tournament'
import type { TournamentFormValues } from '@/validators/tournament.schema'
import { calendarDateToUtc } from '@/lib/calendar-date'

export async function getTournaments(filter?: {
  status?: TournamentStatus
  sportType?: SportType
  search?: string
  userId?: string
  isSuperAdmin?: boolean
  userRole?: string
  operatorAdminId?: string
}) {
  const where: Prisma.TournamentWhereInput = {
    deletedAt: null,
  }

  if (!filter?.isSuperAdmin) {
    if (filter?.userRole === 'OPERATOR') {
      // Jika role adalah operator, ambil turnamen milik admin yang membuat akun operator ini
      if (filter?.operatorAdminId) {
        where.createdById = filter.operatorAdminId
      }
    } else if (filter?.userId) {
      where.createdById = filter.userId
    }
  }

  if (filter?.status) {
    where.status = filter.status
  }

  if (filter?.sportType) {
    where.sportType = filter.sportType
  }

  if (filter?.search) {
    where.OR = [
      { name: { contains: filter.search, mode: 'insensitive' } },
      { location: { contains: filter.search, mode: 'insensitive' } },
      { venueName: { contains: filter.search, mode: 'insensitive' } },
    ]
  }

  return prisma.tournament.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: {
          tournamentTeams: true,
          brackets: true,
        },
      },
    },
  })
}

import { unstable_cache } from 'next/cache'
import { CACHE_TAGS } from '@/constants/cache-tags'

export const getTournamentById = cache(async (id: string) => {
  return unstable_cache(
    async (tId: string) => {
      return prisma.tournament.findFirst({
        where: { id: tId, deletedAt: null },
        include: {
          createdBy: {
            select: { id: true, fullName: true, email: true },
          },
          _count: {
            select: {
              tournamentTeams: true,
              brackets: true,
            },
          },
        },
      })
    },
    ['getTournamentById', id],
    {
      tags: [CACHE_TAGS.TOURNAMENTS, CACHE_TAGS.TOURNAMENT_DETAIL(id)],
      revalidate: 60,
    }
  )(id)
})

export const getTournamentBySlug = cache(async (slug: string) => {
  return unstable_cache(
    async (s: string) => {
      return prisma.tournament.findFirst({
        where: { slug: s, deletedAt: null, isPublished: true },
        include: {
          tournamentTeams: {
            include: {
              team: {
                include: { club: true },
              },
            },
          },
          brackets: {
            where: { status: 'PUBLISHED' },
            include: {
              matches: {
                include: {
                  homeTeam: { include: { team: true } },
                  awayTeam: { include: { team: true } },
                  winnerTeam: { include: { team: true } },
                  scores: { orderBy: { setNumber: 'asc' } },
                },
                orderBy: [{ round: 'asc' }, { position: 'asc' }],
              },
            },
          },
        },
      })
    },
    ['getTournamentBySlug', slug],
    {
      tags: [CACHE_TAGS.TOURNAMENTS, CACHE_TAGS.TOURNAMENT_PUBLIC_SLUG(slug)],
      revalidate: 60,
    }
  )(slug)
})

export async function createTournament(data: TournamentFormValues, userId?: string) {
  const baseSlug = data.slug ? generateSlug(data.slug) : generateSlug(data.name)
  let finalSlug = baseSlug
  let counter = 1

  // Ensure unique slug
  while (await prisma.tournament.findUnique({ where: { slug: finalSlug } })) {
    finalSlug = `${baseSlug}-${counter}`
    counter++
  }

  // Ensure valid user ID to prevent FK violation
  let validUserId: string | null = null
  if (userId) {
    const userExists = await prisma.user.findUnique({ where: { id: userId } })
    if (userExists) {
      validUserId = userExists.id
    }
  }

  const tournament = await prisma.tournament.create({
    data: {
      name: data.name,
      slug: finalSlug,
      logoUrl: data.logoUrl || null,
      category: data.category,
      sportType: data.sportType,
      location: data.location || null,
      venueName: data.venueName || null,
      startDate: calendarDateToUtc(data.startDate ?? ''),
      endDate: calendarDateToUtc(data.endDate ?? ''),
      organizerName: data.organizerName || null,
      organizerContact: data.organizerContact || null,
      courtCount: data.courtCount,
      status: data.status || 'DRAFT',
      isRegistrationOpen: data.isRegistrationOpen ?? true,
      registrationFee: data.registrationFee,
      requirePaymentForDraw: data.requirePaymentForDraw,
      bestOf: data.bestOf,
      pointsPerSet: data.pointsPerSet,
      pointsFinalSet: data.pointsFinalSet,
      deuceEnabled: data.deuceEnabled,
      enableThirdPlace: data.enableThirdPlace,
      isPublished: data.isPublished,
      description: data.description || null,
      createdById: validUserId,
    },
  })

  // Catat AuditLog
  if (validUserId) {
    try {
      await prisma.auditLog.create({
        data: {
          userId: validUserId,
          action: 'CREATE',
          entityType: 'Tournament',
          entityId: tournament.id,
          newValues: {
            name: tournament.name,
            slug: tournament.slug,
            category: tournament.category,
            sportType: tournament.sportType,
            status: tournament.status,
            registrationFee: Number(tournament.registrationFee),
          },
        },
      })
    } catch {
      // Abaikan jika audit log gagal agar transaksi utama tetap sukses
    }
  }

  return tournament
}

export async function updateTournament(
  id: string,
  data: Partial<TournamentFormValues>,
  userId?: string
) {
  const existing = await prisma.tournament.findUnique({ where: { id } })

  const updateData: Prisma.TournamentUpdateInput = {
    ...data,
    logoUrl: data.logoUrl !== undefined ? (data.logoUrl || null) : undefined,
    organizerName: data.organizerName !== undefined ? (data.organizerName || null) : undefined,
    organizerContact: data.organizerContact !== undefined ? (data.organizerContact || null) : undefined,
    startDate: data.startDate !== undefined ? calendarDateToUtc(data.startDate ?? '') : undefined,
    endDate: data.endDate !== undefined ? calendarDateToUtc(data.endDate ?? '') : undefined,
  }

  const updated = await prisma.tournament.update({
    where: { id },
    data: updateData,
  })

  // Catat AuditLog
  try {
    await prisma.auditLog.create({
      data: {
        userId: userId || null,
        action: 'UPDATE',
        entityType: 'Tournament',
        entityId: id,
        oldValues: existing
          ? {
              name: existing.name,
              status: existing.status,
              isRegistrationOpen: existing.isRegistrationOpen,
              registrationFee: Number(existing.registrationFee),
            }
          : Prisma.JsonNull,
        newValues: {
          name: updated.name,
          status: updated.status,
          isRegistrationOpen: updated.isRegistrationOpen,
          registrationFee: Number(updated.registrationFee),
        },
      },
    })
  } catch {
    // Abaikan jika audit log gagal
  }

  return updated
}

export async function deleteTournament(id: string, userId?: string) {
  const existing = await prisma.tournament.findUnique({ where: { id } })

  const deleted = await prisma.tournament.update({
    where: { id },
    data: { deletedAt: new Date() },
  })

  // Catat AuditLog
  try {
    await prisma.auditLog.create({
      data: {
        userId: userId || null,
        action: 'DELETE',
        entityType: 'Tournament',
        entityId: id,
        oldValues: existing
          ? {
              name: existing.name,
              status: existing.status,
            }
          : Prisma.JsonNull,
      },
    })
  } catch {
    // Abaikan jika audit log gagal
  }

  return deleted
}
