// src/features/matches/MatchListPanel.tsx
'use client'

import { useState, useMemo } from 'react'
import {
  Calendar,
  Clock,
  MapPin,
  Trophy,
  CheckCircle2,
  Edit2,
  Filter,
  Search,
  CheckSquare,
  Square,
  ArrowRight,
} from 'lucide-react'
import { MatchScheduleModal, type MatchForSchedule } from './MatchScheduleModal'
import { MatchScoreModal, type MatchScoreData } from './MatchScoreModal'

export interface MatchItem {
  id: string
  matchNumber: number
  round: number
  position: number
  courtNumber: number | null
  scheduledDate: Date | string | null
  scheduledTime: string | null
  estimatedDurationMinutes?: number | null
  status: string
  isBye: boolean
  homeSetsWon: number
  awaySetsWon: number
  winnerTeamId: string | null
  homeTeamId: string | null
  awayTeamId: string | null
  homeTeam?: {
    id: string
    team: {
      id: string
      name: string
      logoUrl?: string | null
      region?: string | null
    }
  } | null
  awayTeam?: {
    id: string
    team: {
      id: string
      name: string
      logoUrl?: string | null
      region?: string | null
    }
  } | null
  winnerTeam?: {
    id: string
    team: {
      id: string
      name: string
    }
  } | null
  scores: Array<{
    setNumber: number
    homeScore: number
    awayScore: number
    isCompleted?: boolean
  }>
}

interface MatchListPanelProps {
  tournamentId: string
  tournamentName: string
  sportType?: string
  sportConfig?: {
    bestOf?: number
    pointsPerSet?: number
    pointsFinalSet?: number
    deuceEnabled?: boolean
  }
  matches: MatchItem[]
}

export function MatchListPanel({
  tournamentId,
  tournamentName,
  sportType = 'VOLLEYBALL',
  sportConfig = {
    bestOf: 3,
    pointsPerSet: 25,
    pointsFinalSet: 15,
    deuceEnabled: true,
  },
  matches = [],
}: MatchListPanelProps) {
  // Modal states
  const [selectedScheduleMatch, setSelectedScheduleMatch] = useState<MatchForSchedule | null>(null)
  const [selectedScoreMatch, setSelectedScoreMatch] = useState<MatchScoreData | null>(null)

  // Filters
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedRound, setSelectedRound] = useState<number | 'ALL'>('ALL')
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL')
  const [selectedCourt, setSelectedCourt] = useState<string>('ALL')

  // List of unique rounds and courts
  const rounds = useMemo(() => {
    const rSet = new Set<number>()
    matches.forEach((m) => rSet.add(m.round))
    return Array.from(rSet).sort((a, b) => a - b)
  }, [matches])

  const totalRounds = rounds.length

  const getRoundName = (r: number) => {
    const dist = totalRounds - r
    if (dist === 0) return 'Final'
    if (dist === 1) return 'Semifinal'
    if (dist === 2) return 'Perempat Final'
    if (dist === 3) return 'Babak 16 Besar'
    return `Babak ${r}`
  }

  const courts = useMemo(() => {
    const cSet = new Set<number>()
    matches.forEach((m) => {
      if (m.courtNumber) cSet.add(m.courtNumber)
    })
    return Array.from(cSet).sort((a, b) => a - b)
  }, [matches])

  // Filtered matches
  const filteredMatches = useMemo(() => {
    return matches.filter((m) => {
      // Search by team name
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase()
        const homeName = m.homeTeam?.team.name.toLowerCase() || ''
        const awayName = m.awayTeam?.team.name.toLowerCase() || ''
        if (!homeName.includes(query) && !awayName.includes(query)) {
          return false
        }
      }

      // Round filter
      if (selectedRound !== 'ALL' && m.round !== selectedRound) {
        return false
      }

      // Status filter
      if (selectedStatus !== 'ALL' && m.status !== selectedStatus) {
        return false
      }

      // Court filter
      if (selectedCourt !== 'ALL') {
        if (selectedCourt === 'UNASSIGNED' && m.courtNumber !== null) return false
        if (selectedCourt !== 'UNASSIGNED' && m.courtNumber !== parseInt(selectedCourt, 10)) {
          return false
        }
      }

      return true
    })
  }, [matches, searchQuery, selectedRound, selectedStatus, selectedCourt])

  return (
    <div className="space-y-5">
      {/* Search & Filter Bar */}
      <div className="rounded-base border-3 border-black bg-white p-4 sm:p-5 shadow-[4px_4px_0px_0px_#000] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type="text"
              placeholder="Cari nama tim yang bertanding..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-base border-2 border-black pl-9 pr-3 py-2 font-heading text-xs font-bold shadow-[2px_2px_0px_0px_#000] focus:bg-[#FFF3B0] focus:outline-hidden"
            />
          </div>

          <div className="flex items-center gap-2 text-xs font-bold text-gray-600">
            <span>
              Menampilkan <strong>{filteredMatches.length}</strong> dari {matches.length} pertandingan
            </span>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-3 pt-1 border-t border-black/10">
          {/* Filter Babak */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-heading text-[10px] font-black uppercase text-gray-500 mr-1">
              Babak:
            </span>
            <button
              onClick={() => setSelectedRound('ALL')}
              className={`rounded-sm border border-black px-2 py-0.5 font-heading text-[10px] font-black uppercase transition-all cursor-pointer ${
                selectedRound === 'ALL'
                  ? 'bg-black text-white'
                  : 'bg-white text-black hover:bg-gray-100'
              }`}
            >
              Semua
            </button>
            {rounds.map((r) => (
              <button
                key={r}
                onClick={() => setSelectedRound(r)}
                className={`rounded-sm border border-black px-2 py-0.5 font-heading text-[10px] font-black uppercase transition-all cursor-pointer ${
                  selectedRound === r
                    ? 'bg-[#FEF08A] text-black shadow-[1px_1px_0px_0px_#000]'
                    : 'bg-white text-black hover:bg-gray-100'
                }`}
              >
                {getRoundName(r)}
              </button>
            ))}
          </div>

          {/* Filter Status */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-heading text-[10px] font-black uppercase text-gray-500 mr-1">
              Status:
            </span>
            <button
              onClick={() => setSelectedStatus('ALL')}
              className={`rounded-sm border border-black px-2 py-0.5 font-heading text-[10px] font-black uppercase transition-all cursor-pointer ${
                selectedStatus === 'ALL'
                  ? 'bg-black text-white'
                  : 'bg-white text-black hover:bg-gray-100'
              }`}
            >
              Semua
            </button>
            <button
              onClick={() => setSelectedStatus('IN_PROGRESS')}
              className={`rounded-sm border border-black px-2 py-0.5 font-heading text-[10px] font-black uppercase transition-all cursor-pointer ${
                selectedStatus === 'IN_PROGRESS'
                  ? 'bg-[#FFD6CC] text-black shadow-[1px_1px_0px_0px_#000]'
                  : 'bg-white text-black hover:bg-gray-100'
              }`}
            >
              Live
            </button>
            <button
              onClick={() => setSelectedStatus('COMPLETED')}
              className={`rounded-sm border border-black px-2 py-0.5 font-heading text-[10px] font-black uppercase transition-all cursor-pointer ${
                selectedStatus === 'COMPLETED'
                  ? 'bg-[#D4F5C4] text-black shadow-[1px_1px_0px_0px_#000]'
                  : 'bg-white text-black hover:bg-gray-100'
              }`}
            >
              Selesai
            </button>
            <button
              onClick={() => setSelectedStatus('SCHEDULED')}
              className={`rounded-sm border border-black px-2 py-0.5 font-heading text-[10px] font-black uppercase transition-all cursor-pointer ${
                selectedStatus === 'SCHEDULED'
                  ? 'bg-[#C8E6FF] text-black shadow-[1px_1px_0px_0px_#000]'
                  : 'bg-white text-black hover:bg-gray-100'
              }`}
            >
              Terjadwal
            </button>
          </div>
        </div>
      </div>

      {/* Match Cards List */}
      {filteredMatches.length === 0 ? (
        <div className="rounded-base border-3 border-black bg-white p-8 text-center shadow-[4px_4px_0px_0px_#000]">
          <Trophy size={40} className="mx-auto text-gray-400 mb-3" />
          <h3 className="font-heading text-lg font-black text-black">
            TIDAK ADA PERTANDINGAN
          </h3>
          <p className="font-body text-xs sm:text-sm text-gray-600 mt-1">
            Tidak ada pertandingan yang cocok dengan filter yang dipilih. Silakan ubah opsi pencarian atau reset filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredMatches.map((m) => {
            const homeName = m.homeTeam?.team.name || null
            const awayName = m.awayTeam?.team.name || null
            const isReadyToPlay = Boolean(homeName && awayName)
            const roundName = getRoundName(m.round)

            const formattedDate = m.scheduledDate
              ? new Date(m.scheduledDate).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })
              : null

            return (
              <div
                key={m.id}
                className="rounded-base border-3 border-black bg-white shadow-[4px_4px_0px_0px_#000] flex flex-col justify-between overflow-hidden"
              >
                {/* Header Match Card */}
                <div className="flex items-center justify-between border-b-2 border-black bg-[#E8D5FF]/70 px-3.5 py-2">
                  <div className="flex items-center gap-2">
                    <span className="font-heading text-xs font-black uppercase text-black">
                      Match #{m.matchNumber}
                    </span>
                    <span className="font-body text-[11px] font-bold text-gray-600">
                      • {roundName}
                    </span>
                  </div>

                  {m.isBye ? (
                    <span className="rounded-sm border border-black bg-[#FFF3B0] px-2 py-0.2 font-heading text-[10px] font-black uppercase">
                      Lolos BYE
                    </span>
                  ) : m.status === 'COMPLETED' ? (
                    <span className="rounded-sm border border-black bg-[#D4F5C4] px-2 py-0.2 font-heading text-[10px] font-black uppercase">
                      Selesai
                    </span>
                  ) : m.status === 'IN_PROGRESS' ? (
                    <span className="rounded-sm border border-black bg-[#FFD6CC] px-2 py-0.2 font-heading text-[10px] font-black uppercase animate-pulse flex items-center gap-1">
                      <span className="size-1.5 rounded-full bg-red-600" /> Live
                    </span>
                  ) : (
                    <span className="rounded-sm border border-black bg-[#C8E6FF] px-2 py-0.2 font-heading text-[10px] font-black uppercase text-black">
                      Terjadwal
                    </span>
                  )}
                </div>

                {/* Body Match Card: Teams & Sets */}
                <div className="p-3.5 space-y-3">
                  {/* Jadwal Subheader */}
                  <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold text-gray-600">
                    <span className="flex items-center gap-1">
                      <MapPin size={12} className="text-black" />
                      {m.courtNumber ? `Lapangan ${m.courtNumber}` : 'Belum Ditentukan'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar size={12} className="text-black" />
                      {formattedDate || 'Belum Ada Tanggal'}
                    </span>
                    {m.scheduledTime && (
                      <span className="flex items-center gap-1">
                        <Clock size={12} className="text-black" />
                        {m.scheduledTime} WIB
                      </span>
                    )}
                  </div>

                  {/* Team 1 (Home) Row */}
                  <div
                    className={`flex items-center justify-between rounded-sm border border-black p-2 transition-all ${
                      m.winnerTeamId && m.winnerTeamId === m.homeTeamId
                        ? 'bg-[#D4F5C4] font-black'
                        : 'bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0 pr-2">
                      {m.winnerTeamId && m.winnerTeamId === m.homeTeamId && (
                        <CheckCircle2 size={15} className="text-green-700 shrink-0" />
                      )}
                      <span className="font-heading text-xs sm:text-sm font-black text-black truncate">
                        {homeName || (m.isBye ? '— BYE —' : '—')}
                      </span>
                    </div>
                    <span className="rounded-sm border border-black bg-black px-2 py-0.5 font-heading text-xs font-black text-white shrink-0">
                      {m.homeSetsWon}
                    </span>
                  </div>

                  {/* Team 2 (Away) Row */}
                  <div
                    className={`flex items-center justify-between rounded-sm border border-black p-2 transition-all ${
                      m.winnerTeamId && m.winnerTeamId === m.awayTeamId
                        ? 'bg-[#D4F5C4] font-black'
                        : 'bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0 pr-2">
                      {m.winnerTeamId && m.winnerTeamId === m.awayTeamId && (
                        <CheckCircle2 size={15} className="text-green-700 shrink-0" />
                      )}
                      <span className="font-heading text-xs sm:text-sm font-black text-black truncate">
                        {awayName || (m.isBye ? '— BYE —' : '—')}
                      </span>
                    </div>
                    <span className="rounded-sm border border-black bg-black px-2 py-0.5 font-heading text-xs font-black text-white shrink-0">
                      {m.awaySetsWon}
                    </span>
                  </div>

                  {/* Rincian Skor Set Jika Ada */}
                  {m.scores && m.scores.length > 0 && (
                    <div className="rounded-sm border border-black/20 bg-gray-100 p-2 flex flex-wrap items-center gap-2 text-[11px] font-bold text-gray-700">
                      <span className="font-heading text-[10px] font-black uppercase text-black">
                        Set:
                      </span>
                      {m.scores.map((sc) => (
                        <span
                          key={sc.setNumber}
                          className="rounded-xs border border-black/30 bg-white px-1.5 py-0.2 font-mono text-[11px] font-bold"
                        >
                          S{sc.setNumber}: {sc.homeScore}-{sc.awayScore}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Footer Actions */}
                {!m.isBye && (
                  <div className="flex items-center justify-end gap-2 border-t-2 border-black bg-gray-50 p-2.5">
                    {/* Button Atur Jadwal */}
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedScheduleMatch({
                          id: m.id,
                          matchNumber: m.matchNumber,
                          round: m.round,
                          roundName,
                          homeTeamName: homeName,
                          awayTeamName: awayName,
                          courtNumber: m.courtNumber,
                          scheduledDate: m.scheduledDate,
                          scheduledTime: m.scheduledTime,
                          estimatedDurationMinutes: m.estimatedDurationMinutes,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-base border border-black bg-white px-3 py-1.5 font-heading text-[11px] font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#C8E6FF] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all cursor-pointer"
                    >
                      <Clock size={12} /> Atur Jadwal
                    </button>

                    {/* Button Input Skor */}
                    <button
                      type="button"
                      disabled={!isReadyToPlay}
                      onClick={() =>
                        setSelectedScoreMatch({
                          id: m.id,
                          matchNumber: m.matchNumber,
                          round: m.round,
                          roundName,
                          homeTeamId: m.homeTeamId,
                          awayTeamId: m.awayTeamId,
                          homeTeamName: homeName,
                          awayTeamName: awayName,
                          homeSetsWon: m.homeSetsWon,
                          awaySetsWon: m.awaySetsWon,
                          status: m.status,
                          isBye: m.isBye,
                          winnerTeamId: m.winnerTeamId,
                          scores: m.scores,
                        })
                      }
                      title={
                        !isReadyToPlay
                          ? 'Menunggu tim dari babak sebelumnya lolos'
                          : 'Input skor pertandingan'
                      }
                      className="inline-flex items-center gap-1 rounded-base border-2 border-black bg-[#FEF08A] px-3.5 py-1.5 font-heading text-[11px] font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#FDE047] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Trophy size={12} /> Hasil & Skor
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Modal 1: Atur Jadwal */}
      {selectedScheduleMatch && (
        <MatchScheduleModal
          isOpen={Boolean(selectedScheduleMatch)}
          onClose={() => setSelectedScheduleMatch(null)}
          tournamentId={tournamentId}
          match={selectedScheduleMatch}
        />
      )}

      {/* Modal 2: Input Skor */}
      {selectedScoreMatch && (
        <MatchScoreModal
          isOpen={Boolean(selectedScoreMatch)}
          onClose={() => setSelectedScoreMatch(null)}
          tournamentId={tournamentId}
          match={selectedScoreMatch}
          sportConfig={sportConfig}
        />
      )}
    </div>
  )
}
