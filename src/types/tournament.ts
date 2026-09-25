// src/types/tournament.ts
// Domain types yang digunakan di seluruh aplikasi — BUKAN Prisma types langsung

export type TournamentStatus = 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'ARCHIVED'
export type TournamentCategory = 'PUTRA' | 'PUTRI' | 'CAMPURAN'
export type SportType = 'VOLLEYBALL' | 'BADMINTON' | 'FUTSAL' | 'BASKETBALL' | 'TABLE_TENNIS' | 'CUSTOM'
export type BracketStatus = 'DRAFT' | 'GENERATED' | 'LOCKED' | 'PUBLISHED'
export type MatchStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'POSTPONED' | 'CANCELLED'
export type UserRole = 'ADMIN' | 'OPERATOR'
export type PaymentStatus = 'UNPAID' | 'PENDING_VERIFICATION' | 'PAID' | 'WAIVED' | 'REJECTED'
export type PaymentMethod = 'TRANSFER' | 'CASH' | 'EWALLET' | 'OTHER'
export type VerificationStatus = 'UNVERIFIED' | 'VERIFIED' | 'REJECTED'
export type ConstraintType = 'SEPARATE_BRACKET_HALF' | 'SEPARATE_GROUP' | 'SEPARATE_FIRST_ROUND' | 'SPECIFIC_MATCHUP_BAN' | 'MINIMUM_ROUND_DISTANCE' | 'SEEDING_POSITION'
export type ConstraintPriority = 'HARD' | 'SOFT'
export type ConstraintScope = 'PARENT_CLUB' | 'REGION' | 'ORGANIZATION' | 'CUSTOM'

export interface Tournament {
  id: string
  name: string
  slug: string
  logoUrl: string | null
  category: TournamentCategory
  sportType: SportType
  sportSettings?: Record<string, unknown> | null
  location: string | null
  venueName: string | null
  startDate: string | null
  endDate: string | null
  organizerName: string | null
  organizerContact: string | null
  courtCount: number
  status: TournamentStatus
  isRegistrationOpen: boolean
  registrationFee: number
  requirePaymentForDraw: boolean
  bestOf: number
  pointsPerSet: number
  pointsFinalSet: number
  deuceEnabled: boolean
  enableThirdPlace: boolean
  isPublished: boolean
  description: string | null
  createdAt: string
  updatedAt: string
}

export interface Club {
  id: string
  name: string
  shortName: string | null
  logoUrl: string | null
  region: string | null
  description: string | null
  createdAt: string
}

export interface Team {
  id: string
  name: string
  clubId: string | null
  club: Club | null
  logoUrl: string | null
  region: string | null
  captainName: string | null
  createdAt: string
}

export interface TournamentTeam {
  id: string
  tournamentId: string
  teamId: string
  team: Team
  picName: string | null
  picWhatsapp: string | null
  picWhatsappAlt: string | null
  seedNumber: number | null
  verificationStatus: VerificationStatus
  paymentStatus: PaymentStatus
  adminNotes: string | null
  registeredAt: string
}

export interface RegistrationPayment {
  id: string
  tournamentTeamId: string
  amount: number
  paymentMethod: PaymentMethod | null
  paidAt: string | null
  referenceNumber: string | null
  proofFileUrl: string | null
  notes: string | null
  status: PaymentStatus
  verifiedBy: string | null
  verifiedAt: string | null
  rejectionReason: string | null
  createdAt: string
}

export interface BracketMatch {
  id: string
  bracketId: string
  matchNumber: number
  round: number
  position: number
  homeTeam: TournamentTeam | null
  awayTeam: TournamentTeam | null
  winnerTeam: TournamentTeam | null
  isBye: boolean
  courtNumber: number | null
  scheduledDate: string | null
  scheduledTime: string | null
  status: MatchStatus
  homeSetsWon: number
  awaySetsWon: number
  nextMatchId: string | null
  nextMatchPosition: string | null
  isThirdPlaceMatch: boolean
  scores: MatchScore[]
}

export interface MatchScore {
  id: string
  bracketMatchId: string
  setNumber: number
  homeScore: number
  awayScore: number
  isCompleted: boolean
}
