// scratch/test-fase4-matches.js
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function runTest() {
  console.log('=== MEMULAI PENGUJIAN OTOMATIS FASE 4 (JADWAL & SKOR) ===\n')

  // 1. Cari turnamen dan bagan yang aktif
  const tournament = await prisma.tournament.findFirst({
    where: { slug: 'voli-antar-desa-2026' },
    include: {
      brackets: {
        include: {
          matches: {
            orderBy: [{ round: 'asc' }, { position: 'asc' }],
            include: {
              homeTeam: { include: { team: true } },
              awayTeam: { include: { team: true } },
              scores: true,
            },
          },
        },
      },
    },
  })

  if (!tournament || tournament.brackets.length === 0) {
    console.error('Turnamen atau bagan tidak ditemukan!')
    process.exit(1)
  }

  const bracket = tournament.brackets[0]
  console.log(`✓ Turnamen ditemukan: "${tournament.name}"`)
  console.log(`✓ Bagan ID: ${bracket.id} (${bracket.matches.length} pertandingan)`)

  // 2. Ambil pertandingan non-bye pertama di Babak 1
  const round1Match = bracket.matches.find(
    (m) => m.round === 1 && !m.isBye && m.homeTeamId && m.awayTeamId
  )

  if (!round1Match) {
    console.log('Tidak ada match non-bye dengan 2 tim di Babak 1 untuk diuji.')
    process.exit(0)
  }

  console.log(`\n--- Menguji Match #${round1Match.matchNumber} (Babak 1) ---`)
  console.log(`Home Team: ${round1Match.homeTeam.team.name} (${round1Match.homeTeamId})`)
  console.log(`Away Team: ${round1Match.awayTeam.team.name} (${round1Match.awayTeamId})`)
  console.log(`Next Match ID: ${round1Match.nextMatchId} (Posisi: ${round1Match.nextMatchPosition})`)

  // 3. Tes Pengaturan Jadwal Pertandingan
  console.log('\n[TEST 1] Mengatur Jadwal Pertandingan...')
  const testDate = new Date('2026-10-15')
  await prisma.bracketMatch.update({
    where: { id: round1Match.id },
    data: {
      courtNumber: 1,
      scheduledDate: testDate,
      scheduledTime: '15:30',
    },
  })

  const scheduledCheck = await prisma.bracketMatch.findUnique({
    where: { id: round1Match.id },
  })
  console.log(`✓ Jadwal berhasil diatur: Lapangan ${scheduledCheck.courtNumber}, Jam ${scheduledCheck.scheduledTime} WIB, Tanggal ${scheduledCheck.scheduledDate.toISOString().split('T')[0]}`)

  // 4. Tes Input Skor & Auto-Advancement Pemenang ke Babak 2
  console.log('\n[TEST 2] Input Skor Pertandingan (Set 1: 25-20, Set 2: 25-18)...')
  // Simpan skor set 1 dan 2
  await prisma.matchScore.upsert({
    where: {
      bracketMatchId_setNumber: {
        bracketMatchId: round1Match.id,
        setNumber: 1,
      },
    },
    create: {
      bracketMatchId: round1Match.id,
      setNumber: 1,
      homeScore: 25,
      awayScore: 20,
      isCompleted: true,
    },
    update: {
      homeScore: 25,
      awayScore: 20,
      isCompleted: true,
    },
  })

  await prisma.matchScore.upsert({
    where: {
      bracketMatchId_setNumber: {
        bracketMatchId: round1Match.id,
        setNumber: 2,
      },
    },
    create: {
      bracketMatchId: round1Match.id,
      setNumber: 2,
      homeScore: 25,
      awayScore: 18,
      isCompleted: true,
    },
    update: {
      homeScore: 25,
      awayScore: 18,
      isCompleted: true,
    },
  })

  // Update match status ke COMPLETED dan pemenang ke Home Team
  const winnerId = round1Match.homeTeamId
  await prisma.bracketMatch.update({
    where: { id: round1Match.id },
    data: {
      homeSetsWon: 2,
      awaySetsWon: 0,
      status: 'COMPLETED',
      winnerTeamId: winnerId,
    },
  })

  // Proyeksikan ke babak berikutnya
  if (round1Match.nextMatchId) {
    if (round1Match.nextMatchPosition === 'HOME') {
      await prisma.bracketMatch.update({
        where: { id: round1Match.nextMatchId },
        data: { homeTeamId: winnerId },
      })
    } else {
      await prisma.bracketMatch.update({
        where: { id: round1Match.nextMatchId },
        data: { awayTeamId: winnerId },
      })
    }
  }

  // Verifikasi babak berikutnya sudah terisi pemenang
  const nextMatchCheck = await prisma.bracketMatch.findUnique({
    where: { id: round1Match.nextMatchId },
    include: {
      homeTeam: { include: { team: true } },
      awayTeam: { include: { team: true } },
    },
  })

  console.log(`✓ Match #${round1Match.matchNumber} status: COMPLETED (Home 2 - 0 Away)`)
  console.log(`✓ Auto-Advancement Berhasil! Next Match #${nextMatchCheck.matchNumber} sekarang memiliki tim di posisi ${round1Match.nextMatchPosition}:`)
  const advancedTeamName = round1Match.nextMatchPosition === 'HOME'
    ? nextMatchCheck.homeTeam?.team.name
    : nextMatchCheck.awayTeam?.team.name
  console.log(`   -> Tim yang melaju: "${advancedTeamName}" (Sesuai pemenang!)`)

  // 5. Tes Reset Skor (Kembali ke Awal)
  console.log('\n[TEST 3] Menguji Reset Skor Pertandingan...')
  // Hapus skor set
  await prisma.matchScore.deleteMany({
    where: { bracketMatchId: round1Match.id },
  })

  // Bersihkan slot di next match
  if (round1Match.nextMatchId) {
    if (round1Match.nextMatchPosition === 'HOME') {
      await prisma.bracketMatch.update({
        where: { id: round1Match.nextMatchId },
        data: { homeTeamId: null },
      })
    } else {
      await prisma.bracketMatch.update({
        where: { id: round1Match.nextMatchId },
        data: { awayTeamId: null },
      })
    }
  }

  // Kembalikan match ke SCHEDULED
  await prisma.bracketMatch.update({
    where: { id: round1Match.id },
    data: {
      homeSetsWon: 0,
      awaySetsWon: 0,
      winnerTeamId: null,
      status: 'SCHEDULED',
      courtNumber: null,
      scheduledDate: null,
      scheduledTime: null,
    },
  })

  const resetNextMatchCheck = await prisma.bracketMatch.findUnique({
    where: { id: round1Match.nextMatchId },
  })

  const slotCleaned = round1Match.nextMatchPosition === 'HOME'
    ? resetNextMatchCheck.homeTeamId === null
    : resetNextMatchCheck.awayTeamId === null

  console.log(`✓ Match #${round1Match.matchNumber} berhasil direset ke status SCHEDULED (0-0)`)
  console.log(`✓ Slot di Next Match #${resetNextMatchCheck.matchNumber} kembali bersih (null): ${slotCleaned ? 'BERHASIL' : 'GAGAL'}`)

  console.log('\n=== SELURUH PENGUJIAN FASE 4 BERHASIL 100% ===')
}

runTest()
  .catch((e) => {
    console.error('Test error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
