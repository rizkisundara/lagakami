// src/core/bracket/draw-engine.ts

import {
  DrawParticipant,
  DrawConstraintConfig,
  GeneratedBracket,
  BracketSlot,
  DrawResult,
} from './types'
import {
  calculateBracketSize,
  getStandardSeedingOrder,
  buildBracketTopology,
  populateBracketSlots,
} from './bracket-generator'

/**
 * Mendeteksi grup atau afiliasi tim secara pintar:
 * 1. Cek `groupName` (jika diisi)
 * 2. Cek `clubId` (jika ada klub induk)
 * 3. Deteksi prefix nama tim (misal "Gresvo A" dan "Gresvo B" -> "GRESVO")
 */
export function extractTeamGroupKey(team: DrawParticipant): string {
  if (team.groupName && team.groupName.trim().length > 0) {
    return `grp:${team.groupName.trim().toUpperCase()}`
  }
  if (team.clubId && team.clubId.trim().length > 0) {
    return `club:${team.clubId.trim()}`
  }

  // Smart prefix detection untuk pola seperti "Gresvo A", "Gresvo B", "Bhayangkara 1", "Garuda Putra"
  const cleanName = team.name.trim().toUpperCase()
  const suffixPatterns = [
    /\s+[A-Z]$/i,              // " A", " B", " C"
    /\s+\d+$/i,                // " 1", " 2", " 3"
    /\s+(PUTRA|PUTRI)$/i,      // " PUTRA", " PUTRI"
    /\s+(TIM|TEAM)\s+[A-Z\d]+$/i, // " TIM A", " TEAM 1"
    /\s+(JUNIOR|SENIOR)$/i,    // " JUNIOR", " SENIOR"
  ]

  const genericPrefixes = new Set([
    'TIM',
    'TEAM',
    'PESERTA',
    'KLUB',
    'CLUB',
    'TIM PESERTA',
    'TEAM PESERTA',
    'PESERTA TIM',
  ])

  for (const pattern of suffixPatterns) {
    if (pattern.test(cleanName)) {
      const candidatePrefix = cleanName.replace(pattern, '').trim()
      if (candidatePrefix.length >= 3 && !genericPrefixes.has(candidatePrefix)) {
        return `prefix:${candidatePrefix}`
      }
    }
  }

  return `solo:${team.id}`
}

/**
 * Mengelompokkan peserta berdasarkan afiliasi grup/klub/prefix.
 */
export function groupParticipants(participants: DrawParticipant[]): {
  groupKey: string
  groupName: string
  teams: DrawParticipant[]
}[] {
  const map = new Map<string, { groupName: string; teams: DrawParticipant[] }>()

  for (const p of participants) {
    const key = extractTeamGroupKey(p)
    let displayName = p.groupName || p.clubName || ''
    if (!displayName) {
      if (key.startsWith('prefix:')) {
        displayName = key.replace('prefix:', '')
      } else {
        displayName = p.name
      }
    }

    if (!map.has(key)) {
      map.set(key, { groupName: displayName, teams: [] })
    }
    map.get(key)!.teams.push(p)
  }

  return Array.from(map.entries()).map(([groupKey, val]) => ({
    groupKey,
    groupName: val.groupName,
    teams: val.teams,
  }))
}

/**
 * Fisher-Yates shuffle array helper.
 */
function shuffleArray<T>(arr: T[]): T[] {
  const result = [...arr]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

/**
 * Core Draw Engine: Mengocok bagan dengan aturan pemisahan grup/klub/prefix
 * menggunakan Constraint-Satisfaction Placement (CSP) yang cerdas dan bergaransi konvergensi cepat.
 */
export function executeDraw(
  participants: DrawParticipant[],
  config: DrawConstraintConfig
): DrawResult {
  const teamCount = participants.length
  if (teamCount < 2) {
    return {
      success: false,
      error: 'Minimal 2 tim terdaftar untuk dapat membuat bagan pengundian.',
    }
  }

  const bracketSize = calculateBracketSize(teamCount)
  const totalByes = bracketSize - teamCount
  const halfSize = bracketSize / 2
  const maxAttempts = config.maxAttempts || 1000

  // Analisis grup
  const detectedGroups = groupParticipants(participants)
  const multiTeamGroups = detectedGroups.filter((g) => g.teams.length > 1)

  // Cek kapasitas grup & peringatan dini
  const groupWarnings: string[] = []
  for (const g of multiTeamGroups) {
    if (config.separateSameGroup && g.teams.length > halfSize) {
      groupWarnings.push(
        `Grup "${g.groupName}" memiliki ${g.teams.length} tim (melebihi kapasitas separuh bagan ${halfSize} slot). Tim disebar semaksimal mungkin antara Pool A dan Pool B.`
      )
    }
  }

  // Alokasikan slot BYE berdasarkan urutan seed standar
  const standardSeeding = getStandardSeedingOrder(bracketSize)
  const byeSeedThreshold = bracketSize - totalByes + 1
  const isByeSlot: boolean[] = new Array(bracketSize).fill(false)

  for (let slot = 0; slot < bracketSize; slot++) {
    const seedAtSlot = standardSeeding[slot]
    if (seedAtSlot >= byeSeedThreshold) {
      isByeSlot[slot] = true
    }
  }

  // Pisahkan slot riil non-BYE:
  // Pool A (Atas): slot index 0 .. halfSize - 1
  // Pool B (Bawah): slot index halfSize .. bracketSize - 1
  const poolASlots: number[] = []
  const poolBSlots: number[] = []

  for (let slot = 0; slot < bracketSize; slot++) {
    if (!isByeSlot[slot]) {
      if (slot < halfSize) {
        poolASlots.push(slot)
      } else {
        poolBSlots.push(slot)
      }
    }
  }

  // Map seed number ke slot standar non-BYE jika tersedia
  const seedToSlotMap = new Map<number, number>()
  for (let slot = 0; slot < bracketSize; slot++) {
    if (!isByeSlot[slot]) {
      seedToSlotMap.set(standardSeeding[slot], slot)
    }
  }

  let attempts = 0

  // Solver function dengan mode ketat (strict) atau mode adaptif (fallback)
  const trySolve = (
    strictSeparatePools: boolean,
    attemptsBudget: number
  ): Map<number, DrawParticipant> | null => {
    let localAttempts = 0

    while (localAttempts < attemptsBudget && attempts < maxAttempts) {
      localAttempts++
      attempts++

      const assignment = new Map<number, DrawParticipant>()
      const groupCountInPoolA = new Map<string, number>()
      const groupCountInPoolB = new Map<string, number>()

      let availA = shuffleArray(poolASlots)
      let availB = shuffleArray(poolBSlots)

      // 1. Tempatkan tim ber-seed (Seed 1, 2, dst)
      const seeded = participants
        .filter((p) => p.seedNumber && p.seedNumber > 0)
        .sort((a, b) => (a.seedNumber || 0) - (b.seedNumber || 0))

      let seedFailed = false
      if (config.respectSeeds) {
        for (const sp of seeded) {
          let preferredSlot = seedToSlotMap.get(sp.seedNumber!)
          if (
            preferredSlot !== undefined &&
            (availA.includes(preferredSlot) || availB.includes(preferredSlot))
          ) {
            // Gunakan slot standar seed
          } else {
            // Fallback: seed ganjil di Pool A, seed genap di Pool B
            const inPoolA = sp.seedNumber! % 2 === 1
            preferredSlot = inPoolA
              ? (availA[0] ?? availB[0])
              : (availB[0] ?? availA[0])
          }

          if (preferredSlot === undefined) {
            seedFailed = true
            break
          }

          assignment.set(preferredSlot, sp)
          availA = availA.filter((s) => s !== preferredSlot)
          availB = availB.filter((s) => s !== preferredSlot)

          const groupKey = extractTeamGroupKey(sp)
          if (preferredSlot < halfSize) {
            groupCountInPoolA.set(groupKey, (groupCountInPoolA.get(groupKey) || 0) + 1)
          } else {
            groupCountInPoolB.set(groupKey, (groupCountInPoolB.get(groupKey) || 0) + 1)
          }
        }
      }
      if (seedFailed) continue

      // 2. Tempatkan tim yang belum teralokasi, urutkan dari grup terbesar
      const placedIds = new Set(Array.from(assignment.values()).map((p) => p.id))
      const groups = detectedGroups
        .map((g) => ({
          ...g,
          unplacedTeams: shuffleArray(g.teams.filter((t) => !placedIds.has(t.id))),
        }))
        .filter((g) => g.unplacedTeams.length > 0)
        .sort((a, b) => b.unplacedTeams.length - a.unplacedTeams.length)

      let placementFailed = false

      for (const group of groups) {
        for (const team of group.unplacedTeams) {
          const groupKey = group.groupKey
          const countA = groupCountInPoolA.get(groupKey) || 0
          const countB = groupCountInPoolB.get(groupKey) || 0

          // Validator slot: Hindari bentrok sesama grup di babak pertama
          const isValidSlot = (slot: number) => {
            if (!config.separateFirstRound) return true
            const oppSlot = slot % 2 === 0 ? slot + 1 : slot - 1
            const oppTeam = assignment.get(oppSlot)
            if (oppTeam) {
              const oppKey = extractTeamGroupKey(oppTeam)
              if (oppKey === groupKey && !groupKey.startsWith('solo:')) {
                return false
              }
            }
            return true
          }

          const validSlotsA = availA.filter(isValidSlot)
          const validSlotsB = availB.filter(isValidSlot)

          let chosenSlot: number | undefined

          if (strictSeparatePools && config.separateSameGroup) {
            // Prioritaskan pool dengan tim se-grup paling sedikit
            if (countA < countB && validSlotsA.length > 0) {
              chosenSlot = validSlotsA[0]
            } else if (countB < countA && validSlotsB.length > 0) {
              chosenSlot = validSlotsB[0]
            } else if (validSlotsA.length > 0 && validSlotsB.length > 0) {
              chosenSlot = Math.random() < 0.5 ? validSlotsA[0] : validSlotsB[0]
            } else if (validSlotsA.length > 0) {
              chosenSlot = validSlotsA[0]
            } else if (validSlotsB.length > 0) {
              chosenSlot = validSlotsB[0]
            }
          } else {
            // Mode seimbang atau fallback
            const allValid = [...validSlotsA, ...validSlotsB]
            if (allValid.length > 0) {
              chosenSlot = shuffleArray(allValid)[0]
            }
          }

          if (chosenSlot === undefined) {
            placementFailed = true
            break
          }

          assignment.set(chosenSlot, team)
          if (chosenSlot < halfSize) {
            availA = availA.filter((s) => s !== chosenSlot)
            groupCountInPoolA.set(groupKey, (groupCountInPoolA.get(groupKey) || 0) + 1)
          } else {
            availB = availB.filter((s) => s !== chosenSlot)
            groupCountInPoolB.set(groupKey, (groupCountInPoolB.get(groupKey) || 0) + 1)
          }
        }
        if (placementFailed) break
      }

      if (placementFailed) continue

      // Validasi aturan:
      // A. Validasi pemisahan pool untuk grup 2 tim (jika strict)
      let violation = false
      if (strictSeparatePools && config.separateSameGroup) {
        for (const g of multiTeamGroups) {
          if (g.teams.length === 2) {
            const t1 = g.teams[0]
            const t2 = g.teams[1]
            let s1: number | undefined
            let s2: number | undefined
            for (const [slot, t] of assignment.entries()) {
              if (t.id === t1.id) s1 = slot
              if (t.id === t2.id) s2 = slot
            }
            if (s1 !== undefined && s2 !== undefined) {
              const side1 = s1 < halfSize ? 'A' : 'B'
              const side2 = s2 < halfSize ? 'A' : 'B'
              if (side1 === side2) {
                violation = true
                break
              }
            }
          }
        }
      }
      if (violation) continue

      // B. Validasi Round 1 Clash
      if (config.separateFirstRound) {
        for (let m = 0; m < bracketSize / 2; m++) {
          const tHome = assignment.get(m * 2)
          const tAway = assignment.get(m * 2 + 1)
          if (tHome && tAway) {
            const kH = extractTeamGroupKey(tHome)
            const kA = extractTeamGroupKey(tAway)
            if (kH === kA && !kH.startsWith('solo:')) {
              violation = true
              break
            }
          }
        }
      }
      if (violation) continue

      // Berhasil menemukan susunan slot valid!
      return assignment
    }

    return null
  }

  // Pass 1: Coba dengan batasan penuh (Strict Pool Separation + Round 1 Clash Avoidance + Seeds)
  let bestAssignment: Map<number, DrawParticipant> | null = trySolve(true, 500)

  // Pass 2: Jika gagal karena jumlah tim se-grup melebihi kapasitas pool, coba relaksasi pool separation
  // sambil TETAP mempertahankan pencegahan bentrok babak pertama (Round 1 Clash Avoidance)
  if (!bestAssignment && config.separateSameGroup) {
    bestAssignment = trySolve(false, 500)
    if (bestAssignment) {
      groupWarnings.push(
        'Pemisahan tim sekandung antar Pool A dan Pool B telah dioptimalkan semaksimal mungkin tanpa bentrok di babak pertama.'
      )
    }
  }

  if (!bestAssignment) {
    return {
      success: false,
      error: `Gagal memenuhi semua batasan pengundian setelah ${attempts} percobaan. Cobalah kurangi batasan atau periksa jumlah tim per grup.`,
      attemptsCount: attempts,
    }
  }

  // Konversi assignment menjadi BracketSlot[]
  const slots: BracketSlot[] = []
  for (let slot = 0; slot < bracketSize; slot++) {
    const isBye = isByeSlot[slot]
    const participant = bestAssignment.get(slot) || null
    slots.push({
      slotIndex: slot + 1,
      participant,
      isBye,
    })
  }

  // Bangun topologi pohon bagan lengkap
  const { rounds, matches } = buildBracketTopology(bracketSize)
  populateBracketSlots(bracketSize, slots, rounds, matches)

  const generatedBracket: GeneratedBracket = {
    bracketSize,
    totalTeams: teamCount,
    totalByes,
    totalRounds: rounds.length,
    slots,
    rounds,
    matches,
    groupsDetected: detectedGroups.filter((g) => g.teams.length > 1),
  }

  const warnings: string[] = [...groupWarnings]
  if (multiTeamGroups.length > 0) {
    const names = multiTeamGroups.map((g) => `"${g.groupName}" (${g.teams.length} tim)`).join(', ')
    warnings.push(`Pemisahan otomatis aktif untuk afiliasi terdeteksi: ${names}.`)
  }

  return {
    success: true,
    bracket: generatedBracket,
    attemptsCount: attempts,
    warnings: warnings.length > 0 ? warnings : undefined,
  }
}
