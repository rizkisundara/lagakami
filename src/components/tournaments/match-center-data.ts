import type { MatchStatus } from '@prisma/client'

export const matchStatusLabels: Record<MatchStatus, string> = {
  SCHEDULED: 'Terjadwal',
  IN_PROGRESS: 'Live',
  COMPLETED: 'Selesai',
  POSTPONED: 'Ditunda',
  CANCELLED: 'Dibatalkan',
}

export interface PublicMatch {
  id: string
  number: number
  round: string
  home: string | null
  away: string | null
  winner: 'home' | 'away' | null
  homeSets: number
  awaySets: number
  scores: { setNumber: number; homeScore: number; awayScore: number; isCompleted: boolean }[]
  status: MatchStatus
  date: string
  time: string | null
  court: number | null
  updatedAt: string
}

export interface PublicTeam {
  id: string
  name: string
  region: string | null
  logoUrl: string | null
}

export function getCurrentSet(match: PublicMatch) {
  return match.status === 'IN_PROGRESS' ? match.scores.slice().reverse().find(score => !score.isCompleted) : undefined
}

export function filterMatches(matches: PublicMatch[], status: string, date: string) {
  return matches.filter(match => (!status || match.status === status) && (!date || match.date === date))
}

export function getMatchHighlights(matches: PublicMatch[]) {
  return {
    live: filterMatches(matches, 'IN_PROGRESS', ''),
    upcoming: filterMatches(matches, 'SCHEDULED', '').sort((a, b) =>
      Number(!a.date) - Number(!b.date) || a.date.localeCompare(b.date) ||
      Number(!a.time) - Number(!b.time) || (a.time ?? '').localeCompare(b.time ?? '') || a.number - b.number),
    results: filterMatches(matches, 'COMPLETED', '').sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
  }
}
