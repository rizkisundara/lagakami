// src/constants/payment.ts

export const PAYMENT_STATUS_LABEL: Record<string, string> = {
  UNPAID:               'Belum Bayar',
  PENDING_VERIFICATION: 'Menunggu Verifikasi',
  PAID:                 'Lunas',
  WAIVED:               'Dibebaskan',
  REJECTED:             'Ditolak',
}

export const PAYMENT_STATUS_COLOR: Record<string, string> = {
  UNPAID:               '#FFD6E0',
  PENDING_VERIFICATION: '#FFD6CC',
  PAID:                 '#D4F5C4',
  WAIVED:               '#C8E6FF',
  REJECTED:             '#FFD6E0',
}

export const PAYMENT_METHOD_LABEL: Record<string, string> = {
  TRANSFER: 'Transfer Bank',
  CASH:     'Tunai',
  EWALLET:  'E-Wallet',
  OTHER:    'Lainnya',
}
