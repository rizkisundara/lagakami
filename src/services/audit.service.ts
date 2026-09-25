// src/services/audit.service.ts
import { prisma } from '@/lib/prisma'
import { Prisma, type AuditAction } from '@prisma/client'

export interface GetAuditLogsParams {
  page?: number
  pageSize?: number
  search?: string
  action?: AuditAction | 'ALL'
  category?: 'ALL' | 'FINANCE' | 'MATCH' | 'BRACKET' | 'CRUD'
  dateRange?: 'all' | 'today' | '7d' | '30d'
  userId?: string
}

const FINANCE_ACTIONS: AuditAction[] = [
  'PAYMENT_UPDATED',
  'PAYMENT_VERIFIED',
  'PAYMENT_REJECTED',
  'EXPENSE_CREATED',
  'EXPENSE_UPDATED',
  'EXPENSE_DELETED',
  'INCOME_CREATED',
  'INCOME_UPDATED',
  'INCOME_DELETED',
]

const MATCH_ACTIONS: AuditAction[] = [
  'SCORE_SUBMITTED',
  'SCORE_UPDATED',
  'SCORE_CONFIRMED',
]

const BRACKET_ACTIONS: AuditAction[] = [
  'DRAW_EXECUTED',
  'DRAW_LOCKED',
  'DRAW_UNLOCKED',
  'BRACKET_PUBLISHED',
]

const CRUD_ACTIONS: AuditAction[] = ['CREATE', 'UPDATE', 'DELETE']

export function getActionCategory(action: AuditAction): {
  id: 'FINANCE' | 'MATCH' | 'BRACKET' | 'CRUD' | 'OTHER'
  label: string
  color: string
} {
  if (FINANCE_ACTIONS.includes(action)) {
    return {
      id: 'FINANCE',
      label: 'KEUANGAN & KAS',
      color: 'bg-[#D4F5C4] text-black border-black',
    }
  }
  if (MATCH_ACTIONS.includes(action)) {
    return {
      id: 'MATCH',
      label: 'SKOR & MATCH',
      color: 'bg-[#E8D5FF] text-black border-black',
    }
  }
  if (BRACKET_ACTIONS.includes(action)) {
    return {
      id: 'BRACKET',
      label: 'BAGAN & UNDIAN',
      color: 'bg-[#FEF08A] text-black border-black',
    }
  }
  if (CRUD_ACTIONS.includes(action)) {
    return {
      id: 'CRUD',
      label: 'OPERASI CRUD',
      color: 'bg-[#C8E6FF] text-black border-black',
    }
  }
  return {
    id: 'OTHER',
    label: 'LAINNYA',
    color: 'bg-gray-100 text-black border-black',
  }
}

export function formatActionLabel(action: AuditAction): string {
  switch (action) {
    case 'PAYMENT_VERIFIED':
      return 'Verifikasi Pembayaran'
    case 'PAYMENT_REJECTED':
      return 'Tolak Pembayaran'
    case 'PAYMENT_UPDATED':
      return 'Perbarui Pembayaran'
    case 'EXPENSE_CREATED':
      return 'Catat Pengeluaran'
    case 'EXPENSE_UPDATED':
      return 'Edit Pengeluaran'
    case 'EXPENSE_DELETED':
      return 'Hapus Pengeluaran'
    case 'INCOME_CREATED':
      return 'Catat Pemasukan Lain'
    case 'INCOME_UPDATED':
      return 'Edit Pemasukan Lain'
    case 'INCOME_DELETED':
      return 'Hapus Pemasukan Lain'
    case 'DRAW_EXECUTED':
      return 'Undi Bagan (Draw)'
    case 'DRAW_LOCKED':
      return 'Kunci Bagan Resmi'
    case 'DRAW_UNLOCKED':
      return 'Buka Kunci Bagan'
    case 'BRACKET_PUBLISHED':
      return 'Publikasikan Bagan'
    case 'SCORE_SUBMITTED':
      return 'Input Skor Live'
    case 'SCORE_UPDATED':
      return 'Perbarui Skor'
    case 'SCORE_CONFIRMED':
      return 'Konfirmasi Selesai Match'
    case 'CREATE':
      return 'Buat Data Baru'
    case 'UPDATE':
      return 'Perbarui Data'
    case 'DELETE':
      return 'Hapus Data'
    default:
      return action
  }
}

export async function getAuditLogs(params: GetAuditLogsParams = {}) {
  const {
    page = 1,
    pageSize = 20,
    search,
    action,
    category,
    dateRange,
    userId,
  } = params

  const where: Prisma.AuditLogWhereInput = {}

  // 1. Filter User ID
  if (userId) {
    where.userId = userId
  }

  // 2. Filter Action Spesifik
  if (action && action !== 'ALL') {
    where.action = action
  }

  // 3. Filter Category
  if (category && category !== 'ALL') {
    if (category === 'FINANCE') {
      where.action = { in: FINANCE_ACTIONS }
    } else if (category === 'MATCH') {
      where.action = { in: MATCH_ACTIONS }
    } else if (category === 'BRACKET') {
      where.action = { in: BRACKET_ACTIONS }
    } else if (category === 'CRUD') {
      where.action = { in: CRUD_ACTIONS }
    }
  }

  // 4. Filter Date Range
  if (dateRange && dateRange !== 'all') {
    const now = new Date()
    let startDate: Date

    if (dateRange === 'today') {
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    } else if (dateRange === '7d') {
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    } else if (dateRange === '30d') {
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
    } else {
      startDate = new Date(0)
    }

    where.createdAt = { gte: startDate }
  }

  // 5. Search Filter (nama user, email, notes, entityType, entityId)
  if (search && search.trim()) {
    const term = search.trim()
    where.OR = [
      { notes: { contains: term, mode: 'insensitive' } },
      { entityType: { contains: term, mode: 'insensitive' } },
      { entityId: { contains: term, mode: 'insensitive' } },
      {
        user: {
          OR: [
            { fullName: { contains: term, mode: 'insensitive' } },
            { email: { contains: term, mode: 'insensitive' } },
          ],
        },
      },
    ]
  }

  const skip = (Math.max(1, page) - 1) * pageSize
  const take = Math.min(100, Math.max(1, pageSize))

  const [total, logs] = await Promise.all([
    prisma.auditLog.count({ where }),
    prisma.auditLog.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
            avatarUrl: true,
          },
        },
      },
    }),
  ])

  const totalPages = Math.ceil(total / take)

  return {
    logs,
    total,
    totalPages,
    currentPage: page,
    pageSize: take,
  }
}

export async function getAuditSummary() {
  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())

  const [
    totalLogs,
    financeLogs,
    matchLogs,
    bracketLogs,
    todayLogs,
  ] = await Promise.all([
    prisma.auditLog.count(),
    prisma.auditLog.count({ where: { action: { in: FINANCE_ACTIONS } } }),
    prisma.auditLog.count({ where: { action: { in: MATCH_ACTIONS } } }),
    prisma.auditLog.count({ where: { action: { in: BRACKET_ACTIONS } } }),
    prisma.auditLog.count({ where: { createdAt: { gte: todayStart } } }),
  ])

  return {
    totalLogs,
    financeLogs,
    matchLogs,
    bracketLogs,
    todayLogs,
  }
}
