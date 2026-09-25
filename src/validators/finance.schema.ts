// src/validators/finance.schema.ts
import { z } from 'zod'

export const EXPENSE_CATEGORIES = [
  'VENUE_EQUIPMENT',
  'REFEREE_OFFICIAL',
  'CONSUMPTION_LOGISTICS',
  'PRIZE_TROPHY',
  'PRINTING_BANNER',
  'MEDICAL_FIRST_AID',
  'OTHER',
] as const

export const INCOME_CATEGORIES = [
  'SPONSORSHIP',
  'DONATION',
  'GOVERNMENT_GRANT',
  'TICKET_SALES',
  'MERCHANDISE_BOOTH',
  'OTHER',
] as const

export const PAYMENT_METHODS = ['TRANSFER', 'CASH', 'EWALLET', 'OTHER'] as const

// ==========================================
// 1. Validator Pengeluaran (Expense)
// ==========================================
export const createExpenseSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Nama pengeluaran minimal 3 karakter.')
    .max(150, 'Nama pengeluaran maksimal 150 karakter.'),
  category: z.enum(EXPENSE_CATEGORIES, {
    message: 'Pilih kategori pengeluaran yang valid.',
  }),
  amount: z.coerce
    .number()
    .positive('Nominal pengeluaran harus lebih besar dari Rp 0.')
    .max(1_000_000_000, 'Nominal pengeluaran maksimal Rp 1.000.000.000.'),
  expenseDate: z
    .string()
    .min(1, 'Tanggal pengeluaran wajib dipilih.'),
  paymentMethod: z.enum(PAYMENT_METHODS, {
    message: 'Pilih metode pembayaran yang valid.',
  }),
  recipient: z
    .string()
    .trim()
    .max(100, 'Nama penerima maksimal 100 karakter.')
    .optional()
    .nullable(),
  receiptFileUrl: z
    .string()
    .url('Format URL nota tidak valid.')
    .optional()
    .nullable()
    .or(z.literal('')),
  notes: z
    .string()
    .trim()
    .max(500, 'Catatan pengeluaran maksimal 500 karakter.')
    .optional()
    .nullable(),
})

export const updateExpenseSchema = createExpenseSchema.extend({
  id: z.string().uuid('ID pengeluaran tidak valid.'),
})

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>
export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>

// ==========================================
// 2. Validator Pemasukan Tambahan (Other Income)
// ==========================================
export const createIncomeSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Sumber pemasukan minimal 3 karakter.')
    .max(150, 'Sumber pemasukan maksimal 150 karakter.'),
  category: z.enum(INCOME_CATEGORIES, {
    message: 'Pilih kategori pemasukan yang valid.',
  }),
  amount: z.coerce
    .number()
    .positive('Nominal pemasukan harus lebih besar dari Rp 0.')
    .max(1_000_000_000, 'Nominal pemasukan maksimal Rp 1.000.000.000.'),
  incomeDate: z
    .string()
    .min(1, 'Tanggal penerimaan wajib dipilih.'),
  paymentMethod: z.enum(PAYMENT_METHODS, {
    message: 'Pilih metode pembayaran yang valid.',
  }),
  sourceName: z
    .string()
    .trim()
    .max(100, 'Nama instansi/sponsor maksimal 100 karakter.')
    .optional()
    .nullable(),
  proofFileUrl: z
    .string()
    .url('Format URL bukti tidak valid.')
    .optional()
    .nullable()
    .or(z.literal('')),
  notes: z
    .string()
    .trim()
    .max(500, 'Catatan pemasukan maksimal 500 karakter.')
    .optional()
    .nullable(),
})

export const updateIncomeSchema = createIncomeSchema.extend({
  id: z.string().uuid('ID pemasukan tidak valid.'),
})

export type CreateIncomeInput = z.infer<typeof createIncomeSchema>
export type UpdateIncomeInput = z.infer<typeof updateIncomeSchema>
