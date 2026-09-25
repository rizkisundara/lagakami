// src/core/sports/registry.ts
import type { SportType } from '@/types/tournament'

import type { SportRuleEngine } from './types'
import { VolleyballEngine } from './volleyball.engine'

const registry = new Map<SportType, SportRuleEngine>()

// Register default engines
const volleyballEngine = new VolleyballEngine()
registry.set('VOLLEYBALL', volleyballEngine)

/**
 * Enterprise Sport Registry (Factory Pattern)
 * Mengambil rule engine spesifik berdasarkan cabang olahraga turnamen.
 */
export function getSportEngine(sportType: SportType = 'VOLLEYBALL'): SportRuleEngine {
  const engine = registry.get(sportType)
  if (!engine) {
    // Default fallback to volleyball if sport is not yet registered
    return volleyballEngine
  }
  return engine
}

/**
 * Mendaftarkan cabang olahraga baru ke registry tanpa merombak sistem yang ada.
 * Contoh: registerSportEngine(new BadmintonEngine())
 */
export function registerSportEngine(engine: SportRuleEngine): void {
  registry.set(engine.sportType, engine)
}

/**
 * Mendapatkan daftar seluruh cabang olahraga yang didukung
 */
export function getSupportedSports(): Array<{ type: SportType; name: string }> {
  return Array.from(registry.values()).map((e) => ({
    type: e.sportType,
    name: e.displayName,
  }))
}
