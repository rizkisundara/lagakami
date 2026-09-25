// src/lib/bracket-separation.ts

export interface TeamBracketItem {
  id: string
  name: string
  groupName?: string | null
  [key: string]: unknown
}

export interface GroupDetectionResult<T extends TeamBracketItem> {
  affiliationKey: string
  displayName: string
  teams: T[]
  hasConflict: boolean
}

/**
 * Daftar pola sufiks tim umum di turnamen Indonesia
 * Contoh: "Gresvo A" -> "GRESVO", "Garuda 1" -> "GARUDA", "Putra Jaya B" -> "PUTRA JAYA"
 */
const SUFFIX_PATTERNS = [
  // Huruf tunggal di akhir: " A", " B", " C", " D", dsb.
  /\s+[A-Za-z]$/i,
  // Angka di akhir: " 1", " 2", " 3", " 01", " 02"
  /\s+\d{1,2}$/,
  // Romawi di akhir: " I", " II", " III", " IV"
  /\s+(I|II|III|IV|V)$/i,
  // Kategori cabor: " Putra", " Putri", " Senior", " Junior", " U-17", " U-19"
  /\s+(putra|putri|pa|pi|senior|junior|u-?\d{1,2})$/i,
  // Warna / penanda: " Merah", " Putih", " Hitam", " Biru", " Kuning", " Hijau", " Emas"
  /\s+(merah|putih|hitam|biru|kuning|hijau|emas|silver)$/i,
  // Tim lapis: " Utama", " Cadangan", " Inti", " Pratama", " Muda"
  /\s+(utama|inti|cadangan|pratama|muda|dewasa)$/i,
]

/**
 * Deteksi nama induk / afiliasi dari sebuah tim
 * Prioritas 1: groupName eksplisit yang diinput admin
 * Prioritas 2: Ekstraksi kata dasar dari nama tim (cth: "Gresvo A" -> "Gresvo")
 */
export function detectTeamAffiliation(teamName: string, explicitGroupName?: string | null): string {
  if (explicitGroupName && explicitGroupName.trim().length > 0) {
    return explicitGroupName.trim()
  }

  const cleanName = teamName.trim()
  let baseName = cleanName

  for (const pattern of SUFFIX_PATTERNS) {
    if (pattern.test(baseName)) {
      baseName = baseName.replace(pattern, '').trim()
      break
    }
  }

  return baseName.length >= 2 ? baseName : cleanName
}

/**
 * Mengelompokkan tim berdasarkan grup pemisah bagan (afiliasi)
 */
export function groupTeamsByAffiliation<T extends TeamBracketItem>(teams: T[]): GroupDetectionResult<T>[] {
  const map = new Map<string, { displayName: string; teams: T[] }>()

  for (const team of teams) {
    const rawAffiliation = detectTeamAffiliation(team.name, team.groupName)
    const key = rawAffiliation.toLowerCase()

    if (!map.has(key)) {
      map.set(key, { displayName: rawAffiliation, teams: [] })
    }
    map.get(key)!.teams.push(team)
  }

  const results: GroupDetectionResult<T>[] = []
  for (const [key, val] of map.entries()) {
    results.push({
      affiliationKey: key,
      displayName: val.displayName,
      teams: val.teams,
      hasConflict: val.teams.length > 1,
    })
  }

  // Urutkan grup yang memiliki konflik (>= 2 tim) di urutan teratas
  return results.sort((a, b) => b.teams.length - a.teams.length)
}

/**
 * Distribusi tim ke Bagan Atas (Pool Atas) dan Bagan Bawah (Pool Bawah)
 * Menjamin tim sekandung/satu grup (misal Gresvo A dan Gresvo B)
 * BERADA DI SEPARUH BAGAN YANG BERLAWANAN (tidak akan ketemu sebelum Final).
 */
export function distributeTeamsIntoBracketHalves<T extends TeamBracketItem>(
  teams: T[]
): {
  upperHalf: T[]
  lowerHalf: T[]
  separatedPairs: Array<{ teamA: string; teamB: string; groupName: string }>
} {
  const groups = groupTeamsByAffiliation(teams)
  const upperHalf: T[] = []
  const lowerHalf: T[] = []
  const separatedPairs: Array<{ teamA: string; teamB: string; groupName: string }> = []

  // 1. Pertama, distribusikan grup yang memiliki 2 tim atau lebih secara bersilangan
  for (const group of groups) {
    if (group.teams.length > 1) {
      // Catat informasi pasangan yang dipisahkan
      for (let i = 0; i < group.teams.length - 1; i++) {
        separatedPairs.push({
          teamA: group.teams[i].name,
          teamB: group.teams[i + 1].name,
          groupName: group.displayName,
        })
      }

      // Distribusikan bergantian: tim ganjil ke Upper Half, tim genap ke Lower Half
      group.teams.forEach((team, index) => {
        if (index % 2 === 0) {
          upperHalf.push(team)
        } else {
          lowerHalf.push(team)
        }
      })
    }
  }

  // 2. Kedua, tim independen (yang tidak memiliki tim sekandung) didistribusikan secara seimbang
  for (const group of groups) {
    if (group.teams.length === 1) {
      const singleTeam = group.teams[0]
      if (upperHalf.length <= lowerHalf.length) {
        upperHalf.push(singleTeam)
      } else {
        lowerHalf.push(singleTeam)
      }
    }
  }

  return { upperHalf, lowerHalf, separatedPairs }
}
