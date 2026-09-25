// src/constants/finance.ts
import { ExpenseCategory, IncomeCategory } from '@prisma/client'

export const EXPENSE_CATEGORY_LABEL: Record<ExpenseCategory, string> = {
  VENUE_EQUIPMENT: 'Sewa Lapangan & Alat',
  REFEREE_OFFICIAL: 'Honor Wasit & Perangkat Pertandingan',
  CONSUMPTION_LOGISTICS: 'Konsumsi & Logistik Panitia',
  PRIZE_TROPHY: 'Hadiah Uang Tunai & Trofi',
  PRINTING_BANNER: 'Spanduk, Banner & Percetakan',
  MEDICAL_FIRST_AID: 'Medis & P3K',
  OTHER: 'Pengeluaran Lain-lain',
}

export const EXPENSE_CATEGORY_COLOR: Record<ExpenseCategory, { bg: string; text: string; border: string }> = {
  VENUE_EQUIPMENT: { bg: '#FFD6CC', text: '#802200', border: '#000000' },
  REFEREE_OFFICIAL: { bg: '#FFE27A', text: '#6B4F00', border: '#000000' },
  CONSUMPTION_LOGISTICS: { bg: '#C8E6FF', text: '#004085', border: '#000000' },
  PRIZE_TROPHY: { bg: '#D4F5C4', text: '#155724', border: '#000000' },
  PRINTING_BANNER: { bg: '#E8D5FF', text: '#4B0082', border: '#000000' },
  MEDICAL_FIRST_AID: { bg: '#FFD6E0', text: '#721C24', border: '#000000' },
  OTHER: { bg: '#F1F5F9', text: '#334155', border: '#000000' },
}

export const INCOME_CATEGORY_LABEL: Record<IncomeCategory, string> = {
  SPONSORSHIP: 'Sponsor & Kemitraan',
  DONATION: 'Donasi & Sumbangan',
  GOVERNMENT_GRANT: 'Hibah / Dana Pemerintah',
  TICKET_SALES: 'Tiket Penonton / Parkir',
  MERCHANDISE_BOOTH: 'Sewa Tenda / Stan UMKM / Merchandise',
  OTHER: 'Pemasukan Lain-lain',
}

export const INCOME_CATEGORY_COLOR: Record<IncomeCategory, { bg: string; text: string; border: string }> = {
  SPONSORSHIP: { bg: '#D4F5C4', text: '#155724', border: '#000000' },
  DONATION: { bg: '#FFE27A', text: '#6B4F00', border: '#000000' },
  GOVERNMENT_GRANT: { bg: '#C8E6FF', text: '#004085', border: '#000000' },
  TICKET_SALES: { bg: '#FFD6CC', text: '#802200', border: '#000000' },
  MERCHANDISE_BOOTH: { bg: '#E8D5FF', text: '#4B0082', border: '#000000' },
  OTHER: { bg: '#F1F5F9', text: '#334155', border: '#000000' },
}
