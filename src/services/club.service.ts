// src/services/club.service.ts
import { prisma } from '@/lib/prisma'
import type { Prisma } from '@prisma/client'
import type { ClubFormValues } from '@/validators/club.schema'

export interface GetClubsOptions {
  search?: string
  userId?: string
  isSuperAdmin?: boolean
}

export async function getClubs(options?: GetClubsOptions | string) {
  const opts: GetClubsOptions =
    typeof options === 'string' ? { search: options } : options || {}

  const where: Prisma.ClubWhereInput = {
    deletedAt: null,
  }

  // Jika bukan Super Admin dan ada userId, hanya tampilkan klub milik user tersebut
  if (!opts.isSuperAdmin && opts.userId) {
    where.createdById = opts.userId
  }

  if (opts.search) {
    where.OR = [
      { name: { contains: opts.search, mode: 'insensitive' } },
      { shortName: { contains: opts.search, mode: 'insensitive' } },
      { region: { contains: opts.search, mode: 'insensitive' } },
    ]
  }

  return prisma.club.findMany({
    where,
    orderBy: { name: 'asc' },
    include: {
      _count: {
        select: { teams: { where: { deletedAt: null } } },
      },
      teams: {
        where: { deletedAt: null },
        orderBy: { name: 'asc' },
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

export async function getClubById(id: string) {
  return prisma.club.findFirst({
    where: { id, deletedAt: null },
    include: {
      teams: {
        where: { deletedAt: null },
        orderBy: { name: 'asc' },
      },
      createdBy: {
        select: {
          id: true,
          fullName: true,
          email: true,
        },
      },
    },
  })
}

export async function createClub(data: ClubFormValues, userId?: string) {
  return prisma.club.create({
    data: {
      name: data.name,
      shortName: data.shortName || null,
      region: data.region || null,
      description: data.description || null,
      createdById: userId || null,
    },
  })
}

export async function updateClub(
  id: string,
  data: Partial<ClubFormValues>,
  userId?: string,
  isSuperAdmin?: boolean
) {
  if (!isSuperAdmin && userId) {
    const existing = await prisma.club.findFirst({
      where: { id, createdById: userId, deletedAt: null },
    })
    if (!existing) {
      throw new Error('Anda tidak memiliki izin untuk mengubah klub ini.')
    }
  }

  return prisma.club.update({
    where: { id },
    data: {
      name: data.name,
      shortName: data.shortName !== undefined ? data.shortName : undefined,
      region: data.region !== undefined ? data.region : undefined,
      description: data.description !== undefined ? data.description : undefined,
    },
  })
}

export async function deleteClub(
  id: string,
  userId?: string,
  isSuperAdmin?: boolean
) {
  if (!isSuperAdmin && userId) {
    const existing = await prisma.club.findFirst({
      where: { id, createdById: userId, deletedAt: null },
    })
    if (!existing) {
      throw new Error('Anda tidak memiliki izin untuk menghapus klub ini.')
    }
  }

  return prisma.club.update({
    where: { id },
    data: { deletedAt: new Date() },
  })
}
