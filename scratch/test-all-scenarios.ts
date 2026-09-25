// scratch/test-all-scenarios.ts
import { executeDraw } from '../src/core/bracket/draw-engine'
import { calculateBracketSize, getStandardSeedingOrder } from '../src/core/bracket/bracket-generator'
import { DrawParticipant } from '../src/core/bracket/types'

console.log('=====================================================')
console.log('🏁 MENJALANKAN UJI SKENARIO LENGKAP ENGINE BAGAN (FASE 3)')
console.log('=====================================================\n')

// -----------------------------------------------------------------------------
// Skenario 1: 4 Tim (Pangkat dua sempurna, 0 BYE)
// -----------------------------------------------------------------------------
console.log('📌 Skenario 1: 4 Tim')
const teams4: DrawParticipant[] = [
  { id: '1', teamId: 't1', name: 'Garuda A', groupName: 'Garuda' },
  { id: '2', teamId: 't2', name: 'Garuda B', groupName: 'Garuda' },
  { id: '3', teamId: 't3', name: 'Samator' },
  { id: '4', teamId: 't4', name: 'Lavani' },
]
const res4 = executeDraw(teams4, {
  separateSameGroup: true,
  separateFirstRound: true,
  respectSeeds: false,
})
if (!res4.success || !res4.bracket) throw new Error('Skenario 1 Gagal')
console.log(`✅ Ukuran Bagan: ${res4.bracket.bracketSize}, Byes: ${res4.bracket.totalByes}, Rounds: ${res4.bracket.totalRounds}`)
const gASlot = res4.bracket.slots.find(s => s.participant?.name === 'Garuda A')?.slotIndex!
const gBSlot = res4.bracket.slots.find(s => s.participant?.name === 'Garuda B')?.slotIndex!
console.log(`   Garuda A di slot #${gASlot} (${gASlot <= 2 ? 'Pool A' : 'Pool B'}), Garuda B di slot #${gBSlot} (${gBSlot <= 2 ? 'Pool A' : 'Pool B'})`)
if ((gASlot <= 2) === (gBSlot <= 2)) throw new Error('Garuda A & B tidak terpisah di bagan 4 tim!')
console.log('   Garuda A dan B berhasil dipisah ke pool berlawanan!\n')

// -----------------------------------------------------------------------------
// Skenario 2: 8 Tim (Pangkat dua sempurna, 0 BYE)
// -----------------------------------------------------------------------------
console.log('📌 Skenario 2: 8 Tim')
const teams8: DrawParticipant[] = [
  { id: '1', teamId: 't1', name: 'Gresvo A', groupName: 'Gresvo' },
  { id: '2', teamId: 't2', name: 'Gresvo B', groupName: 'Gresvo' },
  { id: '3', teamId: 't3', name: 'Bhayangkara' },
  { id: '4', teamId: 't4', name: 'Samator' },
  { id: '5', teamId: 't5', name: 'Indomaret' },
  { id: '6', teamId: 't6', name: 'Yuso' },
  { id: '7', teamId: 't7', name: 'Sukun Badak' },
  { id: '8', teamId: 't8', name: 'Persevo' },
]
const res8 = executeDraw(teams8, {
  separateSameGroup: true,
  separateFirstRound: true,
  respectSeeds: false,
})
if (!res8.success || !res8.bracket) throw new Error('Skenario 2 Gagal')
console.log(`✅ Ukuran Bagan: ${res8.bracket.bracketSize}, Byes: ${res8.bracket.totalByes}, Rounds: ${res8.bracket.totalRounds}`)
const grASlot = res8.bracket.slots.find(s => s.participant?.name === 'Gresvo A')?.slotIndex!
const grBSlot = res8.bracket.slots.find(s => s.participant?.name === 'Gresvo B')?.slotIndex!
console.log(`   Gresvo A di slot #${grASlot} (${grASlot <= 4 ? 'Pool A' : 'Pool B'}), Gresvo B di slot #${grBSlot} (${grBSlot <= 4 ? 'Pool A' : 'Pool B'})`)
if ((grASlot <= 4) === (grBSlot <= 4)) throw new Error('Gresvo A & B tidak terpisah di bagan 8 tim!')
console.log('   Gresvo A dan B berhasil dipisah ke pool berlawanan!\n')

// -----------------------------------------------------------------------------
// Skenario 3: 10 Tim (6 BYE simetris, auto advance)
// -----------------------------------------------------------------------------
console.log('📌 Skenario 3: 10 Tim (Dinamis dengan 6 BYE)')
const teams10: DrawParticipant[] = [
  ...teams8,
  { id: '9', teamId: 't9', name: 'Tirta Bhagasasi' },
  { id: '10', teamId: 't10', name: 'Tectona Bandung' },
]
const res10 = executeDraw(teams10, {
  separateSameGroup: true,
  separateFirstRound: true,
  respectSeeds: false,
})
if (!res10.success || !res10.bracket) throw new Error('Skenario 3 Gagal')
console.log(`✅ Ukuran Bagan: ${res10.bracket.bracketSize}, Total Tim: ${res10.bracket.totalTeams}, Total Byes: ${res10.bracket.totalByes}`)
console.log(`   Jumlah Match Babak 1: ${res10.bracket.rounds[0].matches.length}`)
const byeMatches = res10.bracket.rounds[0].matches.filter(m => m.isBye)
console.log(`   Jumlah Match dengan BYE: ${byeMatches.length} (semua otomatis meloloskan pemenang ke Babak 2)`)
if (byeMatches.length !== 6) throw new Error(`Harusnya ada 6 BYE match, tapi didapat: ${byeMatches.length}`)
console.log('   BYE teralokasi dengan simetris dan akurat!\n')

// -----------------------------------------------------------------------------
// Skenario 4: 16 Tim dengan BANYAK Grup Sekandung
// -----------------------------------------------------------------------------
console.log('📌 Skenario 4: 16 Tim dengan 3 Pasang Tim Sekandung')
const teams16: DrawParticipant[] = [
  { id: '1', teamId: 't1', name: 'Gresvo A', groupName: 'Gresvo' },
  { id: '2', teamId: 't2', name: 'Gresvo B', groupName: 'Gresvo' },
  { id: '3', teamId: 't3', name: 'Bhayangkara 1', groupName: 'Bhayangkara' },
  { id: '4', teamId: 't4', name: 'Bhayangkara 2', groupName: 'Bhayangkara' },
  { id: '5', teamId: 't5', name: 'Samator Junior', groupName: 'Samator' },
  { id: '6', teamId: 't6', name: 'Samator Senior', groupName: 'Samator' },
  { id: '7', teamId: 't7', name: 'Lavani VC' },
  { id: '8', teamId: 't8', name: 'Indomaret' },
  { id: '9', teamId: 't9', name: 'Sukun Badak' },
  { id: '10', teamId: 't10', name: 'Yuso Yogyakarta' },
  { id: '11', teamId: 't11', name: 'Persevo' },
  { id: '12', teamId: 't12', name: 'Tectona' },
  { id: '13', teamId: 't13', name: 'Tirta Bhagasasi' },
  { id: '14', teamId: 't14', name: 'Pasundan' },
  { id: '15', teamId: 't15', name: 'Bank Jateng' },
  { id: '16', teamId: 't16', name: 'Jakarta Garuda' },
]
const res16 = executeDraw(teams16, {
  separateSameGroup: true,
  separateFirstRound: true,
  respectSeeds: false,
})
if (!res16.success || !res16.bracket) throw new Error('Skenario 4 Gagal')
console.log(`✅ Ukuran Bagan: ${res16.bracket.bracketSize}, Byes: ${res16.bracket.totalByes}`)
const checkSeparation = (nameA: string, nameB: string) => {
  const sA = res16.bracket!.slots.find(s => s.participant?.name === nameA)?.slotIndex!
  const sB = res16.bracket!.slots.find(s => s.participant?.name === nameB)?.slotIndex!
  const half16 = 8
  const poolA = sA <= half16 ? 'Pool A' : 'Pool B'
  const poolB = sB <= half16 ? 'Pool A' : 'Pool B'
  console.log(`   ${nameA} (${poolA}) vs ${nameB} (${poolB}) -> ${poolA !== poolB ? 'TERPISAH 👍' : 'GAGAL ❌'}`)
  if (poolA === poolB) throw new Error(`Pemisahan gagal untuk ${nameA} & ${nameB}`)
}
checkSeparation('Gresvo A', 'Gresvo B')
checkSeparation('Bhayangkara 1', 'Bhayangkara 2')
checkSeparation('Samator Junior', 'Samator Senior')
console.log('   Semua tim sekandung berhasil dipisahkan ke Pool Atas vs Pool Bawah!\n')

// -----------------------------------------------------------------------------
// Skenario 5: Constraint Mustahil (5 tim dalam 1 grup di bagan 8 tim)
// -----------------------------------------------------------------------------
console.log('📌 Skenario 5: Uji Penolakan Constraint Mustahil')
const impossibleTeams: DrawParticipant[] = [
  { id: '1', teamId: 't1', name: 'Gresvo 1', groupName: 'Gresvo' },
  { id: '2', teamId: 't2', name: 'Gresvo 2', groupName: 'Gresvo' },
  { id: '3', teamId: 't3', name: 'Gresvo 3', groupName: 'Gresvo' },
  { id: '4', teamId: 't4', name: 'Gresvo 4', groupName: 'Gresvo' },
  { id: '5', teamId: 't5', name: 'Gresvo 5', groupName: 'Gresvo' },
  { id: '6', teamId: 't6', name: 'Lavani' },
  { id: '7', teamId: 't7', name: 'Samator' },
  { id: '8', teamId: 't8', name: 'Indomaret' },
]
const resImp = executeDraw(impossibleTeams, {
  separateSameGroup: true,
  separateFirstRound: true,
  respectSeeds: false,
})
console.log(`✅ Deteksi Constraint Mustahil: success = ${resImp.success}`)
console.log(`   Pesan error: "${resImp.error}"`)
if (resImp.success) throw new Error('Harusnya gagal karena 5 tim se-grup tidak muat dipisah di bagan 8!')
console.log('   Sistem menolak dengan pesan error yang jelas dan edukatif!\n')

console.log('=====================================================')
console.log('🎉 SEMUA SKENARIO UJI COBA FASE 3 LENGKAP & LOLOS 100%!')
console.log('=====================================================')
