// src/features/payments/actions.ts
'use server'

import { revalidatePath, updateTag } from 'next/cache'
import { CACHE_TAGS } from '@/constants/cache-tags'
import { createClient } from '@/lib/supabase/server'
import { getOrCreateDbUser } from '@/services/user.service'
import { getTournamentById } from '@/services/tournament.service'
import {
  recordPayment,
  verifyPayment,
  quickUpdateTeamPaymentStatus,
} from '@/services/payment.service'
import {
  recordPaymentSchema,
  verifyPaymentSchema,
  type RecordPaymentInput,
} from '@/validators/payment.schema'
import { PaymentStatus } from '@prisma/client'
import { formatErrorMessage } from '@/lib/errors'

export interface ActionResponse {
  success: boolean
  error?: string
  fieldErrors?: Record<string, string[]>
}

/**
 * Mencatat atau memperbarui pembayaran tim (oleh Admin)
 */
export async function recordPaymentAction(
  tournamentId: string,
  rawValues: RecordPaymentInput
): Promise<ActionResponse> {
  try {
    const supabase = await createClient()
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser()

    if (!authUser) {
      return { success: false, error: 'Sesi login telah berakhir. Silakan login kembali untuk melanjutkan.' }
    }

    const dbUser = await getOrCreateDbUser(authUser)
    if (!dbUser) {
      return { success: false, error: 'Akun admin tidak ditemukan pada database sistem.' }
    }

    const tournament = await getTournamentById(tournamentId)
    if (!tournament) {
      return { success: false, error: 'Turnamen tidak ditemukan atau sudah dihapus.' }
    }

    // Cek izin (Super Admin atau Pemilik Turnamen)
    const isSuperAdmin = dbUser.role === 'SUPER_ADMIN'
    const isOwner = tournament.createdById === dbUser.id
    if (!isSuperAdmin && !isOwner) {
      return {
        success: false,
        error: 'Akses ditolak: Hanya penyelenggara turnamen atau Super Admin yang berhak mencatat pembayaran.',
      }
    }

    const parsed = recordPaymentSchema.safeParse(rawValues)
    if (!parsed.success) {
      const flattened = parsed.error.flatten()
      const firstMsg =
        Object.values(flattened.fieldErrors).flat()[0] ||
        flattened.formErrors[0] ||
        'Formulir pembayaran tidak valid. Harap periksa isian data Anda.'

      return {
        success: false,
        error: firstMsg,
        fieldErrors: flattened.fieldErrors as Record<string, string[]>,
      }
    }

    await recordPayment(parsed.data, dbUser.id)

    revalidatePath('/admin/payments')
    revalidatePath(`/admin/tournaments/${tournamentId}`)
    revalidatePath(`/admin/tournaments/${tournamentId}/teams`)
    revalidatePath(`/turnamen/${tournament.slug}`)

    updateTag(CACHE_TAGS.PAYMENTS(tournamentId))
    updateTag(CACHE_TAGS.TOURNAMENT_TEAMS(tournamentId))
    updateTag(CACHE_TAGS.TOURNAMENT_DETAIL(tournamentId))
    updateTag(CACHE_TAGS.TOURNAMENT_PUBLIC_SLUG(tournament.slug))

    return { success: true }
  } catch (err: unknown) {
    console.error('Error in recordPaymentAction:', err)
    return {
      success: false,
      error: formatErrorMessage(err) || 'Terjadi kesalahan sistem saat menyimpan pembayaran.',
    }
  }
}

/**
 * Memverifikasi bukti pembayaran (Approve = PAID / Reject = REJECTED)
 */
export async function verifyPaymentAction(
  tournamentId: string,
  paymentId: string,
  status: 'PAID' | 'REJECTED',
  rejectionReason?: string | null
): Promise<ActionResponse> {
  try {
    const supabase = await createClient()
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser()

    if (!authUser) {
      return { success: false, error: 'Sesi login telah berakhir. Silakan login kembali.' }
    }

    const dbUser = await getOrCreateDbUser(authUser)
    if (!dbUser) {
      return { success: false, error: 'Akun admin tidak ditemukan pada database sistem.' }
    }

    const tournament = await getTournamentById(tournamentId)
    if (!tournament) {
      return { success: false, error: 'Turnamen tidak ditemukan atau sudah dihapus.' }
    }

    const isSuperAdmin = dbUser.role === 'SUPER_ADMIN'
    const isOwner = tournament.createdById === dbUser.id
    if (!isSuperAdmin && !isOwner) {
      return { success: false, error: 'Akses ditolak: Anda tidak memiliki izin untuk memverifikasi pembayaran ini.' }
    }

    const parsed = verifyPaymentSchema.safeParse({ paymentId, status, rejectionReason })
    if (!parsed.success) {
      const flattened = parsed.error.flatten()
      const firstMsg =
        Object.values(flattened.fieldErrors).flat()[0] ||
        flattened.formErrors[0] ||
        'Validasi verifikasi tidak valid.'

      return {
        success: false,
        error: firstMsg,
        fieldErrors: flattened.fieldErrors as Record<string, string[]>,
      }
    }

    await verifyPayment(paymentId, status, dbUser.id, rejectionReason)

    revalidatePath('/admin/payments')
    revalidatePath(`/admin/tournaments/${tournamentId}`)
    revalidatePath(`/admin/tournaments/${tournamentId}/teams`)
    revalidatePath(`/turnamen/${tournament.slug}`)

    updateTag(CACHE_TAGS.PAYMENTS(tournamentId))
    updateTag(CACHE_TAGS.TOURNAMENT_TEAMS(tournamentId))
    updateTag(CACHE_TAGS.TOURNAMENT_DETAIL(tournamentId))
    updateTag(CACHE_TAGS.TOURNAMENT_PUBLIC_SLUG(tournament.slug))

    return { success: true }
  } catch (err: unknown) {
    console.error('Error in verifyPaymentAction:', err)
    return {
      success: false,
      error: formatErrorMessage(err) || 'Terjadi kegagalan server saat memproses verifikasi.',
    }
  }
}

/**
 * Aksi cepat ubah status pembayaran tim
 */
export async function quickUpdateTeamPaymentStatusAction(
  tournamentId: string,
  tournamentTeamId: string,
  status: PaymentStatus,
  notes?: string | null
): Promise<ActionResponse> {
  try {
    const supabase = await createClient()
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser()

    if (!authUser) {
      return { success: false, error: 'Sesi login telah berakhir. Silakan login kembali.' }
    }

    const dbUser = await getOrCreateDbUser(authUser)
    if (!dbUser) {
      return { success: false, error: 'Pengguna tidak ditemukan di database.' }
    }

    const tournament = await getTournamentById(tournamentId)
    if (!tournament) {
      return { success: false, error: 'Turnamen tidak ditemukan.' }
    }

    const isSuperAdmin = dbUser.role === 'SUPER_ADMIN'
    const isOwner = tournament.createdById === dbUser.id
    if (!isSuperAdmin && !isOwner) {
      return { success: false, error: 'Anda tidak memiliki hak akses untuk mengubah status pembayaran.' }
    }

    await quickUpdateTeamPaymentStatus(tournamentTeamId, status, dbUser.id, notes)

    revalidatePath('/admin/payments')
    revalidatePath(`/admin/tournaments/${tournamentId}`)
    revalidatePath(`/admin/tournaments/${tournamentId}/teams`)
    revalidatePath(`/turnamen/${tournament.slug}`)

    updateTag(CACHE_TAGS.PAYMENTS(tournamentId))
    updateTag(CACHE_TAGS.TOURNAMENT_TEAMS(tournamentId))
    updateTag(CACHE_TAGS.TOURNAMENT_DETAIL(tournamentId))
    updateTag(CACHE_TAGS.TOURNAMENT_PUBLIC_SLUG(tournament.slug))

    return { success: true }
  } catch (err: unknown) {
    console.error('Error in quickUpdateTeamPaymentStatusAction:', err)
    return { success: false, error: formatErrorMessage(err) }
  }
}
