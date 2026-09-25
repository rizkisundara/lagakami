// src/constants/bracket.ts

export const CONSTRAINT_TYPE_LABEL: Record<string, string> = {
  SEPARATE_BRACKET_HALF:  'Pisah Sisi Bagan',
  SEPARATE_GROUP:         'Pisah Grup',
  SEPARATE_FIRST_ROUND:   'Pisah Babak Pertama',
  SPECIFIC_MATCHUP_BAN:   'Larangan Pertemuan Khusus',
  MINIMUM_ROUND_DISTANCE: 'Jarak Babak Minimum',
  SEEDING_POSITION:       'Posisi Unggulan',
}

export const CONSTRAINT_PRIORITY_LABEL: Record<string, string> = {
  HARD: 'Wajib (HARD)',
  SOFT: 'Disarankan (SOFT)',
}

export const DRAW_MODE_LABEL: Record<string, string> = {
  FREE_RANDOM:         'Acak Bebas',
  RANDOM_CONSTRAINED:  'Acak dengan Aturan',
  MANUAL:              'Manual',
}

/** Bracket sizes yang didukung sistem */
export const SUPPORTED_BRACKET_SIZES = [4, 8, 16, 32] as const

/** Maksimum tim yang didukung MVP */
export const MAX_TEAMS_MVP = 32

/** Maksimum percobaan pengundian sebelum menyerah */
export const DEFAULT_MAX_DRAW_ATTEMPTS = 1000
