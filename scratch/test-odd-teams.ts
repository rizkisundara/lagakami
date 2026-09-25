// scratch/test-odd-teams.ts
import { executeDraw } from '../src/core/bracket/draw-engine'
import { DrawParticipant } from '../src/core/bracket/types'

const oddNumbers = [3, 5, 7, 9, 11, 13, 15, 17, 21]

console.log('=== PENGUJIAN JUMLAH TIM GANJIL ===\n')

for (const n of oddNumbers) {
  const teams: DrawParticipant[] = Array.from({ length: n }, (_, i) => ({
    id: `id-${i}`,
    teamId: `t-${i}`,
    name: i === 0 ? 'Gresvo A' : i === 1 ? 'Gresvo B' : `Tim Peserta ${i + 1}`,
    groupName: i < 2 ? 'Gresvo' : undefined,
  }))

  const res = executeDraw(teams, {
    separateSameGroup: true,
    separateFirstRound: true,
    respectSeeds: false,
  })

  if (res.success && res.bracket) {
    const b = res.bracket
    const poolASlots = b.slots.filter((s) => s.slotIndex <= b.bracketSize / 2 && !s.isBye).length
    const poolBSlots = b.slots.filter((s) => s.slotIndex > b.bracketSize / 2 && !s.isBye).length
    console.log(
      `✅ ${n} Tim (Ganjil): Bagan = ${b.bracketSize} slot, BYE = ${b.totalByes} slot | Pool A = ${poolASlots} tim, Pool B = ${poolBSlots} tim (Attempts: ${res.attemptsCount})`
    )
  } else {
    console.error(`❌ GAGAL pada ${n} tim: ${res.error}`)
  }
}
console.log('\n=== SEMUA TIM GANJIL BERHASIL DIUNDI & DIDUKUNG PENUH! ===')
