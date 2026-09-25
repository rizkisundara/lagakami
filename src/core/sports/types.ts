// src/core/sports/types.ts
import type { SportType } from '@/types/tournament'

export interface SetScore {
  setNumber: number
  homeScore: number
  awayScore: number
  isCompleted: boolean
}

export interface ScoreValidationResult {
  isValid: boolean
  errors: string[]
  isSetComplete: boolean
  winner?: 'HOME' | 'AWAY'
}

export interface MatchOutcome {
  isMatchComplete: boolean
  homeSetsWon: number
  awaySetsWon: number
  winner?: 'HOME' | 'AWAY'
  summaryText: string
}

export interface SportRuleConfig {
  sportType: SportType
  name: string
  bestOf: number
  pointsPerSet: number
  pointsFinalSet?: number
  deuceEnabled: boolean
  deuceMinDifference?: number
  maxScoreLimit?: number
  allowDraw?: boolean
  customSettings?: Record<string, unknown>
}

/**
 * Enterprise Strategy Pattern: SportRuleEngine
 * Setip cabang olahraga (Voli, Badminton, Futsal, dll.) mengimplementasikan interface ini.
 */
export interface SportRuleEngine {
  readonly sportType: SportType
  readonly displayName: string

  /** Mendapatkan konfigurasi default untuk cabang olahraga ini */
  getDefaultConfig(): SportRuleConfig

  /** Validasi input skor untuk satu set/babak */
  validateSetScore(
    setNumber: number,
    homeScore: number,
    awayScore: number,
    config: SportRuleConfig
  ): ScoreValidationResult

  /** Menentukan status pertandingan dan pemenang keseluruhan */
  calculateMatchOutcome(
    scores: SetScore[],
    config: SportRuleConfig
  ): MatchOutcome

  /** Format skor untuk tampilan ringkas (misal: "25-21, 23-25, 15-12") */
  formatDisplayScores(scores: SetScore[]): string
}
