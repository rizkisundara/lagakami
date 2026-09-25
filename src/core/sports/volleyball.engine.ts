// src/core/sports/volleyball.engine.ts
import type {
  MatchOutcome,
  ScoreValidationResult,
  SetScore,
  SportRuleConfig,
  SportRuleEngine,
} from './types'

export class VolleyballEngine implements SportRuleEngine {
  readonly sportType = 'VOLLEYBALL' as const
  readonly displayName = 'Bola Voli'

  getDefaultConfig(): SportRuleConfig {
    return {
      sportType: 'VOLLEYBALL',
      name: 'Bola Voli Standar',
      bestOf: 3,
      pointsPerSet: 25,
      pointsFinalSet: 15,
      deuceEnabled: true,
      deuceMinDifference: 2,
      maxScoreLimit: 50,
      allowDraw: false,
    }
  }

  validateSetScore(
    setNumber: number,
    homeScore: number,
    awayScore: number,
    config: SportRuleConfig
  ): ScoreValidationResult {
    const errors: string[] = []

    if (homeScore < 0 || awayScore < 0) {
      errors.push('Skor tidak boleh bernilai negatif.')
      return { isValid: false, errors, isSetComplete: false }
    }

    const maxLimit = config.maxScoreLimit ?? 50
    if (homeScore > maxLimit || awayScore > maxLimit) {
      errors.push(`Skor melebihi batas maksimum (${maxLimit}).`)
      return { isValid: false, errors, isSetComplete: false }
    }

    // Set penentu (misal set 3 pada best-of-3 atau set 5 pada best-of-5)
    const isFinalDecidingSet = setNumber === config.bestOf
    const targetPoints = isFinalDecidingSet
      ? (config.pointsFinalSet ?? 15)
      : config.pointsPerSet

    const minDiff = config.deuceMinDifference ?? 2
    const maxScore = Math.max(homeScore, awayScore)
    const minScore = Math.min(homeScore, awayScore)
    const diff = maxScore - minScore

    let isSetComplete = false
    let winner: 'HOME' | 'AWAY' | undefined

    if (maxScore >= targetPoints) {
      if (config.deuceEnabled) {
        if (diff >= minDiff) {
          isSetComplete = true
          winner = homeScore > awayScore ? 'HOME' : 'AWAY'
        }
      } else {
        isSetComplete = true
        winner = homeScore > awayScore ? 'HOME' : 'AWAY'
      }
    }

    return {
      isValid: true,
      errors,
      isSetComplete,
      winner,
    }
  }

  calculateMatchOutcome(
    scores: SetScore[],
    config: SportRuleConfig
  ): MatchOutcome {
    const setsToWin = Math.ceil(config.bestOf / 2)
    let homeSetsWon = 0
    let awaySetsWon = 0

    const validSets = scores.filter((s) => s.isCompleted)

    for (const s of validSets) {
      const validation = this.validateSetScore(
        s.setNumber,
        s.homeScore,
        s.awayScore,
        config
      )
      if (validation.winner === 'HOME') {
        homeSetsWon++
      } else if (validation.winner === 'AWAY') {
        awaySetsWon++
      }
    }

    const isMatchComplete =
      homeSetsWon >= setsToWin || awaySetsWon >= setsToWin

    let winner: 'HOME' | 'AWAY' | undefined
    if (homeSetsWon >= setsToWin) {
      winner = 'HOME'
    } else if (awaySetsWon >= setsToWin) {
      winner = 'AWAY'
    }

    const summaryText = `${homeSetsWon} - ${awaySetsWon} (${validSets
      .map((s) => `${s.homeScore}-${s.awayScore}`)
      .join(', ')})`

    return {
      isMatchComplete,
      homeSetsWon,
      awaySetsWon,
      winner,
      summaryText,
    }
  }

  formatDisplayScores(scores: SetScore[]): string {
    if (!scores || scores.length === 0) return 'Belum ada skor'
    return scores
      .map((s) => `${s.homeScore}-${s.awayScore}`)
      .join(', ')
  }
}
