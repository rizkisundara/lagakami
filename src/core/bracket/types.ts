// src/core/bracket/types.ts

export type ConstraintType = 
  | 'SEPARATE_POOL'          // Pisah sisi bagan (Top Half / Pool A vs Bottom Half / Pool B)
  | 'SEPARATE_FIRST_ROUND'   // Tidak boleh bertemu di babak pertama
  | 'SEED_POSITION'          // Posisi unggulan tertentu
  | 'NO_DIRECT_MEETING'      // Larangan pertemuan antar-tim khusus

export type ConstraintPriority = 'HARD' | 'SOFT'

export interface DrawParticipant {
  id: string                // ID tournamentTeam
  teamId: string            // ID tim di master team
  name: string              // Nama tim (misal "Gresvo A")
  groupName?: string | null // Afiliasi / grup pemisah (misal "Gresvo")
  clubId?: string | null    // ID klub induk jika ada
  clubName?: string | null  // Nama klub induk jika ada
  seedNumber?: number | null// Nomor seed jika ada
  logoUrl?: string | null
  region?: string | null
  captainName?: string | null
  paymentStatus?: string | null
}

export interface DrawConstraintConfig {
  separateSameGroup: boolean         // Pisahkan tim dengan grup / klub / prefix sama ke pool berbeda (Pool A vs Pool B)
  separateFirstRound: boolean        // Cegah pertemuan di babak pertama
  respectSeeds: boolean              // Hormati nomor unggulan (seed)
  maxAttempts?: number               // Batas percobaan pengacakan (default 1000)
}

export interface BracketSlot {
  slotIndex: number                  // 1-indexed: 1 .. bracketSize
  participant: DrawParticipant | null// null jika BYE
  isBye: boolean
}

export interface GeneratedMatch {
  matchNumber: number                // Urutan nomor match (1 .. totalMatches)
  round: number                      // Babak (1, 2, 3...)
  position: number                   // Posisi pertandingan dalam babak tersebut (1 .. matchesInRound)
  roundName: string                  // Misal "Babak 1", "Perempat Final", "Semifinal", "Final"
  homeSlot: BracketSlot | null
  awaySlot: BracketSlot | null
  homeTeam: DrawParticipant | null
  awayTeam: DrawParticipant | null
  isBye: boolean                     // True jika salah satu tim BYE
  winnerTeam: DrawParticipant | null // Otomatis terisi jika ada BYE
  nextMatchNumber: number | null     // Match tujuan di babak berikutnya
  nextMatchPosition: 'HOME' | 'AWAY' | null
}

export interface GeneratedRound {
  roundNumber: number
  roundName: string
  matches: GeneratedMatch[]
}

export interface GeneratedBracket {
  bracketSize: number                // 4, 8, 16, 32, dst.
  totalTeams: number                 // Jumlah tim riil
  totalByes: number                  // Jumlah slot kosong (BYE)
  totalRounds: number                // Jumlah babak
  slots: BracketSlot[]               // Slot babak pertama lengkap (1..bracketSize)
  rounds: GeneratedRound[]
  matches: GeneratedMatch[]
  groupsDetected: {
    groupKey: string
    groupName: string
    teams: DrawParticipant[]
  }[]
}

export interface DrawResult {
  success: boolean
  bracket?: GeneratedBracket
  error?: string
  warnings?: string[]
  seedUsed?: string
  attemptsCount?: number
}
