import type { BracketMatchDisplay, BracketRoundDisplay } from '@/components/bracket/BracketView'
import { toCalendarDate } from '@/lib/calendar-date'
import { formatDate } from './utils'

export type BracketPool = 'all' | 'a' | 'b'

export const bracketColors = {
  ink: '#0B0F14',
  lime: '#A6FF00',
  ivory: '#F5F6F7',
  paper: '#FFFFFF',
  line: '#D6DFE5',
  muted: '#53616E',
  winner: '#386B09',
  winnerPaper: '#F1F7E9',
  digital: '#111B25',
  digitalLine: '#344454',
  digitalMuted: '#B8C6D2',
} as const

export const bracketStatus = {
  BYE: 'Lolos BYE',
  SCHEDULED: 'Terjadwal',
  IN_PROGRESS: 'Live',
  COMPLETED: 'Selesai',
  POSTPONED: 'Ditunda',
  CANCELLED: 'Dibatalkan',
  UNKNOWN: 'Status belum tersedia',
} as const

export interface BracketCard {
  id: string
  number: number
  label: string
  status: keyof typeof bracketStatus
  home: string
  away: string
  homeScore: number | null
  awayScore: number | null
  winner: 'home' | 'away' | null
  date: string
  time: string
  court: number | null
}

export interface BracketEdge {
  from: string
  to: string
  kind: 'winner' | 'consolation'
  advanced: boolean
}

export interface BracketModel {
  rounds: { id: number; label: string; cards: BracketCard[] }[]
  edges: BracketEdge[]
  hasPools: boolean
}

function toCard(match: BracketMatchDisplay): BracketCard {
  const status = match.isBye ? 'BYE'
    : match.status && Object.hasOwn(bracketStatus, match.status) ? match.status as keyof typeof bracketStatus
    : 'UNKNOWN'
  const hasScore = !match.isBye && (status === 'IN_PROGRESS' || status === 'COMPLETED' ||
    (match.homeSetsWon ?? 0) > 0 || (match.awaySetsWon ?? 0) > 0)
  const emptySlot = match.isBye ? 'BYE' : ''

  return {
    id: match.id ?? 'laga-' + match.matchNumber,
    number: match.matchNumber,
    label: match.roundName,
    status,
    home: match.homeTeamName || emptySlot,
    away: match.awayTeamName || emptySlot,
    homeScore: hasScore && match.homeTeamName ? match.homeSetsWon ?? null : null,
    awayScore: hasScore && match.awayTeamName ? match.awaySetsWon ?? null : null,
    winner: match.isWinnerHome ? 'home' : match.isWinnerAway ? 'away' : null,
    date: toCalendarDate(match.scheduledDate),
    time: match.scheduledTime ?? '',
    court: match.courtNumber ?? null,
  }
}

export function createBracketModel(rounds: BracketRoundDisplay[]): BracketModel {
  const columns = rounds.map(round => ({
    id: round.roundNumber,
    label: round.roundName,
    cards: round.matches.slice().sort((a, b) => a.position - b.position || a.matchNumber - b.matchNumber).map(toCard),
  }))
  const byId = new Map(columns.flatMap(column => column.cards.map(card => [card.id, card])))
  const edges: BracketEdge[] = []
  for (const { matches } of rounds) {
    for (const match of matches) {
      const from = match.id ?? 'laga-' + match.matchNumber
      const card = byId.get(from)
      const advanced = Boolean(card?.winner && (card.status === 'BYE' || card.status === 'COMPLETED'))
      if (match.nextMatchId && byId.has(match.nextMatchId) && match.nextMatchId !== from) {
        edges.push({ from, to: match.nextMatchId, kind: 'winner', advanced })
      }
      if (match.loserNextMatchId && byId.has(match.loserNextMatchId) && match.loserNextMatchId !== from) {
        edges.push({ from, to: match.loserNextMatchId, kind: 'consolation', advanced: false })
      }
    }
  }
  return { rounds: columns, edges, hasPools: (columns[0]?.cards.length ?? 0) >= 4 }
}

export function filterBracket(model: BracketModel, pool: BracketPool): BracketModel {
  if (pool === 'all' || !model.hasPools) return model
  const firstRound = model.rounds[0].cards
  const middle = Math.ceil(firstRound.length / 2)
  const seeds = pool === 'a' ? firstRound.slice(0, middle) : firstRound.slice(middle)
  const ids = new Set(seeds.map(card => card.id))
  // Some older brackets have no persisted edges. Use their existing position-based pool view.
  if (model.edges.length === 0) {
    return { ...model, rounds: model.rounds.map(round => {
      const split = Math.ceil(round.cards.length / 2)
      return { ...round, cards: round.cards.length < 2 ? round.cards : pool === 'a' ? round.cards.slice(0, split) : round.cards.slice(split) }
    }) }
  }
  const outgoing = new Map<string, BracketEdge[]>()
  for (const edge of model.edges) outgoing.set(edge.from, [...(outgoing.get(edge.from) ?? []), edge])
  for (const id of ids) for (const edge of outgoing.get(id) ?? []) ids.add(edge.to)
  return {
    ...model,
    rounds: model.rounds.map(round => ({ ...round, cards: round.cards.filter(card => ids.has(card.id)) })).filter(round => round.cards.length),
    edges: model.edges.filter(edge => ids.has(edge.from) && ids.has(edge.to)),
  }
}

export function getBracketRoute(edges: BracketEdge[], selected: string | undefined) {
  const incoming = edges.filter(edge => edge.to === selected)
  const route = new Set(incoming)
  const visited = new Set<string>()
  let cursor = selected
  while (cursor && !visited.has(cursor)) {
    visited.add(cursor)
    const next = edges.find(edge => edge.from === cursor && edge.kind === 'winner')
    if (!next) break
    route.add(next)
    cursor = next.to
  }
  return route
}

export function bracketSchedule(card: BracketCard) {
  return [
    card.date && formatDate(card.date, { month: 'short', timeZone: 'UTC' }),
    card.time && card.time + ' WIB',
    card.court != null && 'Lapangan ' + card.court,
  ].filter(Boolean).join(' · ')
}
