// src/core/bracket/bracket-generator.ts

import {
  GeneratedMatch,
  GeneratedRound,
  BracketSlot,
  GeneratedBracket,
} from './types'

/**
 * Menghitung ukuran bagan pangkat 2 terdekat yang >= jumlah tim (S >= N).
 */
export function calculateBracketSize(teamCount: number): number {
  if (teamCount < 2) return 2
  let size = 2
  while (size < teamCount) {
    size *= 2
  }
  return size
}

/**
 * Menghasilkan urutan nomor seed standar turnamen (Standard Bracket Seeding Order).
 * Untuk size 8: [1, 8, 4, 5, 3, 6, 2, 7]
 * Untuk size 16: [1, 16, 8, 9, 4, 13, 5, 12, 3, 14, 6, 11, 7, 10, 2, 15]
 */
export function getStandardSeedingOrder(size: number): number[] {
  if (size <= 1) return [1]
  if (size === 2) return [1, 2]

  let seeds = [1, 2]
  while (seeds.length < size) {
    const currentSize = seeds.length * 2
    const nextSeeds: number[] = []
    for (let i = 0; i < seeds.length; i++) {
      const s = seeds[i]
      if (i % 2 === 0) {
        nextSeeds.push(s)
        nextSeeds.push(currentSize + 1 - s)
      } else {
        nextSeeds.push(currentSize + 1 - s)
        nextSeeds.push(s)
      }
    }
    seeds = nextSeeds
  }
  return seeds
}

/**
 * Menentukan nama babak berdasarkan babak saat ini dan total babak.
 */
export function getRoundName(roundNumber: number, totalRounds: number): string {
  const distanceToFinal = totalRounds - roundNumber
  if (distanceToFinal === 0) return 'Final'
  if (distanceToFinal === 1) return 'Semifinal'
  if (distanceToFinal === 2) return 'Perempat Final'
  if (distanceToFinal === 3) return 'Babak 16 Besar'
  if (distanceToFinal === 4) return 'Babak 32 Besar'
  return `Babak ${roundNumber}`
}

/**
 * Membangun kerangka pohon bagan (Bracket Tree Topology) kosong
 * dengan relasi nextMatchId dan posisi HOME/AWAY.
 */
export function buildBracketTopology(
  bracketSize: number
): {
  rounds: GeneratedRound[]
  matches: GeneratedMatch[]
} {
  const totalRounds = Math.log2(bracketSize)
  const rounds: GeneratedRound[] = []
  const allMatches: GeneratedMatch[] = []

  let matchCounter = 1

  // Buat seluruh pertandingan per babak
  for (let r = 1; r <= totalRounds; r++) {
    const matchesInRound = bracketSize / Math.pow(2, r)
    const roundMatches: GeneratedMatch[] = []
    const roundName = getRoundName(r, totalRounds)

    for (let pos = 1; pos <= matchesInRound; pos++) {
      const match: GeneratedMatch = {
        matchNumber: matchCounter++,
        round: r,
        position: pos,
        roundName,
        homeSlot: null,
        awaySlot: null,
        homeTeam: null,
        awayTeam: null,
        isBye: false,
        winnerTeam: null,
        nextMatchNumber: null,
        nextMatchPosition: null,
      }
      roundMatches.push(match)
      allMatches.push(match)
    }

    rounds.push({
      roundNumber: r,
      roundName,
      matches: roundMatches,
    })
  }

  // Sambungkan pohon nextMatchNumber & nextMatchPosition
  for (let r = 1; r < totalRounds; r++) {
    const currentRoundMatches = rounds[r - 1].matches
    const nextRoundMatches = rounds[r].matches

    for (let i = 0; i < currentRoundMatches.length; i++) {
      const match = currentRoundMatches[i]
      const nextMatchIndex = Math.floor(i / 2)
      const nextMatch = nextRoundMatches[nextMatchIndex]

      if (nextMatch) {
        match.nextMatchNumber = nextMatch.matchNumber
        match.nextMatchPosition = i % 2 === 0 ? 'HOME' : 'AWAY'
      }
    }
  }

  return { rounds, matches: allMatches }
}

/**
 * Memetakan slot peserta ke babak pertama dan otomatis meloloskan tim jika ada lawan BYE.
 */
export function populateBracketSlots(
  bracketSize: number,
  slots: BracketSlot[],
  rounds: GeneratedRound[],
  matches: GeneratedMatch[]
): void {
  const round1Matches = rounds[0].matches

  for (let i = 0; i < round1Matches.length; i++) {
    const match = round1Matches[i]
    const homeSlotIndex = i * 2
    const awaySlotIndex = i * 2 + 1

    const homeSlot = slots[homeSlotIndex] || {
      slotIndex: homeSlotIndex + 1,
      participant: null,
      isBye: true,
    }
    const awaySlot = slots[awaySlotIndex] || {
      slotIndex: awaySlotIndex + 1,
      participant: null,
      isBye: true,
    }

    match.homeSlot = homeSlot
    match.awaySlot = awaySlot
    match.homeTeam = homeSlot.participant
    match.awayTeam = awaySlot.participant

    // Cek BYE
    if (homeSlot.isBye && !awaySlot.isBye) {
      match.isBye = true
      match.winnerTeam = awaySlot.participant
    } else if (!homeSlot.isBye && awaySlot.isBye) {
      match.isBye = true
      match.winnerTeam = homeSlot.participant
    } else if (homeSlot.isBye && awaySlot.isBye) {
      match.isBye = true
      match.winnerTeam = null
    } else {
      match.isBye = false
      match.winnerTeam = null
    }

    // Jika pertandingan Babak 1 adalah BYE dan sudah ada pemenang otomatis,
    // langsung proyeksikan pemenang ke babak berikutnya (Round 2)
    if (match.nextMatchNumber) {
      const nextMatch = matches.find((m) => m.matchNumber === match.nextMatchNumber)
      if (nextMatch) {
        if (match.nextMatchPosition === 'HOME') {
          nextMatch.homeTeam = match.winnerTeam
        } else if (match.nextMatchPosition === 'AWAY') {
          nextMatch.awayTeam = match.winnerTeam
        }
      }
    }
  }
}

/**
 * Menghasilkan kerangka bagan kosong (Empty Bracket Framework) berdasarkan jumlah tim parameter.
 * Slot BYE sudah otomatis dialokasikan sesuai standar internasional, dan slot tim siap diisi
 * baik melalui pengacakan otomatis ("Acak Tim") maupun input manual ("Ketik Manual").
 */
export function generateEmptyBracket(teamCount: number): GeneratedBracket {
  const bracketSize = calculateBracketSize(teamCount)
  const totalByes = bracketSize - teamCount
  const standardSeeding = getStandardSeedingOrder(bracketSize)
  const byeSeedThreshold = bracketSize - totalByes + 1

  const slots: BracketSlot[] = []
  for (let slot = 0; slot < bracketSize; slot++) {
    const isBye = standardSeeding[slot] >= byeSeedThreshold
    slots.push({
      slotIndex: slot + 1,
      participant: null,
      isBye,
    })
  }

  const { rounds, matches } = buildBracketTopology(bracketSize)
  populateBracketSlots(bracketSize, slots, rounds, matches)

  return {
    bracketSize,
    totalTeams: teamCount,
    totalByes,
    totalRounds: rounds.length,
    slots,
    rounds,
    matches,
    groupsDetected: [],
  }
}

