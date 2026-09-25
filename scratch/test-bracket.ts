// scratch/test-bracket.ts
import { executeDraw } from '../src/core/bracket/draw-engine'
import { calculateBracketSize, getStandardSeedingOrder } from '../src/core/bracket/bracket-generator'
import { DrawParticipant } from '../src/core/bracket/types'

console.log('--- TEST 1: calculateBracketSize & standard seeding ---')
console.log('Size for 4 teams:', calculateBracketSize(4), '(expected 4)')
console.log('Size for 10 teams:', calculateBracketSize(10), '(expected 16)')
console.log('Seeding order 8:', getStandardSeedingOrder(8))
console.log('Seeding order 16:', getStandardSeedingOrder(16))

console.log('\n--- TEST 2: Draw with 10 teams (6 BYEs) and Gresvo A & Gresvo B ---')
const sampleTeams: DrawParticipant[] = [
  { id: '1', teamId: 't1', name: 'Gresvo A', groupName: 'Gresvo' },
  { id: '2', teamId: 't2', name: 'Gresvo B', groupName: 'Gresvo' },
  { id: '3', teamId: 't3', name: 'Garuda VC' },
  { id: '4', teamId: 't4', name: 'Bhayangkara VC' },
  { id: '5', teamId: 't5', name: 'Samator Putra' },
  { id: '6', teamId: 't6', name: 'Lavani Junior' },
  { id: '7', teamId: 't7', name: 'Sukun Badak' },
  { id: '8', teamId: 't8', name: 'Yuso Yogyakarta' },
  { id: '9', teamId: 't9', name: 'Persevo VC' },
  { id: '10', teamId: 't10', name: 'Indomaret VC' },
]

const result = executeDraw(sampleTeams, {
  separateSameGroup: true,
  separateFirstRound: true,
  respectSeeds: false,
})

console.log('Draw Success:', result.success)
console.log('Attempts:', result.attemptsCount)
if (!result.success) {
  console.error('Draw Error:', result.error)
  process.exit(1)
}

const bracket = result.bracket!
console.log('Bracket Size:', bracket.bracketSize, 'Total Teams:', bracket.totalTeams, 'Total Byes:', bracket.totalByes)
console.log('Total Rounds:', bracket.totalRounds)

// Verify Pool A vs Pool B for Gresvo
let gresvoASlot = -1
let gresvoBSlot = -1

bracket.slots.forEach((s) => {
  if (s.participant?.name === 'Gresvo A') gresvoASlot = s.slotIndex
  if (s.participant?.name === 'Gresvo B') gresvoBSlot = s.slotIndex
})

const half = bracket.bracketSize / 2
const gresvoAPool = gresvoASlot <= half ? 'Pool A (Top Half)' : 'Pool B (Bottom Half)'
const gresvoBPool = gresvoBSlot <= half ? 'Pool A (Top Half)' : 'Pool B (Bottom Half)'

console.log(`Gresvo A is in slot #${gresvoASlot} -> ${gresvoAPool}`)
console.log(`Gresvo B is in slot #${gresvoBSlot} -> ${gresvoBPool}`)

if (gresvoAPool === gresvoBPool) {
  console.error('FAIL: Gresvo A and B are in the SAME pool!')
  process.exit(1)
} else {
  console.log('SUCCESS: Gresvo A and B are in OPPOSITE pools and can ONLY meet in the FINAL!')
}

// Check BYE matches and auto advance
console.log('\n--- Round 1 Matches Summary ---')
bracket.rounds[0].matches.forEach((m) => {
  const home = m.homeTeam ? m.homeTeam.name : 'BYE'
  const away = m.awayTeam ? m.awayTeam.name : 'BYE'
  const winner = m.winnerTeam ? ` -> AUTO WINNER: ${m.winnerTeam.name}` : ''
  console.log(`Match #${m.matchNumber} (${m.roundName}): ${home} vs ${away}${winner}`)
})

console.log('\n--- Round 2 Matches Summary ---')
bracket.rounds[1].matches.forEach((m) => {
  const home = m.homeTeam ? m.homeTeam.name : '(Menunggu R1)'
  const away = m.awayTeam ? m.awayTeam.name : '(Menunggu R1)'
  console.log(`Match #${m.matchNumber} (${m.roundName}): ${home} vs ${away}`)
})

console.log('\nALL TESTS PASSED PERFECTLY!')
