// src/constants/tournament.ts

export const TOURNAMENT_STATUS_LABEL: Record<string, string> = {
  DRAFT: 'Draft',
  ACTIVE: 'Aktif',
  COMPLETED: 'Selesai',
  ARCHIVED: 'Diarsipkan',
}

export const TOURNAMENT_STATUS_COLOR: Record<string, string> = {
  DRAFT:     '#F5F5F5',
  ACTIVE:    '#D4F5C4',
  COMPLETED: '#C8E6FF',
  ARCHIVED:  '#FFD6E0',
}

export const TOURNAMENT_CATEGORY_LABEL: Record<string, string> = {
  PUTRA:    'Putra',
  PUTRI:    'Putri',
  CAMPURAN: 'Campuran',
}

export const BRACKET_STATUS_LABEL: Record<string, string> = {
  DRAFT:     'Draft',
  GENERATED: 'Dibuat',
  LOCKED:    'Dikunci',
  PUBLISHED: 'Dipublikasi',
}

export const MATCH_STATUS_LABEL: Record<string, string> = {
  SCHEDULED:   'Terjadwal',
  IN_PROGRESS: 'Berlangsung',
  COMPLETED:   'Selesai',
  POSTPONED:   'Ditunda',
  CANCELLED:   'Dibatalkan',
}

export const MATCH_STATUS_COLOR: Record<string, string> = {
  SCHEDULED:   '#F5F5F5',
  IN_PROGRESS: '#B8F5E6',
  COMPLETED:   '#D4F5C4',
  POSTPONED:   '#FFD6CC',
  CANCELLED:   '#FFD6E0',
}
