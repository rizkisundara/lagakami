// src/services/finance.service.ts
import { unstable_cache } from 'next/cache'
import { prisma } from '@/lib/prisma'
import {
  ExpenseCategory,
  IncomeCategory,
  PaymentMethod,
  PaymentStatus,
  Prisma,
} from '@prisma/client'
import { CACHE_TAGS } from '@/constants/cache-tags'
import {
  CreateExpenseInput,
  UpdateExpenseInput,
  CreateIncomeInput,
  UpdateIncomeInput,
} from '@/validators/finance.schema'
import { EXPENSE_CATEGORY_LABEL, INCOME_CATEGORY_LABEL } from '@/constants/finance'

export interface ExpenseRecordItem {
  id: string
  tournamentId: string
  title: string
  category: ExpenseCategory
  categoryLabel: string
  amount: number
  expenseDate: Date
  paymentMethod: PaymentMethod
  recipient: string | null
  receiptFileUrl: string | null
  notes: string | null
  recordedById: string | null
  recordedByName: string | null
  createdAt: Date
  updatedAt: Date
}

export interface IncomeRecordItem {
  id: string
  tournamentId: string
  title: string
  category: IncomeCategory
  categoryLabel: string
  amount: number
  incomeDate: Date
  paymentMethod: PaymentMethod
  sourceName: string | null
  proofFileUrl: string | null
  notes: string | null
  recordedById: string | null
  recordedByName: string | null
  createdAt: Date
  updatedAt: Date
}

export interface CategoryBreakdownItem<T = string> {
  category: T
  label: string
  amount: number
  percentage: number
  count: number
}

export interface TournamentFinanceSummary {
  tournament: {
    id: string
    name: string
    slug: string
    registrationFee: number
    status: string
  }
  overview: {
    totalRegistrationIncome: number
    totalOtherIncome: number
    totalAllIncome: number
    totalExpenses: number
    netCashflow: number
    isSurplus: boolean
    teamCount: {
      total: number
      paid: number
      unpaid: number
    }
    expenseCount: number
    otherIncomeCount: number
  }
  expenseCategoryBreakdown: CategoryBreakdownItem<ExpenseCategory>[]
  incomeCategoryBreakdown: CategoryBreakdownItem<IncomeCategory | 'REGISTRATION'>[]
  expenses: ExpenseRecordItem[]
  incomes: IncomeRecordItem[]
}

/**
 * Mengambil ringkasan keuangan lengkap turnamen (Cashflow, Pemasukan Registrasi, Pemasukan Lain, Pengeluaran)
 */
export async function getTournamentFinanceSummary(
  tournamentId: string
): Promise<TournamentFinanceSummary | null> {
  return unstable_cache(
    async (): Promise<TournamentFinanceSummary | null> => {
      // 1. Ambil data turnamen dasar
      const tournament = await prisma.tournament.findUnique({
        where: { id: tournamentId, deletedAt: null },
        select: {
          id: true,
          name: true,
          slug: true,
          registrationFee: true,
          status: true,
        },
      })

      if (!tournament) return null

      // 2. Ambil data tim & pembayaran registrasi
      const tournamentTeams = await prisma.tournamentTeam.findMany({
        where: { tournamentId },
        select: {
          id: true,
          paymentStatus: true,
          payments: {
            where: {
              status: { in: [PaymentStatus.PAID, PaymentStatus.WAIVED] },
            },
            select: {
              amount: true,
              status: true,
            },
          },
        },
      })

      let totalRegistrationIncome = 0
      let paidTeamsCount = 0
      let unpaidTeamsCount = 0

      for (const tt of tournamentTeams) {
        if (tt.paymentStatus === PaymentStatus.PAID || tt.paymentStatus === PaymentStatus.WAIVED) {
          paidTeamsCount++
          // Hitung total dari pembayaran yang diverifikasi atau fallback ke registrationFee jika dibebaskan
          const verifiedSum = tt.payments.reduce((acc, p) => acc + Number(p.amount), 0)
          totalRegistrationIncome += verifiedSum > 0 ? verifiedSum : (tt.paymentStatus === PaymentStatus.PAID ? Number(tournament.registrationFee) : 0)
        } else {
          unpaidTeamsCount++
        }
      }

      // 3. Ambil seluruh data pemasukan lainnya (sponsorship, donasi, tiket, dll)
      const rawIncomes = await prisma.tournamentIncome.findMany({
        where: { tournamentId, deletedAt: null },
        include: {
          recordedBy: {
            select: { fullName: true },
          },
        },
        orderBy: { incomeDate: 'desc' },
      })

      const incomes: IncomeRecordItem[] = rawIncomes.map((item) => ({
        id: item.id,
        tournamentId: item.tournamentId,
        title: item.title,
        category: item.category,
        categoryLabel: INCOME_CATEGORY_LABEL[item.category] || item.category,
        amount: Number(item.amount),
        incomeDate: item.incomeDate,
        paymentMethod: item.paymentMethod,
        sourceName: item.sourceName,
        proofFileUrl: item.proofFileUrl,
        notes: item.notes,
        recordedById: item.recordedById,
        recordedByName: item.recordedBy?.fullName || null,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
      }))

      const totalOtherIncome = incomes.reduce((acc, inc) => acc + inc.amount, 0)
      const totalAllIncome = totalRegistrationIncome + totalOtherIncome

      // 4. Ambil seluruh data pengeluaran operasional
      const rawExpenses = await prisma.tournamentExpense.findMany({
        where: { tournamentId, deletedAt: null },
        include: {
          recordedBy: {
            select: { fullName: true },
          },
        },
        orderBy: { expenseDate: 'desc' },
      })

      const expenses: ExpenseRecordItem[] = rawExpenses.map((item) => ({
        id: item.id,
        tournamentId: item.tournamentId,
        title: item.title,
        category: item.category,
        categoryLabel: EXPENSE_CATEGORY_LABEL[item.category] || item.category,
        amount: Number(item.amount),
        expenseDate: item.expenseDate,
        paymentMethod: item.paymentMethod,
        recipient: item.recipient,
        receiptFileUrl: item.receiptFileUrl,
        notes: item.notes,
        recordedById: item.recordedById,
        recordedByName: item.recordedBy?.fullName || null,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
      }))

      const totalExpenses = expenses.reduce((acc, exp) => acc + exp.amount, 0)
      const netCashflow = totalAllIncome - totalExpenses

      // 5. Hitung Breakdown Kategori Pengeluaran
      const expenseCatMap: Record<ExpenseCategory, { amount: number; count: number }> = {
        VENUE_EQUIPMENT: { amount: 0, count: 0 },
        REFEREE_OFFICIAL: { amount: 0, count: 0 },
        CONSUMPTION_LOGISTICS: { amount: 0, count: 0 },
        PRIZE_TROPHY: { amount: 0, count: 0 },
        PRINTING_BANNER: { amount: 0, count: 0 },
        MEDICAL_FIRST_AID: { amount: 0, count: 0 },
        OTHER: { amount: 0, count: 0 },
      }

      for (const exp of expenses) {
        if (expenseCatMap[exp.category]) {
          expenseCatMap[exp.category].amount += exp.amount
          expenseCatMap[exp.category].count += 1
        }
      }

      const expenseCategoryBreakdown: CategoryBreakdownItem<ExpenseCategory>[] = Object.entries(expenseCatMap)
        .map(([category, data]) => ({
          category: category as ExpenseCategory,
          label: EXPENSE_CATEGORY_LABEL[category as ExpenseCategory] || category,
          amount: data.amount,
          count: data.count,
          percentage: totalExpenses > 0 ? Math.round((data.amount / totalExpenses) * 100) : 0,
        }))
        .filter((item) => item.amount > 0 || item.count > 0)
        .sort((a, b) => b.amount - a.amount)

      // 6. Hitung Breakdown Kategori Pemasukan
      const incomeCatMap: Record<string, { amount: number; count: number; label: string }> = {
        REGISTRATION: {
          amount: totalRegistrationIncome,
          count: paidTeamsCount,
          label: 'Registrasi Tim Peserta',
        },
      }

      for (const inc of incomes) {
        if (!incomeCatMap[inc.category]) {
          incomeCatMap[inc.category] = {
            amount: 0,
            count: 0,
            label: INCOME_CATEGORY_LABEL[inc.category] || inc.category,
          }
        }
        incomeCatMap[inc.category].amount += inc.amount
        incomeCatMap[inc.category].count += 1
      }

      const incomeCategoryBreakdown: CategoryBreakdownItem<IncomeCategory | 'REGISTRATION'>[] = Object.entries(incomeCatMap)
        .map(([category, data]) => ({
          category: category as IncomeCategory | 'REGISTRATION',
          label: data.label,
          amount: data.amount,
          count: data.count,
          percentage: totalAllIncome > 0 ? Math.round((data.amount / totalAllIncome) * 100) : 0,
        }))
        .filter((item) => item.amount > 0 || item.count > 0)
        .sort((a, b) => b.amount - a.amount)

      return {
        tournament: {
          id: tournament.id,
          name: tournament.name,
          slug: tournament.slug,
          registrationFee: Number(tournament.registrationFee),
          status: tournament.status,
        },
        overview: {
          totalRegistrationIncome,
          totalOtherIncome,
          totalAllIncome,
          totalExpenses,
          netCashflow,
          isSurplus: netCashflow >= 0,
          teamCount: {
            total: tournamentTeams.length,
            paid: paidTeamsCount,
            unpaid: unpaidTeamsCount,
          },
          expenseCount: expenses.length,
          otherIncomeCount: incomes.length,
        },
        expenseCategoryBreakdown,
        incomeCategoryBreakdown,
        expenses,
        incomes,
      }
    },
    ['tournament-finance-summary', tournamentId],
    {
      revalidate: 60,
      tags: [CACHE_TAGS.FINANCE(tournamentId), CACHE_TAGS.PAYMENTS(tournamentId)],
    }
  )()
}

// ==========================================
// CRUD PENGELUARAN (EXPENSE)
// ==========================================

export async function createTournamentExpense(
  tournamentId: string,
  input: CreateExpenseInput,
  adminUserId: string
) {
  return await prisma.$transaction(async (tx) => {
    const expense = await tx.tournamentExpense.create({
      data: {
        tournamentId,
        title: input.title.trim(),
        category: input.category,
        amount: new Prisma.Decimal(input.amount),
        expenseDate: new Date(input.expenseDate),
        paymentMethod: input.paymentMethod,
        recipient: input.recipient?.trim() || null,
        receiptFileUrl: input.receiptFileUrl?.trim() || null,
        notes: input.notes?.trim() || null,
        recordedById: adminUserId,
      },
    })

    await tx.auditLog.create({
      data: {
        userId: adminUserId,
        action: 'EXPENSE_CREATED',
        entityType: 'TournamentExpense',
        entityId: expense.id,
        newValues: {
          tournamentId,
          title: expense.title,
          category: expense.category,
          amount: Number(expense.amount),
          recipient: expense.recipient,
        },
      },
    })

    return expense
  })
}

export async function updateTournamentExpense(
  tournamentId: string,
  expenseId: string,
  input: UpdateExpenseInput,
  adminUserId: string
) {
  return await prisma.$transaction(async (tx) => {
    const existing = await tx.tournamentExpense.findFirst({
      where: { id: expenseId, tournamentId, deletedAt: null },
    })

    if (!existing) {
      throw new Error('Catatan pengeluaran tidak ditemukan.')
    }

    const updated = await tx.tournamentExpense.update({
      where: { id: expenseId },
      data: {
        title: input.title.trim(),
        category: input.category,
        amount: new Prisma.Decimal(input.amount),
        expenseDate: new Date(input.expenseDate),
        paymentMethod: input.paymentMethod,
        recipient: input.recipient?.trim() || null,
        receiptFileUrl: input.receiptFileUrl?.trim() || null,
        notes: input.notes?.trim() || null,
      },
    })

    await tx.auditLog.create({
      data: {
        userId: adminUserId,
        action: 'EXPENSE_UPDATED',
        entityType: 'TournamentExpense',
        entityId: expenseId,
        oldValues: {
          title: existing.title,
          category: existing.category,
          amount: Number(existing.amount),
          recipient: existing.recipient,
        },
        newValues: {
          title: updated.title,
          category: updated.category,
          amount: Number(updated.amount),
          recipient: updated.recipient,
        },
      },
    })

    return updated
  })
}

export async function deleteTournamentExpense(
  tournamentId: string,
  expenseId: string,
  adminUserId: string
) {
  return await prisma.$transaction(async (tx) => {
    const existing = await tx.tournamentExpense.findFirst({
      where: { id: expenseId, tournamentId, deletedAt: null },
    })

    if (!existing) {
      throw new Error('Catatan pengeluaran tidak ditemukan.')
    }

    const deleted = await tx.tournamentExpense.update({
      where: { id: expenseId },
      data: { deletedAt: new Date() },
    })

    await tx.auditLog.create({
      data: {
        userId: adminUserId,
        action: 'EXPENSE_DELETED',
        entityType: 'TournamentExpense',
        entityId: expenseId,
        oldValues: {
          title: existing.title,
          category: existing.category,
          amount: Number(existing.amount),
        },
      },
    })

    return deleted
  })
}

// ==========================================
// CRUD PEMASUKAN LAINNYA (OTHER INCOME)
// ==========================================

export async function createTournamentIncome(
  tournamentId: string,
  input: CreateIncomeInput,
  adminUserId: string
) {
  return await prisma.$transaction(async (tx) => {
    const income = await tx.tournamentIncome.create({
      data: {
        tournamentId,
        title: input.title.trim(),
        category: input.category,
        amount: new Prisma.Decimal(input.amount),
        incomeDate: new Date(input.incomeDate),
        paymentMethod: input.paymentMethod,
        sourceName: input.sourceName?.trim() || null,
        proofFileUrl: input.proofFileUrl?.trim() || null,
        notes: input.notes?.trim() || null,
        recordedById: adminUserId,
      },
    })

    await tx.auditLog.create({
      data: {
        userId: adminUserId,
        action: 'INCOME_CREATED',
        entityType: 'TournamentIncome',
        entityId: income.id,
        newValues: {
          tournamentId,
          title: income.title,
          category: income.category,
          amount: Number(income.amount),
          sourceName: income.sourceName,
        },
      },
    })

    return income
  })
}

export async function updateTournamentIncome(
  tournamentId: string,
  incomeId: string,
  input: UpdateIncomeInput,
  adminUserId: string
) {
  return await prisma.$transaction(async (tx) => {
    const existing = await tx.tournamentIncome.findFirst({
      where: { id: incomeId, tournamentId, deletedAt: null },
    })

    if (!existing) {
      throw new Error('Catatan pemasukan tidak ditemukan.')
    }

    const updated = await tx.tournamentIncome.update({
      where: { id: incomeId },
      data: {
        title: input.title.trim(),
        category: input.category,
        amount: new Prisma.Decimal(input.amount),
        incomeDate: new Date(input.incomeDate),
        paymentMethod: input.paymentMethod,
        sourceName: input.sourceName?.trim() || null,
        proofFileUrl: input.proofFileUrl?.trim() || null,
        notes: input.notes?.trim() || null,
      },
    })

    await tx.auditLog.create({
      data: {
        userId: adminUserId,
        action: 'INCOME_UPDATED',
        entityType: 'TournamentIncome',
        entityId: incomeId,
        oldValues: {
          title: existing.title,
          category: existing.category,
          amount: Number(existing.amount),
          sourceName: existing.sourceName,
        },
        newValues: {
          title: updated.title,
          category: updated.category,
          amount: Number(updated.amount),
          sourceName: updated.sourceName,
        },
      },
    })

    return updated
  })
}

export async function deleteTournamentIncome(
  tournamentId: string,
  incomeId: string,
  adminUserId: string
) {
  return await prisma.$transaction(async (tx) => {
    const existing = await tx.tournamentIncome.findFirst({
      where: { id: incomeId, tournamentId, deletedAt: null },
    })

    if (!existing) {
      throw new Error('Catatan pemasukan tidak ditemukan.')
    }

    const deleted = await tx.tournamentIncome.update({
      where: { id: incomeId },
      data: { deletedAt: new Date() },
    })

    await tx.auditLog.create({
      data: {
        userId: adminUserId,
        action: 'INCOME_DELETED',
        entityType: 'TournamentIncome',
        entityId: incomeId,
        oldValues: {
          title: existing.title,
          category: existing.category,
          amount: Number(existing.amount),
        },
      },
    })

    return deleted
  })
}
