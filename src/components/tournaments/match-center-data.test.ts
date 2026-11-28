import assert from 'node:assert/strict'
import { test } from 'node:test'
import { filterMatches, getCurrentSet, getMatchHighlights, type PublicMatch } from './match-center-data'

const match: PublicMatch = {
  id: 'match', number: 1, round: 'Final', home: 'Garuda', away: 'Bintang', winner: null,
  homeSets: 2, awaySets: 2, status: 'IN_PROGRESS', date: '2026-11-29', time: '19:00', court: 1,
  updatedAt: '2026-11-29T12:00:00.000Z', scores: [],
}

test('a best-of-five live match separates fifth-set points from sets won', () => {
  const scores = [1, 2, 3, 4, 5].map(setNumber => ({
    setNumber, homeScore: setNumber === 5 ? 13 : 25, awayScore: 12, isCompleted: setNumber < 5,
  }))
  assert.equal(getCurrentSet({ ...match, scores })?.homeScore, 13)
  assert.equal(getCurrentSet({ ...match, scores })?.setNumber, 5)
  assert.equal(getCurrentSet({ ...match, scores: scores.slice(0, 4) }), undefined)
  assert.equal(getCurrentSet({ ...match, scores, status: 'COMPLETED' }), undefined)
})

test('highlights retain all live matches and order dated fixtures before unknown dates', () => {
  const others: PublicMatch[] = [
    { ...match, id: 'undated', status: 'SCHEDULED', date: '', time: null },
    { ...match, id: 'early', status: 'SCHEDULED', time: '18:00' },
    { ...match, id: 'late', status: 'SCHEDULED', time: '19:00' },
    { ...match, id: 'live-2' },
    { ...match, id: 'cancelled', status: 'CANCELLED' },
    { ...match, id: 'old', status: 'COMPLETED', updatedAt: '2026-11-28T12:00:00.000Z' },
    { ...match, id: 'recent', status: 'COMPLETED' },
  ]
  const matches = [match, ...others]
  const highlights = getMatchHighlights(matches)
  assert.deepEqual(highlights.live.map(item => item.id), ['match', 'live-2'])
  assert.deepEqual(highlights.upcoming.map(item => item.id), ['early', 'late', 'undated'])
  assert.deepEqual(highlights.results.map(item => item.id), ['recent', 'old'])
  assert.deepEqual(filterMatches(matches, 'CANCELLED', '2026-11-29').map(item => item.id), ['cancelled'])
})
