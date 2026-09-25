// src/features/matches/MatchScoreModal.tsx
'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  X,
  Trophy,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Plus,
  Minus,
  RotateCcw,
  Sparkles,
  Zap,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { submitMatchScoreAction, resetMatchScoreAction } from './actions'
import { VolleyballEngine } from '@/core/sports/volleyball.engine'
import type { SportRuleConfig } from '@/core/sports/types'

export interface MatchScoreData {
  id: string
  matchNumber: number
  round: number
  roundName: string
  homeTeamId: string | null
  awayTeamId: string | null
  homeTeamName: string | null
  awayTeamName: string | null
  homeTeamLogo?: string | null
  awayTeamLogo?: string | null
  homeSetsWon: number
  awaySetsWon: number
  status: string
  isBye: boolean
  winnerTeamId?: string | null
  scores: Array<{
    setNumber: number
    homeScore: number
    awayScore: number
    isCompleted?: boolean
  }>
}

interface MatchScoreModalProps {
  isOpen: boolean
  onClose: () => void
  tournamentId: string
  match: MatchScoreData | null
  sportConfig?: {
    sportType?: string
    bestOf?: number
    pointsPerSet?: number
    pointsFinalSet?: number
    deuceEnabled?: boolean
  }
}

export function MatchScoreModal({
  isOpen,
  onClose,
  tournamentId,
  match,
  sportConfig = {
    bestOf: 3,
    pointsPerSet: 25,
    pointsFinalSet: 15,
    deuceEnabled: true,
  },
}: MatchScoreModalProps) {
  if (!isOpen || !match) return null

  return (
    <MatchScoreModalContent
      key={`${match.id}-${sportConfig.bestOf || 3}`}
      onClose={onClose}
      tournamentId={tournamentId}
      match={match}
      sportConfig={sportConfig}
    />
  )
}

function MatchScoreModalContent({
  onClose,
  tournamentId,
  match,
  sportConfig,
}: {
  onClose: () => void
  tournamentId: string
  match: MatchScoreData
  sportConfig: {
    sportType?: string
    bestOf?: number
    pointsPerSet?: number
    pointsFinalSet?: number
    deuceEnabled?: boolean
  }
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [isConfirmingReset, setIsConfirmingReset] = useState(false)

  const bestOf = sportConfig.bestOf || 3
  const setsToWin = Math.ceil(bestOf / 2)

  // Local state skor set (diinisialisasi langsung saat komponen dimuat)
  const [setScores, setSetScores] = useState<
    Array<{ setNumber: number; homeScore: number; awayScore: number }>
  >(() => {
    const initialSets: Array<{ setNumber: number; homeScore: number; awayScore: number }> = []
    for (let s = 1; s <= bestOf; s++) {
      const existing = match.scores?.find((sc) => sc.setNumber === s)
      initialSets.push({
        setNumber: s,
        homeScore: existing ? existing.homeScore : 0,
        awayScore: existing ? existing.awayScore : 0,
      })
    }
    return initialSets
  })

  const [matchStatus, setMatchStatus] = useState<'IN_PROGRESS' | 'COMPLETED'>(() =>
    match.status === 'COMPLETED' ? 'COMPLETED' : 'IN_PROGRESS'
  )

  const [showDetailedScores, setShowDetailedScores] = useState<boolean>(() => {
    return Boolean(match.scores?.some((sc) => sc.homeScore > 0 || sc.awayScore > 0))
  })

  // Engine evaluasi skor real-time
  const engine = new VolleyballEngine()
  const ruleConfig: SportRuleConfig = {
    sportType: 'VOLLEYBALL',
    name: 'Bola Voli',
    bestOf,
    pointsPerSet: sportConfig.pointsPerSet || 25,
    pointsFinalSet: sportConfig.pointsFinalSet || 15,
    deuceEnabled: sportConfig.deuceEnabled ?? true,
    deuceMinDifference: 2,
    allowDraw: false,
  }

  // Hitung status setiap set saat ini
  const validatedSets = setScores.map((s) => {
    const val = engine.validateSetScore(s.setNumber, s.homeScore, s.awayScore, ruleConfig)
    return {
      ...s,
      isCompleted: val.isSetComplete,
      winner: val.winner,
    }
  })

  // Hitung jumlah set yang dimenangkan masing-masing tim
  let currentHomeSetsWon = 0
  let currentAwaySetsWon = 0
  for (const s of validatedSets) {
    if (s.winner === 'HOME') currentHomeSetsWon++
    if (s.winner === 'AWAY') currentAwaySetsWon++
  }

  const isHomeWinner = currentHomeSetsWon >= setsToWin
  const isAwayWinner = currentAwaySetsWon >= setsToWin
  const hasWinner = isHomeWinner || isAwayWinner
  const winnerName = isHomeWinner ? match.homeTeamName : isAwayWinner ? match.awayTeamName : null
  const isReadyToPlay = Boolean(
    match.homeTeamName && match.awayTeamName && match.homeTeamId && match.awayTeamId
  )

  // Helper ubah skor
  const updateScore = (setNumber: number, team: 'HOME' | 'AWAY', delta: number) => {
    setSetScores((prev) =>
      prev.map((s) => {
        if (s.setNumber !== setNumber) return s
        const oldVal = team === 'HOME' ? s.homeScore : s.awayScore
        const newVal = Math.max(0, Math.min(60, oldVal + delta))
        return {
          ...s,
          homeScore: team === 'HOME' ? newVal : s.homeScore,
          awayScore: team === 'AWAY' ? newVal : s.awayScore,
        }
      })
    )
  }

  const handleScoreInput = (setNumber: number, team: 'HOME' | 'AWAY', val: string) => {
    const parsed = parseInt(val, 10)
    const validNum = isNaN(parsed) ? 0 : Math.max(0, Math.min(60, parsed))
    setSetScores((prev) =>
      prev.map((s) => {
        if (s.setNumber !== setNumber) return s
        return {
          ...s,
          homeScore: team === 'HOME' ? validNum : s.homeScore,
          awayScore: team === 'AWAY' ? validNum : s.awayScore,
        }
      })
    )
  }

  // Quick Result: 1-Klik Tentukan Pemenang & Skor
  const handleQuickResult = (winner: 'HOME' | 'AWAY', homeSets: number, awaySets: number) => {
    const pRegular = ruleConfig.pointsPerSet || 25
    const pFinal = ruleConfig.pointsFinalSet || 15
    const loserRegular = Math.max(0, pRegular - 5) // default 20
    const loserFinal = Math.max(0, pFinal - 5) // default 10

    const newSets: Array<{ setNumber: number; homeScore: number; awayScore: number }> = []
    const totalPlayed = homeSets + awaySets

    let homeWonCount = 0
    let awayWonCount = 0

    for (let s = 1; s <= bestOf; s++) {
      if (s > totalPlayed) {
        newSets.push({ setNumber: s, homeScore: 0, awayScore: 0 })
        continue
      }

      const isLastSet = s === totalPlayed && totalPlayed === bestOf
      const winTarget = isLastSet ? pFinal : pRegular
      const loseTarget = isLastSet ? loserFinal : loserRegular

      let setWinner: 'HOME' | 'AWAY'
      if (homeSets === 0) {
        setWinner = 'AWAY'
      } else if (awaySets === 0) {
        setWinner = 'HOME'
      } else {
        // Split sets (misal 2-1 atau 3-1)
        if (winner === 'HOME') {
          if (s === 2 && awayWonCount < awaySets) {
            setWinner = 'AWAY'
          } else if (homeWonCount < homeSets) {
            setWinner = 'HOME'
          } else {
            setWinner = 'AWAY'
          }
        } else {
          if (s === 1 && homeWonCount < homeSets) {
            setWinner = 'HOME'
          } else if (awayWonCount < awaySets) {
            setWinner = 'AWAY'
          } else {
            setWinner = 'HOME'
          }
        }
      }

      if (setWinner === 'HOME') {
        homeWonCount++
        newSets.push({ setNumber: s, homeScore: winTarget, awayScore: loseTarget })
      } else {
        awayWonCount++
        newSets.push({ setNumber: s, homeScore: loseTarget, awayScore: winTarget })
      }
    }

    setSetScores(newSets)
    setMatchStatus('COMPLETED')
    setErrorMessage(null)
  }

  // Simpan skor
  const handleSaveScore = () => {
    setErrorMessage(null)
    setSuccessMessage(null)

    // Filter hanya set yang relevan (misal jika sudah 2-0 pada best-of-3, set 3 tidak wajib diisi jika masih 0-0)
    const filteredScores = setScores.filter((s) => {
      // Selalu sertakan set 1
      if (s.setNumber === 1) return true
      // Sertakan set jika ada skor yang diisi
      if (s.homeScore > 0 || s.awayScore > 0) return true
      // Sertakan set jika match belum selesai
      if (!hasWinner && s.setNumber <= Math.max(currentHomeSetsWon + currentAwaySetsWon + 1, 1)) {
        return true
      }
      return false
    })

    const targetStatus = hasWinner ? 'COMPLETED' : matchStatus

    startTransition(async () => {
      const res = await submitMatchScoreAction(tournamentId, match.id, {
        status: targetStatus,
        scores: filteredScores,
      })

      if (!res.success) {
        setErrorMessage(res.error || 'Gagal menyimpan skor pertandingan.')
        return
      }

      setSuccessMessage('Skor pertandingan dan kemajuan bagan berhasil disimpan!')
      setTimeout(() => {
        router.refresh()
        onClose()
      }, 700)
    })
  }

  // Reset skor
  const handleResetScore = () => {
    setErrorMessage(null)
    setSuccessMessage(null)

    startTransition(async () => {
      const res = await resetMatchScoreAction(tournamentId, match.id)
      if (!res.success) {
        setErrorMessage(res.error || 'Gagal mereset skor pertandingan.')
        setIsConfirmingReset(false)
        return
      }

      setSuccessMessage('Skor pertandingan berhasil direset kembali ke 0-0!')
      setTimeout(() => {
        router.refresh()
        onClose()
      }, 700)
    })
  }

  return (
    <Modal isOpen={true} onClose={onClose}>
      <div
        className="relative flex max-h-[95vh] w-full max-w-2xl flex-col rounded-base border-3 border-black bg-white shadow-[4px_4px_0px_0px_#000] sm:shadow-[6px_6px_0px_0px_#000] cursor-auto select-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="flex items-center justify-between border-b-2 border-black bg-[#FEF08A] p-3.5 sm:p-4">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-sm border-2 border-black bg-white font-heading text-xs font-black shadow-[1px_1px_0px_0px_#000]">
              🏐
            </div>
            <div>
              <h3 className="font-heading text-sm sm:text-base font-black uppercase text-black">
                Input Skor Pertandingan
              </h3>
              <p className="font-body text-xs font-bold text-gray-700">
                Match #{match.matchNumber} • {match.roundName} (Best of {bestOf})
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-base border-2 border-black bg-white p-1 hover:bg-gray-100 active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer shadow-[2px_2px_0px_0px_#000]"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Header Kartu Match: Tim Home vs Tim Away */}
          <div className="grid grid-cols-5 items-center rounded-base border-2 border-black bg-gray-50 p-3.5 shadow-[2px_2px_0px_0px_#000]">
            {/* Tim Home */}
            <div className="col-span-2 text-center space-y-1">
              <span className="font-heading text-[10px] font-bold text-gray-500 uppercase">
                Tim Home (Atas)
              </span>
              <h4 className="font-heading text-sm sm:text-base font-black text-black truncate">
                {match.homeTeamName || 'TBD'}
              </h4>
              <div className="inline-block rounded-sm border border-black bg-black px-2 py-0.5 font-heading text-xs font-black text-white">
                {currentHomeSetsWon} Set
              </div>
            </div>

            {/* Tengah: VS & Status */}
            <div className="col-span-1 text-center flex flex-col items-center justify-center gap-1">
              <span className="rounded-sm border border-black bg-[#FFF3B0] px-2 py-0.5 font-heading text-[10px] font-black uppercase">
                VS
              </span>
              <span className="font-heading text-xs font-black text-gray-600">
                {currentHomeSetsWon} - {currentAwaySetsWon}
              </span>
            </div>

            {/* Tim Away */}
            <div className="col-span-2 text-center space-y-1">
              <span className="font-heading text-[10px] font-bold text-gray-500 uppercase">
                Tim Away (Bawah)
              </span>
              <h4 className="font-heading text-sm sm:text-base font-black text-black truncate">
                {match.awayTeamName || 'TBD'}
              </h4>
              <div className="inline-block rounded-sm border border-black bg-black px-2 py-0.5 font-heading text-xs font-black text-white">
                {currentAwaySetsWon} Set
              </div>
            </div>
          </div>

          {/* Quick Result / Tentukan Pemenang Cepat (1-Klik) */}
          <div className="rounded-base border-2 border-black bg-[#FEF08A]/40 p-3.5 shadow-[2px_2px_0px_0px_#000] space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Zap size={16} className="text-black fill-yellow-400" />
                <h4 className="font-heading text-xs sm:text-sm font-black uppercase text-black">
                  TENTUKAN HASIL AKHIR (1-KLIK)
                </h4>
              </div>
              <span className="font-body text-[10px] font-bold text-gray-600 hidden sm:inline">
                Pilih pemenang untuk mengisi skor otomatis
              </span>
            </div>

            {!isReadyToPlay ? (
              <div className="rounded-sm border border-dashed border-black bg-white p-2.5 text-center text-xs font-bold text-gray-500">
                Pemenang belum dapat ditentukan karena tim peserta masih menunggu hasil dari babak sebelumnya.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {/* Tim Home Quick Win */}
                <div
                  className={`rounded-base border-2 border-black p-2.5 space-y-2 transition-all ${
                    isHomeWinner
                      ? 'bg-[#D4F5C4] shadow-[2px_2px_0px_0px_#000]'
                      : 'bg-white shadow-[1px_1px_0px_0px_#000]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-heading text-xs font-black text-black truncate max-w-[170px]">
                      🏆 {match.homeTeamName}
                    </span>
                    {isHomeWinner && (
                      <span className="rounded-xs border border-black bg-black px-1.5 py-0.2 font-heading text-[9px] font-black uppercase text-white">
                        Pemenang
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {bestOf === 3 && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleQuickResult('HOME', 2, 0)}
                          className={`flex-1 rounded-sm border-2 border-black py-1.5 font-heading text-xs font-black transition-all cursor-pointer ${
                            isHomeWinner && currentHomeSetsWon === 2 && currentAwaySetsWon === 0
                              ? 'bg-black text-white shadow-none'
                              : 'bg-[#D4F5C4] text-black shadow-[1px_1px_0px_0px_#000] hover:bg-[#B8ECA0] active:translate-x-[1px] active:translate-y-[1px]'
                          }`}
                        >
                          Menang 2-0
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickResult('HOME', 2, 1)}
                          className={`flex-1 rounded-sm border-2 border-black py-1.5 font-heading text-xs font-black transition-all cursor-pointer ${
                            isHomeWinner && currentHomeSetsWon === 2 && currentAwaySetsWon === 1
                              ? 'bg-black text-white shadow-none'
                              : 'bg-[#FFF3B0] text-black shadow-[1px_1px_0px_0px_#000] hover:bg-[#FDE047] active:translate-x-[1px] active:translate-y-[1px]'
                          }`}
                        >
                          Menang 2-1
                        </button>
                      </>
                    )}
                    {bestOf === 5 && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleQuickResult('HOME', 3, 0)}
                          className={`flex-1 rounded-sm border-2 border-black py-1 font-heading text-[11px] font-black transition-all cursor-pointer ${
                            isHomeWinner && currentHomeSetsWon === 3 && currentAwaySetsWon === 0
                              ? 'bg-black text-white shadow-none'
                              : 'bg-[#D4F5C4] text-black shadow-[1px_1px_0px_0px_#000] hover:bg-[#B8ECA0]'
                          }`}
                        >
                          3-0
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickResult('HOME', 3, 1)}
                          className={`flex-1 rounded-sm border-2 border-black py-1 font-heading text-[11px] font-black transition-all cursor-pointer ${
                            isHomeWinner && currentHomeSetsWon === 3 && currentAwaySetsWon === 1
                              ? 'bg-black text-white shadow-none'
                              : 'bg-[#FFF3B0] text-black shadow-[1px_1px_0px_0px_#000] hover:bg-[#FDE047]'
                          }`}
                        >
                          3-1
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickResult('HOME', 3, 2)}
                          className={`flex-1 rounded-sm border-2 border-black py-1 font-heading text-[11px] font-black transition-all cursor-pointer ${
                            isHomeWinner && currentHomeSetsWon === 3 && currentAwaySetsWon === 2
                              ? 'bg-black text-white shadow-none'
                              : 'bg-[#E8D5FF] text-black shadow-[1px_1px_0px_0px_#000] hover:bg-[#D4B8FC]'
                          }`}
                        >
                          3-2
                        </button>
                      </>
                    )}
                    {bestOf === 1 && (
                      <button
                        type="button"
                        onClick={() => handleQuickResult('HOME', 1, 0)}
                        className={`w-full rounded-sm border-2 border-black py-1.5 font-heading text-xs font-black transition-all cursor-pointer ${
                          isHomeWinner
                            ? 'bg-black text-white shadow-none'
                            : 'bg-[#D4F5C4] text-black shadow-[1px_1px_0px_0px_#000] hover:bg-[#B8ECA0]'
                        }`}
                      >
                        Menang (1-0)
                      </button>
                    )}
                  </div>
                </div>

                {/* Tim Away Quick Win */}
                <div
                  className={`rounded-base border-2 border-black p-2.5 space-y-2 transition-all ${
                    isAwayWinner
                      ? 'bg-[#D4F5C4] shadow-[2px_2px_0px_0px_#000]'
                      : 'bg-white shadow-[1px_1px_0px_0px_#000]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-heading text-xs font-black text-black truncate max-w-[170px]">
                      🏆 {match.awayTeamName}
                    </span>
                    {isAwayWinner && (
                      <span className="rounded-xs border border-black bg-black px-1.5 py-0.2 font-heading text-[9px] font-black uppercase text-white">
                        Pemenang
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {bestOf === 3 && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleQuickResult('AWAY', 0, 2)}
                          className={`flex-1 rounded-sm border-2 border-black py-1.5 font-heading text-xs font-black transition-all cursor-pointer ${
                            isAwayWinner && currentHomeSetsWon === 0 && currentAwaySetsWon === 2
                              ? 'bg-black text-white shadow-none'
                              : 'bg-[#D4F5C4] text-black shadow-[1px_1px_0px_0px_#000] hover:bg-[#B8ECA0] active:translate-x-[1px] active:translate-y-[1px]'
                          }`}
                        >
                          Menang 2-0
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickResult('AWAY', 1, 2)}
                          className={`flex-1 rounded-sm border-2 border-black py-1.5 font-heading text-xs font-black transition-all cursor-pointer ${
                            isAwayWinner && currentHomeSetsWon === 1 && currentAwaySetsWon === 2
                              ? 'bg-black text-white shadow-none'
                              : 'bg-[#FFF3B0] text-black shadow-[1px_1px_0px_0px_#000] hover:bg-[#FDE047] active:translate-x-[1px] active:translate-y-[1px]'
                          }`}
                        >
                          Menang 2-1
                        </button>
                      </>
                    )}
                    {bestOf === 5 && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleQuickResult('AWAY', 0, 3)}
                          className={`flex-1 rounded-sm border-2 border-black py-1 font-heading text-[11px] font-black transition-all cursor-pointer ${
                            isAwayWinner && currentHomeSetsWon === 0 && currentAwaySetsWon === 3
                              ? 'bg-black text-white shadow-none'
                              : 'bg-[#D4F5C4] text-black shadow-[1px_1px_0px_0px_#000] hover:bg-[#B8ECA0]'
                          }`}
                        >
                          0-3
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickResult('AWAY', 1, 3)}
                          className={`flex-1 rounded-sm border-2 border-black py-1 font-heading text-[11px] font-black transition-all cursor-pointer ${
                            isAwayWinner && currentHomeSetsWon === 1 && currentAwaySetsWon === 3
                              ? 'bg-black text-white shadow-none'
                              : 'bg-[#FFF3B0] text-black shadow-[1px_1px_0px_0px_#000] hover:bg-[#FDE047]'
                          }`}
                        >
                          1-3
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickResult('AWAY', 2, 3)}
                          className={`flex-1 rounded-sm border-2 border-black py-1 font-heading text-[11px] font-black transition-all cursor-pointer ${
                            isAwayWinner && currentHomeSetsWon === 2 && currentAwaySetsWon === 3
                              ? 'bg-black text-white shadow-none'
                              : 'bg-[#E8D5FF] text-black shadow-[1px_1px_0px_0px_#000] hover:bg-[#D4B8FC]'
                          }`}
                        >
                          2-3
                        </button>
                      </>
                    )}
                    {bestOf === 1 && (
                      <button
                        type="button"
                        onClick={() => handleQuickResult('AWAY', 0, 1)}
                        className={`w-full rounded-sm border-2 border-black py-1.5 font-heading text-xs font-black transition-all cursor-pointer ${
                          isAwayWinner
                            ? 'bg-black text-white shadow-none'
                            : 'bg-[#D4F5C4] text-black shadow-[1px_1px_0px_0px_#000] hover:bg-[#B8ECA0]'
                        }`}
                      >
                        Menang (1-0)
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Banner Pemenang Otomatis */}
          {hasWinner && (
            <div className="flex items-center gap-2.5 rounded-base border-2 border-black bg-[#D4F5C4] p-3 shadow-[2px_2px_0px_0px_#000] animate-in zoom-in-95 duration-150">
              <Trophy size={20} className="shrink-0 text-black fill-yellow-400" />
              <div>
                <p className="font-heading text-xs sm:text-sm font-black text-black uppercase">
                  🏆 {winnerName} Memenangkan Pertandingan!
                </p>
                <p className="font-body text-[11px] font-bold text-gray-800">
                  Skor akhir: {currentHomeSetsWon} - {currentAwaySetsWon}. Pemenang akan otomatis melaju ke babak bagan berikutnya saat disimpan.
                </p>
              </div>
            </div>
          )}

          {/* Banner Pesan Error */}
          {errorMessage && (
            <div className="flex items-start gap-2 rounded-base border-2 border-black bg-[#FFD6CC] p-3 shadow-[2px_2px_0px_0px_#000]">
              <AlertTriangle size={18} className="shrink-0 text-red-600 mt-0.5" />
              <p className="font-body text-xs font-bold text-black">{errorMessage}</p>
            </div>
          )}

          {/* Banner Pesan Sukses */}
          {successMessage && (
            <div className="flex items-center gap-2 rounded-base border-2 border-black bg-[#D4F5C4] p-3 shadow-[2px_2px_0px_0px_#000]">
              <CheckCircle2 size={18} className="shrink-0 text-green-700" />
              <p className="font-body text-xs font-black text-black">{successMessage}</p>
            </div>
          )}

          {/* Collapsible: Rincian Poin Angka Per Set (Opsional / Manual) */}
          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={() => setShowDetailedScores(!showDetailedScores)}
              className="w-full flex items-center justify-between rounded-base border-2 border-black bg-gray-50 px-3.5 py-2 font-heading text-xs font-black text-black hover:bg-gray-100 transition-all cursor-pointer shadow-[1px_1px_0px_0px_#000]"
            >
              <span className="flex items-center gap-1.5">
                ⚙️ Rincian Poin Angka Per Set (Opsional)
              </span>
              <span className="flex items-center gap-1 text-[11px] font-bold text-gray-500">
                {showDetailedScores ? 'Sembunyikan' : 'Buka / Edit Angka Manual'}
                {showDetailedScores ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </span>
            </button>

            {showDetailedScores && (
              <div className="space-y-2.5 rounded-base border-2 border-dashed border-black/50 p-3 bg-gray-50/50 animate-in fade-in duration-150">
                <div className="flex items-center justify-between">
                  <span className="font-heading text-[11px] font-black uppercase text-gray-700">
                    Input Poin Set Manual
                  </span>
                  <span className="font-body text-[10px] font-bold text-gray-500">
                    Target: {ruleConfig.pointsPerSet} poin (Set Penentu: {ruleConfig.pointsFinalSet} poin, Deuce +2)
                  </span>
                </div>

                {setScores.map((set) => {
                  const val = validatedSets.find((v) => v.setNumber === set.setNumber)
                  const isFinalSet = set.setNumber === bestOf
                  const targetPoints = isFinalSet ? ruleConfig.pointsFinalSet : ruleConfig.pointsPerSet

                  return (
                    <div
                      key={set.setNumber}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-base border-2 border-black p-2.5 transition-all ${
                        val?.isCompleted
                          ? 'bg-[#E8D5FF]/30 border-black'
                          : 'bg-white shadow-[1px_1px_0px_0px_#000]'
                      }`}
                    >
                      {/* Label Set & Status */}
                      <div className="flex items-center gap-2 sm:w-28 shrink-0">
                        <span className="rounded-sm border border-black bg-black px-2 py-0.5 font-heading text-[10px] font-black text-white">
                          Set {set.setNumber}
                        </span>
                        {val?.isCompleted ? (
                          <span className="text-[10px] font-black uppercase text-green-700 flex items-center gap-0.5">
                            ✓ {val.winner === 'HOME' ? 'Home' : 'Away'}
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-gray-400">
                            (Target {targetPoints})
                          </span>
                        )}
                      </div>

                      {/* Controls Skor: Home vs Away */}
                      <div className="flex items-center justify-between sm:justify-end gap-3 flex-1">
                        {/* Home Team Control */}
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => updateScore(set.setNumber, 'HOME', -1)}
                            className="size-7 rounded-sm border border-black bg-gray-100 flex items-center justify-center hover:bg-gray-200 active:bg-gray-300 font-bold cursor-pointer"
                          >
                            <Minus size={12} />
                          </button>
                          <input
                            type="number"
                            min="0"
                            max="60"
                            value={set.homeScore}
                            onChange={(e) => handleScoreInput(set.setNumber, 'HOME', e.target.value)}
                            className={`w-14 text-center rounded-base border-2 border-black p-1 font-heading text-sm font-black shadow-[1px_1px_0px_0px_#000] focus:outline-hidden ${
                              val?.winner === 'HOME' ? 'bg-[#D4F5C4]' : 'bg-white'
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() => updateScore(set.setNumber, 'HOME', 1)}
                            className="size-7 rounded-sm border border-black bg-gray-100 flex items-center justify-center hover:bg-gray-200 active:bg-gray-300 font-bold cursor-pointer"
                          >
                            <Plus size={12} />
                          </button>
                        </div>

                        <span className="font-heading text-xs font-black text-gray-400">-</span>

                        {/* Away Team Control */}
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => updateScore(set.setNumber, 'AWAY', -1)}
                            className="size-7 rounded-sm border border-black bg-gray-100 flex items-center justify-center hover:bg-gray-200 active:bg-gray-300 font-bold cursor-pointer"
                          >
                            <Minus size={12} />
                          </button>
                          <input
                            type="number"
                            min="0"
                            max="60"
                            value={set.awayScore}
                            onChange={(e) => handleScoreInput(set.setNumber, 'AWAY', e.target.value)}
                            className={`w-14 text-center rounded-base border-2 border-black p-1 font-heading text-sm font-black shadow-[1px_1px_0px_0px_#000] focus:outline-hidden ${
                              val?.winner === 'AWAY' ? 'bg-[#D4F5C4]' : 'bg-white'
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() => updateScore(set.setNumber, 'AWAY', 1)}
                            className="size-7 rounded-sm border border-black bg-gray-100 flex items-center justify-center hover:bg-gray-200 active:bg-gray-300 font-bold cursor-pointer"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Pilihan Status Pertandingan */}
          <div className="space-y-1.5 pt-1">
            <label className="font-heading text-xs font-black uppercase text-black">
              Status Pertandingan
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMatchStatus('IN_PROGRESS')}
                className={`flex items-center justify-center gap-2 rounded-base border-2 border-black p-2 font-heading text-xs font-black uppercase transition-all cursor-pointer ${
                  matchStatus === 'IN_PROGRESS' && !hasWinner
                    ? 'bg-[#FFD6CC] shadow-[2px_2px_0px_0px_#000]'
                    : 'bg-white hover:bg-gray-50'
                }`}
              >
                <span className="size-2 rounded-full bg-red-500 animate-pulse" /> Sedang Berlangsung (Live)
              </button>
              <button
                type="button"
                onClick={() => setMatchStatus('COMPLETED')}
                className={`flex items-center justify-center gap-2 rounded-base border-2 border-black p-2 font-heading text-xs font-black uppercase transition-all cursor-pointer ${
                  matchStatus === 'COMPLETED' || hasWinner
                    ? 'bg-[#D4F5C4] shadow-[2px_2px_0px_0px_#000]'
                    : 'bg-white hover:bg-gray-50'
                }`}
              >
                <CheckCircle2 size={14} className="text-green-700" /> Selesai & Sah
              </button>
            </div>
          </div>

          {/* Konfirmasi Reset Skor */}
          {isConfirmingReset ? (
            <div className="rounded-base border-2 border-red-600 bg-red-50 p-3 space-y-2">
              <p className="font-heading text-xs font-black text-red-700 uppercase">
                Konfirmasi Reset Skor Pertandingan
              </p>
              <p className="font-body text-xs text-gray-700">
                Skor pertandingan akan dikembalikan ke 0-0 dan status SCHEDULED. Jika pemenang sempat diproyeksikan ke babak berikutnya, slot tim tersebut akan dikosongkan.
              </p>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleResetScore}
                  disabled={isPending}
                  className="rounded-base border-2 border-black bg-red-600 px-3 py-1 font-heading text-xs font-black uppercase text-white shadow-[2px_2px_0px_0px_#000] hover:bg-red-700 cursor-pointer"
                >
                  Ya, Reset Skor Sekarang
                </button>
                <button
                  type="button"
                  onClick={() => setIsConfirmingReset(false)}
                  className="rounded-base border-2 border-black bg-white px-3 py-1 font-heading text-xs font-black uppercase text-black hover:bg-gray-100 cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </div>
          ) : (
            match.scores && match.scores.length > 0 && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setIsConfirmingReset(true)}
                  className="inline-flex items-center gap-1 font-body text-xs font-bold text-red-600 underline hover:text-red-800 cursor-pointer"
                >
                  <RotateCcw size={12} /> Reset skor pertandingan ini (kembalikan ke awal)
                </button>
              </div>
            )
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between border-t-2 border-black bg-gray-50 p-3.5 sm:p-4">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="rounded-base border-2 border-black bg-white px-4 py-2 font-heading text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-gray-100 active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleSaveScore}
            disabled={isPending}
            className="inline-flex items-center gap-1.5 rounded-base border-2 border-black bg-[#FEF08A] px-5 py-2 font-heading text-xs font-black uppercase text-black shadow-[3px_3px_0px_0px_#000] hover:bg-[#FDE047] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all cursor-pointer disabled:opacity-50"
          >
            {isPending && <Loader2 size={14} className="animate-spin text-black" />}
            {isPending ? 'Menyimpan...' : 'Simpan & Kunci Hasil Pertandingan'}
          </button>
        </div>
      </div>
    </Modal>
  )
}
