// src/services/payment.service.ts
import { unstable_cache } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { PaymentMethod, PaymentStatus, Prisma } from '@prisma/client'
import { RecordPaymentInput } from '@/validators/payment.schema'
import { CACHE_TAGS } from '@/constants/cache-tags'

export interface TournamentPaymentSummary {
  tournament: {
    id: string
    name: string
    slug: string
    registrationFee: number
    isRegistrationOpen: boolean
    status: string
  }
  stats: {
    totalTeams: number
    paidCount: number
    pendingCount: number
    unpaidCount: number
    waivedCount: number
    rejectedCount: number
    totalPaidAmount: number
    expectedTotalAmount: number
  }
  teams: Array<{
    id: string // tournamentTeamId
    teamId: string
    teamName: string
    clubName: string | null
    logoUrl: string | null
    region: string | null
    picName: string | null
    picWhatsapp: string | null
    adminNotes: string | null
    paymentStatus: PaymentStatus
    verificationStatus: string
    registeredAt: Date
    latestPayment: {
      id: string
      amount: number
      paymentMethod: PaymentMethod | null
      paidAt: Date | null
      referenceNumber: string | null
      proofFileUrl: string | null
      notes: string | null
      status: PaymentStatus
      verifiedAt: Date | null
      verifiedByName: string | null
      rejectionReason: string | null
      createdAt: Date
    } | null
    paymentHistory: Array<{
      id: string
      amount: number
      paymentMethod: PaymentMethod | null
      paidAt: Date | null
      referenceNumber: string | null
      proofFileUrl: string | null
      notes: string | null
      status: PaymentStatus
      verifiedAt: Date | null
      verifiedByName: string | null
      rejectionReason: string | null
      createdAt: Date
    }>
  }>
}

/**
 * Mengambil ringkasan data pembayaran lengkap suatu turnamen
 */
export async function getTournamentPayments(
  tournamentId: string,
  filter?: { status?: PaymentStatus; search?: string }
): Promise<TournamentPaymentSummary | null> {
  const cacheKey = `${tournamentId}-${filter?.status || 'all'}-${filter?.search || ''}`
  return unstable_cache(
    async (tId: string) => {
      const [tournament, tournamentTeams] = await Promise.all([
        prisma.tournament.findUnique({
          where: { id: tId, deletedAt: null },
          select: {
            id: true,
            name: true,
            slug: true,
            registrationFee: true,
            isRegistrationOpen: true,
            status: true,
          },
        }),
        prisma.tournamentTeam.findMany({
          relationLoadStrategy: 'join',
          where: {
            tournamentId: tId,
        ...(filter?.status ? { paymentStatus: filter.status } : {}),
        ...(filter?.search
          ? {
              OR: [
                { team: { name: { contains: filter.search, mode: 'insensitive' } } },
                { picName: { contains: filter.search, mode: 'insensitive' } },
                { picWhatsapp: { contains: filter.search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include: {
        team: {
          include: {
            club: { select: { id: true, name: true } },
          },
        },
        payments: {
          orderBy: { createdAt: 'desc' },
          include: {
            verifiedBy: {
              select: { id: true, fullName: true },
            },
          },
        },
      },
      orderBy: { registeredAt: 'asc' },
    }),
  ])

  if (!tournament) return null

  const regFee = Number(tournament.registrationFee)

  let paidCount = 0
  let pendingCount = 0
  let unpaidCount = 0
  let waivedCount = 0
  let rejectedCount = 0
  let totalPaidAmount = 0

  const mappedTeams = tournamentTeams.map((tt) => {
    // Hitung statistik berdasarkan paymentStatus tim
    switch (tt.paymentStatus) {
      case 'PAID':
        paidCount++
        break
      case 'PENDING_VERIFICATION':
        pendingCount++
        break
      case 'WAIVED':
        waivedCount++
        break
      case 'REJECTED':
        rejectedCount++
        break
      default:
        unpaidCount++
        break
    }

    const latest = tt.payments[0] || null

    // Tambahkan akumulasi pembayaran yang sah
    if (tt.paymentStatus === 'PAID') {
      if (latest && Number(latest.amount) > 0) {
        totalPaidAmount += Number(latest.amount)
      } else {
        totalPaidAmount += regFee
      }
    }

    return {
      id: tt.id,
      teamId: tt.teamId,
      teamName: tt.team.name,
      clubName: tt.team.club?.name || null,
      logoUrl: tt.team.logoUrl,
      region: tt.team.region,
      picName: tt.picName,
      picWhatsapp: tt.picWhatsapp,
      adminNotes: tt.adminNotes,
      paymentStatus: tt.paymentStatus,
      verificationStatus: tt.verificationStatus,
      registeredAt: tt.registeredAt,
      latestPayment: latest
        ? {
            id: latest.id,
            amount: Number(latest.amount),
            paymentMethod: latest.paymentMethod,
            paidAt: latest.paidAt,
            referenceNumber: latest.referenceNumber,
            proofFileUrl: latest.proofFileUrl,
            notes: latest.notes,
            status: latest.status,
            verifiedAt: latest.verifiedAt,
            verifiedByName: latest.verifiedBy?.fullName || null,
            rejectionReason: latest.rejectionReason,
            createdAt: latest.createdAt,
          }
        : null,
      paymentHistory: tt.payments.map((p) => ({
        id: p.id,
        amount: Number(p.amount),
        paymentMethod: p.paymentMethod,
        paidAt: p.paidAt,
        referenceNumber: p.referenceNumber,
        proofFileUrl: p.proofFileUrl,
        notes: p.notes,
        status: p.status,
        verifiedAt: p.verifiedAt,
        verifiedByName: p.verifiedBy?.fullName || null,
        rejectionReason: p.rejectionReason,
        createdAt: p.createdAt,
      })),
    }
  })

  return {
    tournament: {
      id: tournament.id,
      name: tournament.name,
      slug: tournament.slug,
      registrationFee: regFee,
      isRegistrationOpen: tournament.isRegistrationOpen,
      status: tournament.status,
    },
    stats: {
      totalTeams: tournamentTeams.length,
      paidCount,
      pendingCount,
      unpaidCount,
      waivedCount,
      rejectedCount,
      totalPaidAmount,
      expectedTotalAmount: tournamentTeams.length * regFee,
    },
    teams: mappedTeams,
  }
    },
    ['getTournamentPayments', cacheKey],
    {
      tags: [CACHE_TAGS.PAYMENTS(tournamentId)],
      revalidate: 60,
    }
  )(tournamentId)
}

/**
 * Mencatat atau memperbarui pembayaran tim (oleh Admin)
 */
export async function recordPayment(
  data: RecordPaymentInput,
  adminUserId: string
) {
  return await prisma.$transaction(async (tx) => {
    const tournamentTeam = await tx.tournamentTeam.findUnique({
      where: { id: data.tournamentTeamId },
      include: {
        tournament: true,
        team: true,
      },
    })

    if (!tournamentTeam) {
      throw new Error('Data tim turnamen tidak ditemukan.')
    }

    const isVerifiedNow = data.status === 'PAID' || data.status === 'WAIVED'
    const paidAtDate = data.paidAt ? new Date(data.paidAt) : isVerifiedNow ? new Date() : null

    // 1. Buat record transaksi pembayaran baru
    const payment = await tx.registrationPayment.create({
      data: {
        tournamentTeamId: data.tournamentTeamId,
        amount: new Prisma.Decimal(data.amount),
        paymentMethod: data.paymentMethod,
        paidAt: paidAtDate,
        referenceNumber: data.referenceNumber?.trim() || null,
        proofFileUrl: data.proofFileUrl?.trim() || null,
        notes: data.notes?.trim() || null,
        status: data.status,
        verifiedById: isVerifiedNow ? adminUserId : null,
        verifiedAt: isVerifiedNow ? new Date() : null,
      },
    })

    // 2. Sinkronkan status pembayaran di tabel tournament_teams
    await tx.tournamentTeam.update({
      where: { id: data.tournamentTeamId },
      data: {
        paymentStatus: data.status,
        ...(data.notes ? { adminNotes: data.notes } : {}),
      },
    })

    // 3. Catat audit log
    await tx.auditLog.create({
      data: {
        userId: adminUserId,
        action: 'PAYMENT_UPDATED',
        entityType: 'RegistrationPayment',
        entityId: payment.id,
        newValues: {
          tournamentTeamId: data.tournamentTeamId,
          teamName: tournamentTeam.team.name,
          amount: data.amount,
          paymentMethod: data.paymentMethod,
          status: data.status,
          referenceNumber: data.referenceNumber,
        },
      },
    })

    return payment
  })
}

/**
 * Memverifikasi bukti pembayaran tim (Approve = PAID, Reject = REJECTED)
 */
export async function verifyPayment(
  paymentId: string,
  status: 'PAID' | 'REJECTED',
  adminUserId: string,
  rejectionReason?: string | null
) {
  return await prisma.$transaction(async (tx) => {
    const payment = await tx.registrationPayment.findUnique({
      where: { id: paymentId },
      include: {
        tournamentTeam: {
          include: { team: true },
        },
      },
    })

    if (!payment) {
      throw new Error('Data pembayaran tidak ditemukan.')
    }

    const now = new Date()

    // 1. Update status pada record payment
    const updatedPayment = await tx.registrationPayment.update({
      where: { id: paymentId },
      data: {
        status,
        verifiedById: adminUserId,
        verifiedAt: now,
        rejectionReason: status === 'REJECTED' ? rejectionReason?.trim() || 'Bukti pembayaran tidak sesuai' : null,
      },
    })

    // 2. Sinkronkan status pada tabel tournament_teams
    await tx.tournamentTeam.update({
      where: { id: payment.tournamentTeamId },
      data: {
        paymentStatus: status,
      },
    })

    // 3. Catat audit log
    await tx.auditLog.create({
      data: {
        userId: adminUserId,
        action: status === 'PAID' ? 'PAYMENT_VERIFIED' : 'PAYMENT_REJECTED',
        entityType: 'RegistrationPayment',
        entityId: payment.id,
        newValues: {
          tournamentTeamId: payment.tournamentTeamId,
          teamName: payment.tournamentTeam.team.name,
          status,
          rejectionReason: status === 'REJECTED' ? rejectionReason : null,
        },
      },
    })

    return updatedPayment
  })
}

/**
 * Update cepat status pembayaran tim (misalnya panitia menerima pembayaran tunai di meja registrasi)
 */
export async function quickUpdateTeamPaymentStatus(
  tournamentTeamId: string,
  status: PaymentStatus,
  adminUserId: string,
  notes?: string | null
) {
  return await prisma.$transaction(async (tx) => {
    const tournamentTeam = await tx.tournamentTeam.findUnique({
      where: { id: tournamentTeamId },
      include: { tournament: true, team: true },
    })

    if (!tournamentTeam) {
      throw new Error('Data tim turnamen tidak ditemukan.')
    }

    const isPaid = status === 'PAID' || status === 'WAIVED'
    const fee = Number(tournamentTeam.tournament.registrationFee)

    // Buat riwayat pembayaran jika status diubah ke PAID/WAIVED
    const payment = await tx.registrationPayment.create({
      data: {
        tournamentTeamId,
        amount: isPaid ? new Prisma.Decimal(fee) : new Prisma.Decimal(0),
        paymentMethod: status === 'WAIVED' ? 'OTHER' : 'CASH',
        paidAt: isPaid ? new Date() : null,
        notes: notes || `Diperbarui langsung oleh admin (${status})`,
        status,
        verifiedById: isPaid ? adminUserId : null,
        verifiedAt: isPaid ? new Date() : null,
      },
    })

    // Update status di tournament_teams
    await tx.tournamentTeam.update({
      where: { id: tournamentTeamId },
      data: {
        paymentStatus: status,
        ...(notes ? { adminNotes: notes } : {}),
      },
    })

    // Audit log
    await tx.auditLog.create({
      data: {
        userId: adminUserId,
        action: 'PAYMENT_UPDATED',
        entityType: 'TournamentTeam',
        entityId: tournamentTeamId,
        newValues: {
          teamName: tournamentTeam.team.name,
          status,
          notes,
        },
      },
    })

    return payment
  })
}

/**
 * Mengambil daftar turnamen milik admin untuk dropdown switcher
 */
export async function getAdminTournamentsList(adminUserId: string, isSuperAdmin: boolean) {
  return unstable_cache(
    async (userId: string, superAdmin: boolean) => {
      return await prisma.tournament.findMany({
        where: {
          deletedAt: null,
          ...(superAdmin ? {} : { createdById: userId }),
        },
        select: {
          id: true,
          name: true,
          slug: true,
          category: true,
          sportType: true,
          registrationFee: true,
          status: true,
          _count: {
            select: {
              tournamentTeams: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      })
    },
    ['getAdminTournamentsList', adminUserId, String(isSuperAdmin)],
    {
      tags: [CACHE_TAGS.TOURNAMENTS],
      revalidate: 60,
    }
  )(adminUserId, isSuperAdmin)
}
