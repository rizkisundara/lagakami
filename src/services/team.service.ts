import { prisma } from '@/lib/prisma'
import type { Prisma } from '@prisma/client'
import { normalizeWhatsApp } from '@/lib/utils'
import type { TeamFormValues } from '@/validators/team.schema'

export interface GetTeamsOptions {
  clubId?: string
  search?: string
  userId?: string
  isSuperAdmin?: boolean
}

export async function getTeams(options?: GetTeamsOptions) {
  const where: Prisma.TeamWhereInput = {
    deletedAt: null,
  }

  // Jika bukan Super Admin dan ada userId, hanya tampilkan tim milik user tersebut
  if (!options?.isSuperAdmin && options?.userId) {
    where.createdById = options.userId
  }

  if (options?.clubId) {
    where.clubId = options.clubId
  }

  if (options?.search) {
    where.OR = [
      { name: { contains: options.search, mode: 'insensitive' } },
      { groupName: { contains: options.search, mode: 'insensitive' } },
      { captainName: { contains: options.search, mode: 'insensitive' } },
      { region: { contains: options.search, mode: 'insensitive' } },
      { club: { name: { contains: options.search, mode: 'insensitive' } } },
    ]
  }

  return prisma.team.findMany({
    where,
    orderBy: { name: 'asc' },
    include: {
      club: {
        select: {
          id: true,
          name: true,
          shortName: true,
        },
      },
      createdBy: {
        select: {
          id: true,
          fullName: true,
          email: true,
          role: true,
        },
      },
    },
  })
}

export async function getTeamById(id: string) {
  return prisma.team.findFirst({
    where: { id, deletedAt: null },
    include: {
      club: true,
      createdBy: {
        select: {
          id: true,
          fullName: true,
          email: true,
        },
      },
      tournamentTeams: {
        include: {
          tournament: {
            select: { id: true, name: true, slug: true, status: true },
          },
        },
      },
    },
  })
}

export async function createTeam(data: TeamFormValues, userId?: string) {
  const normalizedWhatsapp = data.picWhatsapp ? normalizeWhatsApp(data.picWhatsapp) : null

  // Ensure valid club if provided
  let validClubId: string | null = null
  if (data.clubId) {
    const clubExists = await prisma.club.findUnique({ where: { id: data.clubId } })
    if (clubExists) {
      validClubId = clubExists.id
    }
  }

  // Ensure valid user if provided
  let validUserId: string | null = null
  if (userId) {
    const userExists = await prisma.user.findUnique({ where: { id: userId } })
    if (userExists) {
      validUserId = userExists.id
    }
  }

  return prisma.team.create({
    data: {
      name: data.name,
      groupName: data.groupName?.trim() || null,
      region: data.region || null,
      captainName: data.captainName || null,
      picName: data.picName || null,
      picWhatsapp: normalizedWhatsapp,
      logoUrl: data.logoUrl || null,
      ...(validClubId ? { club: { connect: { id: validClubId } } } : {}),
      ...(validUserId ? { createdBy: { connect: { id: validUserId } } } : {}),
    },
    include: {
      club: true,
    },
  })
}

export async function updateTeam(
  id: string,
  data: Partial<TeamFormValues>,
  userId?: string,
  isSuperAdmin?: boolean
) {
  if (!isSuperAdmin && userId) {
    const existing = await prisma.team.findFirst({
      where: { id, createdById: userId, deletedAt: null },
    })
    if (!existing) {
      throw new Error('Anda tidak memiliki izin untuk mengubah tim ini.')
    }
  }

  const normalizedWhatsapp =
    data.picWhatsapp !== undefined
      ? data.picWhatsapp
        ? normalizeWhatsApp(data.picWhatsapp)
        : null
      : undefined

  const updateData: Prisma.TeamUpdateInput = {
    name: data.name,
    groupName: data.groupName !== undefined ? (data.groupName?.trim() || null) : undefined,
    region: data.region !== undefined ? (data.region || null) : undefined,
    captainName: data.captainName !== undefined ? (data.captainName || null) : undefined,
    picName: data.picName !== undefined ? (data.picName || null) : undefined,
    picWhatsapp: normalizedWhatsapp,
    logoUrl: data.logoUrl !== undefined ? (data.logoUrl || null) : undefined,
  }

  if (data.clubId !== undefined) {
    if (data.clubId) {
      updateData.club = { connect: { id: data.clubId } }
    } else {
      updateData.club = { disconnect: true }
    }
  }

  return prisma.team.update({
    where: { id },
    data: updateData,
    include: {
      club: true,
    },
  })
}

export async function deleteTeam(
  id: string,
  userId?: string,
  isSuperAdmin?: boolean
) {
  if (!isSuperAdmin && userId) {
    const existing = await prisma.team.findFirst({
      where: { id, createdById: userId, deletedAt: null },
    })
    if (!existing) {
      throw new Error('Anda tidak memiliki izin untuk menghapus tim ini.')
    }
  }

  return prisma.team.update({
    where: { id },
    data: { deletedAt: new Date() },
  })
}
