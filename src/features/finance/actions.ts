// src/features/finance/actions.ts
'use server'

import { revalidatePath, updateTag } from 'next/cache'
import { CACHE_TAGS } from '@/constants/cache-tags'
import { createClient } from '@/lib/supabase/server'
import { getOrCreateDbUser } from '@/services/user.service'
import { getTournamentById } from '@/services/tournament.service'
import {
  createTournamentExpense,
  updateTournamentExpense,
  deleteTournamentExpense,
  createTournamentIncome,
  updateTournamentIncome,
  deleteTournamentIncome,
} from '@/services/finance.service'
import {
  createExpenseSchema,
  updateExpenseSchema,
  createIncomeSchema,
  updateIncomeSchema,
  type CreateExpenseInput,
  type UpdateExpenseInput,
  type CreateIncomeInput,
  type UpdateIncomeInput,
} from '@/validators/finance.schema'
import { formatErrorMessage } from '@/lib/errors'

export interface ActionResponse<T = unknown> {
  success: boolean
  error?: string
  fieldErrors?: Record<string, string[]>
  data?: T
}

/**
 * Helper untuk verifikasi hak akses admin/pemilik turnamen
 */
async function verifyTournamentAdmin(tournamentId: string) {
  const supabase = await createClient()
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser()

  if (!authUser) {
    throw new Error('Sesi login telah berakhir. Silakan login kembali.')
  }

  const dbUser = await getOrCreateDbUser(authUser)
  if (!dbUser) {
    throw new Error('Akun pengguna tidak ditemukan di database sistem.')
  }

  const tournament = await getTournamentById(tournamentId)
  if (!tournament) {
    throw new Error('Turnamen tidak ditemukan.')
  }

  const isSuperAdmin = dbUser.role === 'SUPER_ADMIN'
  const isOwner = tournament.createdById === dbUser.id

  if (!isSuperAdmin && !isOwner) {
    throw new Error('Anda tidak memiliki izin mengelola keuangan turnamen ini.')
  }

  return { dbUser, tournament }
}

function revalidateFinance(tournamentId: string) {
  try {
    updateTag(CACHE_TAGS.FINANCE(tournamentId))
    updateTag(CACHE_TAGS.PAYMENTS(tournamentId))
  } catch {
    // Abaikan jika running di context tanpa cache tag update
  }
  revalidatePath('/admin/payments')
}

// ==========================================
// 1. ACTIONS PENGELUARAN (EXPENSES)
// ==========================================

export async function createExpenseAction(
  tournamentId: string,
  rawValues: CreateExpenseInput
): Promise<ActionResponse> {
  try {
    const { dbUser } = await verifyTournamentAdmin(tournamentId)

    const parsed = createExpenseSchema.safeParse(rawValues)
    if (!parsed.success) {
      return {
        success: false,
        error: 'Terdapat kesalahan pada isian formulir pengeluaran.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      }
    }

    await createTournamentExpense(tournamentId, parsed.data, dbUser.id)
    revalidateFinance(tournamentId)

    return { success: true }
  } catch (error: unknown) {
    return {
      success: false,
      error: formatErrorMessage(error),
    }
  }
}

export async function updateExpenseAction(
  tournamentId: string,
  expenseId: string,
  rawValues: UpdateExpenseInput
): Promise<ActionResponse> {
  try {
    const { dbUser } = await verifyTournamentAdmin(tournamentId)

    const parsed = updateExpenseSchema.safeParse({ ...rawValues, id: expenseId })
    if (!parsed.success) {
      return {
        success: false,
        error: 'Terdapat kesalahan pada data perbaruan pengeluaran.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      }
    }

    await updateTournamentExpense(tournamentId, expenseId, parsed.data, dbUser.id)
    revalidateFinance(tournamentId)

    return { success: true }
  } catch (error: unknown) {
    return {
      success: false,
      error: formatErrorMessage(error),
    }
  }
}

export async function deleteExpenseAction(
  tournamentId: string,
  expenseId: string
): Promise<ActionResponse> {
  try {
    const { dbUser } = await verifyTournamentAdmin(tournamentId)

    if (!expenseId) {
      return { success: false, error: 'ID pengeluaran tidak valid.' }
    }

    await deleteTournamentExpense(tournamentId, expenseId, dbUser.id)
    revalidateFinance(tournamentId)

    return { success: true }
  } catch (error: unknown) {
    return {
      success: false,
      error: formatErrorMessage(error),
    }
  }
}

// ==========================================
// 2. ACTIONS PEMASUKAN LAIN (OTHER INCOMES)
// ==========================================

export async function createIncomeAction(
  tournamentId: string,
  rawValues: CreateIncomeInput
): Promise<ActionResponse> {
  try {
    const { dbUser } = await verifyTournamentAdmin(tournamentId)

    const parsed = createIncomeSchema.safeParse(rawValues)
    if (!parsed.success) {
      return {
        success: false,
        error: 'Terdapat kesalahan pada isian formulir pemasukan.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      }
    }

    await createTournamentIncome(tournamentId, parsed.data, dbUser.id)
    revalidateFinance(tournamentId)

    return { success: true }
  } catch (error: unknown) {
    return {
      success: false,
      error: formatErrorMessage(error),
    }
  }
}

export async function updateIncomeAction(
  tournamentId: string,
  incomeId: string,
  rawValues: UpdateIncomeInput
): Promise<ActionResponse> {
  try {
    const { dbUser } = await verifyTournamentAdmin(tournamentId)

    const parsed = updateIncomeSchema.safeParse({ ...rawValues, id: incomeId })
    if (!parsed.success) {
      return {
        success: false,
        error: 'Terdapat kesalahan pada data perbaruan pemasukan.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      }
    }

    await updateTournamentIncome(tournamentId, incomeId, parsed.data, dbUser.id)
    revalidateFinance(tournamentId)

    return { success: true }
  } catch (error: unknown) {
    return {
      success: false,
      error: formatErrorMessage(error),
    }
  }
}

export async function deleteIncomeAction(
  tournamentId: string,
  incomeId: string
): Promise<ActionResponse> {
  try {
    const { dbUser } = await verifyTournamentAdmin(tournamentId)

    if (!incomeId) {
      return { success: false, error: 'ID pemasukan tidak valid.' }
    }

    await deleteTournamentIncome(tournamentId, incomeId, dbUser.id)
    revalidateFinance(tournamentId)

    return { success: true }
  } catch (error: unknown) {
    return {
      success: false,
      error: formatErrorMessage(error),
    }
  }
}
