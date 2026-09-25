// src/constants/cache-tags.ts
/**
 * Konstanta Tag Cache untuk Next.js In-Memory Data Caching (unstable_cache)
 * Digunakan untuk pembersihan cache otomatis (revalidateTag) saat ada aksi mutasi data.
 */
export const CACHE_TAGS = {
  // Turnamen
  TOURNAMENTS: 'tournaments',
  TOURNAMENT_DETAIL: (id: string) => `tournament-${id}`,
  TOURNAMENT_PUBLIC_SLUG: (slug: string) => `tournament-slug-${slug}`,

  // Tim & Peserta Turnamen
  TEAMS: 'teams',
  CLUBS: 'clubs',
  TOURNAMENT_TEAMS: (tournamentId: string) => `tournament-teams-${tournamentId}`,

  // Bagan & Pertandingan
  BRACKET: (tournamentId: string) => `bracket-${tournamentId}`,

  // Pembayaran & Keuangan
  PAYMENTS: (tournamentId: string) => `payments-${tournamentId}`,
  FINANCE: (tournamentId: string) => `finance-${tournamentId}`,
} as const
