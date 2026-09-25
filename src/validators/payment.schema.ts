// src/validators/payment.schema.ts
import { z } from 'zod'

export const recordPaymentSchema = z
  .object({
    tournamentTeamId: z.string().uuid('ID tim turnamen tidak valid'),
    amount: z.coerce
      .number()
      .min(0, 'Nominal pembayaran tidak boleh bernilai negatif')
      .max(1_000_000_000, 'Nominal pembayaran melebihi batas wajar (maks. Rp 1.000.000.000)'),
    paymentMethod: z.enum(['TRANSFER', 'CASH', 'EWALLET', 'OTHER'], {
      message: 'Metode pembayaran harus dipilih (Transfer Bank, Tunai, E-Wallet, atau Lainnya)',
    }),
    paidAt: z
      .string()
      .optional()
      .nullable()
      .refine(
        (val) => {
          if (!val) return true
          const date = new Date(val)
          if (isNaN(date.getTime())) return false
          // Cegah tanggal pembayaran di masa depan (toleransi 1 hari untuk timezone)
          const tomorrow = new Date()
          tomorrow.setDate(tomorrow.getDate() + 1)
          tomorrow.setHours(23, 59, 59, 999)
          return date <= tomorrow
        },
        'Tanggal pembayaran tidak boleh di masa depan'
      ),
    referenceNumber: z
      .string()
      .max(100, 'Nomor referensi / resi maksimal 100 karakter')
      .optional()
      .nullable(),
    proofFileUrl: z.string().optional().nullable(),
    notes: z
      .string()
      .max(500, 'Catatan admin maksimal 500 karakter')
      .optional()
      .nullable(),
    status: z.enum(['UNPAID', 'PENDING_VERIFICATION', 'PAID', 'WAIVED', 'REJECTED'], {
      message: 'Status pembayaran harus dipilih',
    }),
  })
  .superRefine((data, ctx) => {
    // 1. Jika status Lunas (PAID), nominal tidak boleh Rp 0
    if (data.status === 'PAID' && data.amount <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['amount'],
        message: 'Nominal untuk status Lunas harus lebih dari Rp 0. Jika tim digratiskan, silakan pilih status "Dibebaskan".',
      })
    }

    // 2. Jika status Ditolak (REJECTED), catatan wajib diisi
    if (data.status === 'REJECTED' && (!data.notes || data.notes.trim().length < 3)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['notes'],
        message: 'Harap cantumkan alasan penolakan pada kolom Catatan Admin (minimal 3 karakter) agar informatif.',
      })
    }
  })

export type RecordPaymentInput = z.infer<typeof recordPaymentSchema>

export const verifyPaymentSchema = z
  .object({
    paymentId: z.string().uuid('ID transaksi pembayaran tidak valid'),
    status: z.enum(['PAID', 'REJECTED'], {
      message: 'Status verifikasi harus Lunas (PAID) atau Ditolak (REJECTED)',
    }),
    rejectionReason: z
      .string()
      .max(500, 'Alasan penolakan maksimal 500 karakter')
      .optional()
      .nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.status === 'REJECTED' && (!data.rejectionReason || data.rejectionReason.trim().length < 3)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['rejectionReason'],
        message: 'Alasan penolakan wajib diisi (minimal 3 karakter) agar tim memahami penyebab penolakan bukti transfer.',
      })
    }
  })

export type VerifyPaymentInput = z.infer<typeof verifyPaymentSchema>
