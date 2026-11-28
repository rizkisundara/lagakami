import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { BracketMatchDisplay, BracketRoundDisplay } from '@/components/bracket/BracketView'
import { bracketSchedule, createBracketModel, filterBracket, getBracketRoute } from './rally-bracket'

function match(number: number, round: number, fields: Partial<BracketMatchDisplay> = {}): BracketMatchDisplay {
  return {
    id: 'm' + number, matchNumber: number, round, roundName: 'Babak ' + round, position: number,
    homeTeamName: 'Tim ' + number, awayTeamName: null, isBye: false, status: 'SCHEDULED', ...fields,
  }
}

const rounds: BracketRoundDisplay[] = [
  { roundNumber: 1, roundName: 'Perempat final', matches: [
    match(1, 1, { isBye: true, isWinnerHome: true, nextMatchId: 'm5' }),
    match(2, 1, { nextMatchId: 'm5', awayTeamName: 'Tim kedua' }),
    match(3, 1, { nextMatchId: 'm6' }),
    match(4, 1, { nextMatchId: 'm6' }),
  ] },
  { roundNumber: 2, roundName: 'Semifinal', matches: [
    match(5, 2, { nextMatchId: 'm7', loserNextMatchId: 'm8' }),
    match(6, 2, { nextMatchId: 'm7', loserNextMatchId: 'm8' }),
  ] },
  { roundNumber: 3, roundName: 'Final', matches: [
    match(7, 3, { status: 'IN_PROGRESS', homeSetsWon: 0, awaySetsWon: 1, scheduledTime: '15:30', courtNumber: 2 }),
    match(8, 3, { roundName: 'Perebutan tempat ketiga' }),
  ] },
]

test('shared bracket model distinguishes BYE, undrawn slots, and actual zero scores', () => {
  const model = createBracketModel(rounds)
  assert.equal(model.rounds[0].cards[0].away, 'BYE')
  assert.equal(model.rounds[0].cards[0].homeScore, null)
  assert.equal(model.rounds[0].cards[2].away, '')
  const final = model.rounds[2].cards[0]
  assert.equal(final.homeScore, 0)
  assert.equal(final.awayScore, null)
  assert.equal(bracketSchedule(final), '15:30 WIB · Lapangan 2')
  assert.equal(model.edges.filter(edge => edge.advanced).length, 1)
})

test('a pool view keeps actual downstream links and leaves the export model complete', () => {
  const model = createBracketModel(rounds)
  const filtered = filterBracket(model, 'a')
  assert.deepEqual(filtered.rounds.flatMap(round => round.cards.map(card => card.number)), [1, 2, 5, 7, 8])
  assert.deepEqual([...getBracketRoute(filtered.edges, 'm5')].map(edge => edge.from + '-' + edge.to), ['m1-m5', 'm2-m5', 'm5-m7'])
  assert.equal(model.rounds.flatMap(round => round.cards).length, 8)
  assert.equal(model.edges.filter(edge => edge.kind === 'consolation').length, 2)
})
