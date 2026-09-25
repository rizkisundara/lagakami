// src/features/bracket/DrawManagementPanel.tsx
'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Shuffle,
  Lock,
  Unlock,
  AlertTriangle,
  CheckCircle2,
  Shield,
  Sparkles,
  Edit3,
  Layers,
  CheckSquare,
  Square,
  Search,
  Loader2,
  ChevronDown,
  ChevronUp,
  Calendar,
  QrCode,
} from 'lucide-react'

import { GeneratedBracket, DrawParticipant, BracketSlot } from '@/core/bracket/types'
import { populateBracketSlots, calculateBracketSize } from '@/core/bracket/bracket-generator'
import { BracketView, BracketRoundDisplay, BracketMatchDisplay } from '@/components/bracket/BracketView'
import { BracketWithDetails } from '@/services/bracket.service'
import {
  previewDrawAction,
  generateEmptyBracketAction,
  saveAndLockBracketAction,
  resetBracketAction,
} from './actions'
import { ManualSlotEditorModal } from './ManualSlotEditorModal'
import { LiveMatchEditModal } from './LiveMatchEditModal'
import { MatchScoreModal, type MatchScoreData } from '@/features/matches/MatchScoreModal'
import { TournamentQrModal } from '@/components/tournaments/TournamentQrModal'

interface DrawManagementPanelProps {
  tournament: {
    id: string
    name: string
    slug: string
    status: string
    sportType?: string
    category?: string
    logoUrl?: string | null
  }
  registeredTeams?: DrawParticipant[]
  registeredTeamsCount: number
  existingBracket: BracketWithDetails | null
  detectedGroups: {
    groupKey: string
    groupName: string
    teams: { id: string; name: string }[]
  }[]
}

export function DrawManagementPanel({
  tournament,
  registeredTeams = [],
  registeredTeamsCount,
  existingBracket,
  detectedGroups,
}: DrawManagementPanelProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [loadingAction, setLoadingAction] = useState<
    'GENERATE' | 'SHUFFLE' | 'LOCK' | 'RESET' | null
  >(null)

  // Selection state: tim mana saja yang dipilih untuk dimasukkan ke bagan
  const [selectedTeamIds, setSelectedTeamIds] = useState<string[]>(() =>
    registeredTeams.map((t) => t.id)
  )
  const [selectedPreset, setSelectedPreset] = useState<string>('ALL')
  const [isChecklistOpen, setIsChecklistOpen] = useState(false)
  const [teamSearchQuery, setTeamSearchQuery] = useState('')

  // Constraints state (fokus pemisahan tim satu grup / klub)
  const [separateSameGroup, setSeparateSameGroup] = useState(true)
  const [separateFirstRound, setSeparateFirstRound] = useState(true)
  const [showQrModal, setShowQrModal] = useState(false)

  // Status & preview state
  const [previewBracket, setPreviewBracket] = useState<GeneratedBracket | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [warnings, setWarnings] = useState<string[]>([])
  const [isConfirmingReset, setIsConfirmingReset] = useState(false)

  // Modals state
  const [isManualModalOpen, setIsManualModalOpen] = useState(false)
  const [isLiveEditModalOpen, setIsLiveEditModalOpen] = useState(false)
  const [activeMatchForScore, setActiveMatchForScore] = useState<MatchScoreData | null>(null)

  const isLocked = Boolean(existingBracket)

  const handleMatchClick = (matchDisplay: BracketMatchDisplay) => {
    if (!existingBracket || matchDisplay.isBye) return
    const dbMatch = existingBracket.matches.find(
      (m) => m.id === matchDisplay.id || m.matchNumber === matchDisplay.matchNumber
    )
    if (!dbMatch) return

    setActiveMatchForScore({
      id: dbMatch.id,
      matchNumber: dbMatch.matchNumber,
      round: dbMatch.round,
      roundName: matchDisplay.roundName,
      homeTeamId: dbMatch.homeTeamId,
      awayTeamId: dbMatch.awayTeamId,
      homeTeamName: dbMatch.homeTeam?.team?.name || null,
      awayTeamName: dbMatch.awayTeam?.team?.name || null,
      homeSetsWon: dbMatch.homeSetsWon,
      awaySetsWon: dbMatch.awaySetsWon,
      status: dbMatch.status,
      isBye: dbMatch.isBye,
      winnerTeamId: dbMatch.winnerTeamId,
      scores: dbMatch.scores || [],
    })
  }

  // Parameter kalkulasi ukuran bagan berdasarkan jumlah tim terpilih
  const selectedCount = selectedTeamIds.length
  const calculatedBracketSize = calculateBracketSize(selectedCount >= 2 ? selectedCount : 2)
  const calculatedByes = calculatedBracketSize - selectedCount

  // Filter tim terdaftar berdasarkan search
  const filteredTeams = registeredTeams.filter(
    (t) =>
      t.name.toLowerCase().includes(teamSearchQuery.toLowerCase()) ||
      (t.clubName && t.clubName.toLowerCase().includes(teamSearchQuery.toLowerCase()))
  )

  // Format database bracket menjadi format BracketRoundDisplay untuk BracketView
  const databaseRounds: BracketRoundDisplay[] = existingBracket
    ? buildRoundsFromDatabaseMatches(existingBracket.matches)
    : []

  // Format preview in-memory bracket
  const previewRounds: BracketRoundDisplay[] = previewBracket
    ? previewBracket.rounds.map((r) => ({
        roundNumber: r.roundNumber,
        roundName: r.roundName,
        matches: r.matches.map((m) => ({
          matchNumber: m.matchNumber,
          round: m.round,
          roundName: m.roundName,
          position: m.position,
          homeTeamName: m.homeTeam?.name || null,
          awayTeamName: m.awayTeam?.name || null,
          homeTeamRegion: m.homeTeam?.region || null,
          awayTeamRegion: m.awayTeam?.region || null,
          homeSetsWon: undefined,
          awaySetsWon: undefined,
          isBye: m.isBye,
          winnerName: m.winnerTeam?.name || null,
          isWinnerHome: Boolean(m.isBye && m.winnerTeam?.name === m.homeTeam?.name),
          isWinnerAway: Boolean(m.isBye && m.winnerTeam?.name === m.awayTeam?.name),
          status: m.isBye ? 'COMPLETED' : 'SCHEDULED',
        })),
      }))
    : []

  const activeRounds = isLocked ? databaseRounds : previewRounds

  // Preset Pemilihan Tim Dropdown
  const handlePresetDropdownChange = (value: string) => {
    setSelectedPreset(value)
    if (value === 'ALL') {
      setSelectedTeamIds(registeredTeams.map((t) => t.id))
    } else if (value === 'PAID_ONLY') {
      setSelectedTeamIds(
        registeredTeams
          .filter((t) => t.paymentStatus === 'PAID' || t.paymentStatus === 'WAIVED')
          .map((t) => t.id)
      )
    } else if (value === '16') {
      setSelectedTeamIds(registeredTeams.slice(0, 16).map((t) => t.id))
    } else if (value === '8') {
      setSelectedTeamIds(registeredTeams.slice(0, 8).map((t) => t.id))
    } else if (value === '4') {
      setSelectedTeamIds(registeredTeams.slice(0, 4).map((t) => t.id))
    }
  }

  const handleSelectAll = () => {
    setSelectedPreset('ALL')
    setSelectedTeamIds(registeredTeams.map((t) => t.id))
  }

  const handleClearSelection = () => {
    setSelectedPreset('CUSTOM')
    setSelectedTeamIds([])
  }

  const handleToggleTeam = (id: string) => {
    setSelectedTeamIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      if (next.length === registeredTeams.length) {
        setSelectedPreset('ALL')
      } else if (next.length === 16 && registeredTeams.length >= 16) {
        setSelectedPreset('16')
      } else if (next.length === 8 && registeredTeams.length >= 8) {
        setSelectedPreset('8')
      } else if (next.length === 4 && registeredTeams.length >= 4) {
        setSelectedPreset('4')
      } else {
        setSelectedPreset('CUSTOM')
      }
      return next
    })
  }

  // 1. Handler Buat Kerangka Bagan (Hanya topology & slot BYE, tim belum diisi)
  function handleGenerateEmpty() {
    if (selectedCount < 2) {
      setErrorMessage('Pilih minimal 2 tim peserta untuk menghasilkan bagan.')
      return
    }

    setErrorMessage(null)
    setSuccessMessage(null)
    setWarnings([])
    setLoadingAction('GENERATE')

    startTransition(async () => {
      try {
        const res = await generateEmptyBracketAction(selectedCount)
        if (!res.success || !res.bracket) {
          setErrorMessage(res.error || 'Gagal menghasilkan kerangka bagan.')
          return
        }

        setPreviewBracket(res.bracket)
        setSuccessMessage(
          `Kerangka bagan (${res.bracket.bracketSize} slot, ${res.bracket.totalByes} BYE) berhasil dibuat! Anda dapat mengacak tim atau mengisi manual per slot.`
        )
      } finally {
        setLoadingAction(null)
      }
    })
  }

  // 2. Handler Acak Tim Otomatis (Hanya mengacak posisi tim ke dalam slot bagan)
  function handleShuffleTeams() {
    if (selectedCount < 2) {
      setErrorMessage('Pilih minimal 2 tim peserta untuk diacak ke dalam bagan.')
      return
    }

    setErrorMessage(null)
    setSuccessMessage(null)
    setWarnings([])
    setLoadingAction('SHUFFLE')

    startTransition(async () => {
      try {
        const res = await previewDrawAction(
          tournament.id,
          {
            separateSameGroup,
            separateFirstRound,
            respectSeeds: false,
          },
          selectedTeamIds
        )

        if (!res.success || !res.bracket) {
          setErrorMessage(res.error || 'Gagal mengacak tim ke dalam bagan.')
          return
        }

        setPreviewBracket(res.bracket)
        if (res.warnings && res.warnings.length > 0) {
          setWarnings(res.warnings)
        }
        setSuccessMessage('Tim peserta berhasil diacak ke dalam slot bagan!')
      } finally {
        setLoadingAction(null)
      }
    })
  }

  // 3. Handler Simpan Perubahan Slot Manual (dari ManualSlotEditorModal)
  function handleSaveManualSlots(updatedSlots: BracketSlot[]) {
    if (!previewBracket) return

    const copy: GeneratedBracket = JSON.parse(JSON.stringify(previewBracket))
    copy.slots = updatedSlots

    populateBracketSlots(copy.bracketSize, copy.slots, copy.rounds, copy.matches)

    setPreviewBracket(copy)
    setSuccessMessage('Susunan tim manual berhasil diperbarui pada bagan!')
  }

  // 4. Handler Kunci Bagan (Simpan ke Database)
  function handleLock() {
    if (!previewBracket) return

    setErrorMessage(null)
    setSuccessMessage(null)
    setLoadingAction('LOCK')

    startTransition(async () => {
      try {
        const res = await saveAndLockBracketAction(tournament.id, previewBracket)

        if (!res.success) {
          setErrorMessage(res.error || 'Gagal mengunci bagan.')
          return
        }

        setSuccessMessage('Bagan berhasil dikunci dan resmi diterbitkan untuk turnamen ini!')
        setPreviewBracket(null)
        router.refresh()
      } finally {
        setLoadingAction(null)
      }
    })
  }

  // 5. Handler Reset Bagan
  function handleReset() {
    setErrorMessage(null)
    setSuccessMessage(null)
    setIsConfirmingReset(false)
    setLoadingAction('RESET')

    startTransition(async () => {
      try {
        const res = await resetBracketAction(tournament.id)
        if (!res.success) {
          setErrorMessage(res.error || 'Gagal mereset bagan.')
          return
        }

        setSuccessMessage('Bagan berhasil dibuka kunci dan dikembalikan ke status belum diundi.')
        router.refresh()
      } finally {
        setLoadingAction(null)
      }
    })
  }

  return (
    <div className="space-y-6">
      {/* 1. TOP STATUS BANNER (Status Turnamen & Notifikasi) */}
      <div className="rounded-base border-3 border-black bg-white p-5 shadow-[4px_4px_0px_0px_#000]">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span
              className={`rounded-base border-2 border-black px-2.5 py-0.5 font-heading text-xs font-black uppercase ${
                isLocked ? 'bg-[#D4F5C4] text-black' : 'bg-[#FFF3B0] text-black'
              }`}
            >
              {isLocked ? '🔒 BAGAN DIKUNCI (RESMI)' : '🎲 MODE PENGUNDIAN & INPUT BAGAN'}
            </span>
            <span className="font-body text-xs font-bold text-gray-500">
              {registeredTeamsCount} Tim Terdaftar di Turnamen
            </span>
          </div>
          <h2 className="font-heading text-xl sm:text-2xl font-black text-black tracking-tight">
            PENGUNDIAN & BAGAN PERTANDINGAN
          </h2>
          <p className="font-body text-xs sm:text-sm text-gray-600">
            {isLocked
              ? 'Bagan pertandingan telah resmi diterbitkan. Anda dapat mengoreksi tim secara langsung pada bagan atau membukanya kembali jika diperlukan.'
              : 'Pilih tim peserta di border bawah, tentukan aturan pengacakan, lalu gunakan tombol kontrol di atas bagan untuk membuat atau mengacak tim secara langsung.'}
          </p>
        </div>

        {/* Notifications */}
        {errorMessage && (
          <div className="mt-4 rounded-base border-2 border-black bg-[#FFD6E0] p-3 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] flex items-center gap-2">
            <AlertTriangle size={18} className="text-red-600 shrink-0" />
            <p>{errorMessage}</p>
          </div>
        )}

        {successMessage && (
          <div className="mt-4 rounded-base border-2 border-black bg-[#D4F5C4] p-3 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] flex items-center gap-2">
            <CheckCircle2 size={18} className="text-green-700 shrink-0" />
            <p>{successMessage}</p>
          </div>
        )}

        {warnings.length > 0 && (
          <div className="mt-4 rounded-base border-2 border-black bg-[#FFF3B0] p-3 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] space-y-1">
            {warnings.map((w, i) => (
              <p key={i} className="flex items-center gap-2">
                <Sparkles size={14} className="shrink-0" /> {w}
              </p>
            ))}
          </div>
        )}
      </div>

      {/* 2. DROPDOWN PILIH TIM & PARAMETER BAGAN (DI BORDER ATAS) */}
      {!isLocked && (
        <div className="rounded-base border-3 border-black bg-white p-4 sm:p-5 shadow-[4px_4px_0px_0px_#000] space-y-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b-2 border-black/20 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="size-9 rounded-base border-2 border-black bg-[#FEF08A] flex items-center justify-center font-heading font-black text-sm shadow-[2px_2px_0px_0px_#000]">
                👥
              </div>
              <div>
                <h3 className="font-heading text-xs sm:text-sm font-black uppercase text-black">
                  PILIH TIM PESERTA & JUMLAH TIM BAGAN
                </h3>
                <p className="font-body text-[11px] text-gray-500">
                  Gunakan dropdown ini untuk memilih tim. Parameter ukuran bagan dan BYE akan menyesuaikan otomatis.
                </p>
              </div>
            </div>

            {/* Dropdown Pemilihan Tim di Border Paling Atas */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full md:w-auto">
              <label className="font-heading text-xs font-black uppercase text-black shrink-0">
                Pilih Tim:
              </label>
              <select
                value={selectedPreset}
                onChange={(e) => handlePresetDropdownChange(e.target.value)}
                className="w-full sm:w-auto min-w-[240px] rounded-base border-2 border-black bg-[#FEF08A] px-3 py-2 font-heading text-xs font-black text-black shadow-[2px_2px_0px_0px_#000] focus:outline-none cursor-pointer hover:bg-[#FDE047] transition-all"
              >
                <option value="ALL">Semua Tim ({registeredTeams.length} Tim Terdaftar)</option>
                {registeredTeams.some((t) => t.paymentStatus === 'PAID' || t.paymentStatus === 'WAIVED') && (
                  <option value="PAID_ONLY">
                    Hanya Tim Lunas ({registeredTeams.filter((t) => t.paymentStatus === 'PAID' || t.paymentStatus === 'WAIVED').length} Tim)
                  </option>
                )}
                {registeredTeams.length >= 16 && <option value="16">Preset 16 Tim Teratas</option>}
                {registeredTeams.length >= 8 && <option value="8">Preset 8 Tim Teratas</option>}
                {registeredTeams.length >= 4 && <option value="4">Preset 4 Tim Teratas</option>}
                <option value="CUSTOM">Kustom ({selectedCount} Tim Terpilih)</option>
              </select>
            </div>
          </div>

          {/* Parameter Live Summary Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-base border-2 border-black bg-[#FFF3B0]/60 p-3 shadow-[2px_2px_0px_0px_#000]">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="font-heading text-[11px] sm:text-xs font-black uppercase text-black">
                PARAMETER AKTIF:
              </span>
              <span className="rounded-base border-2 border-black bg-white px-2.5 py-0.5 font-heading text-xs font-black text-black shadow-[1px_1px_0px_0px_#000]">
                👥 {selectedCount} Tim Terpilih
              </span>
              <span className="rounded-base border-2 border-black bg-black px-2.5 py-0.5 font-heading text-xs font-black text-white">
                🏟️ {calculatedBracketSize} Slot ({calculatedByes} BYE)
              </span>
            </div>
            <div className="font-body text-[11px] sm:text-xs text-gray-700 font-semibold">
              {calculatedByes > 0
                ? `${calculatedByes} tim unggulan lolos langsung ke Babak 2.`
                : 'Bagan penuh tanpa BYE (seluruh tim di Babak 1).'}
            </div>
          </div>

          {/* Accordion Toggle Checklist Tim Manual */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setIsChecklistOpen(!isChecklistOpen)}
                className="w-full sm:w-auto inline-flex items-center justify-between sm:justify-start gap-1.5 rounded-base border-2 border-black bg-white px-3 py-2 font-heading text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-gray-100 cursor-pointer transition-all"
              >
                <div className="flex items-center gap-1.5">
                  {isChecklistOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  <span>{isChecklistOpen ? 'Tutup Rincian Checklist Tim' : 'Buka Checklist & Cari Tim Manual'}</span>
                </div>
                <span className="text-[10px] text-gray-600 font-bold ml-1">({selectedCount}/{registeredTeams.length})</span>
              </button>

              {isChecklistOpen && (
                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <button
                    type="button"
                    onClick={handleSelectAll}
                    className="rounded-base border border-black bg-gray-100 px-2.5 py-1 font-heading text-[10px] font-bold uppercase hover:bg-gray-200 cursor-pointer"
                  >
                    Pilih Semua
                  </button>
                  <button
                    type="button"
                    onClick={handleClearSelection}
                    className="rounded-base border border-black bg-white px-2.5 py-1 font-heading text-[10px] font-bold uppercase text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    Kosongkan
                  </button>
                </div>
              )}
            </div>

            {isChecklistOpen && (
              <div className="mt-3 space-y-3 pt-3 border-t border-black/15">
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input
                    type="text"
                    placeholder="Cari nama tim atau klub..."
                    value={teamSearchQuery}
                    onChange={(e) => setTeamSearchQuery(e.target.value)}
                    className="w-full rounded-base border-2 border-black bg-white pl-9 pr-3 py-2 font-heading text-xs text-black placeholder:text-gray-400 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 max-h-56 overflow-y-auto p-1">
                  {filteredTeams.map((team) => {
                    const isChecked = selectedTeamIds.includes(team.id)
                    return (
                      <div
                        key={team.id}
                        onClick={() => handleToggleTeam(team.id)}
                        className={`flex items-center justify-between rounded-base border-2 border-black p-2.5 cursor-pointer transition-all select-none ${
                          isChecked
                            ? 'bg-[#D4F5C4]/70 shadow-[2px_2px_0px_0px_#000]'
                            : 'bg-white hover:bg-gray-50 opacity-70'
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <div className="flex items-center gap-1.5">
                            <p className="font-heading text-xs font-black text-black truncate">
                              {team.name}
                            </p>
                            {team.paymentStatus && (
                              <span
                                className={`text-[9px] font-bold px-1 rounded-xs uppercase shrink-0 ${
                                  team.paymentStatus === 'PAID' || team.paymentStatus === 'WAIVED'
                                    ? 'bg-green-100 text-green-800'
                                    : team.paymentStatus === 'PENDING_VERIFICATION'
                                    ? 'bg-orange-100 text-orange-800'
                                    : 'bg-red-100 text-red-800'
                                }`}
                              >
                                {team.paymentStatus === 'PAID'
                                  ? 'Lunas'
                                  : team.paymentStatus === 'WAIVED'
                                  ? 'Bebas'
                                  : team.paymentStatus === 'PENDING_VERIFICATION'
                                  ? 'Verif'
                                  : 'Belum'}
                              </span>
                            )}
                          </div>
                          <p className="font-body text-[10px] text-gray-500 truncate">
                            {team.clubName || team.region || 'Tim Independen'}
                          </p>
                        </div>
                        {isChecked ? (
                          <CheckSquare size={16} className="text-black shrink-0 fill-green-400" />
                        ) : (
                          <Square size={16} className="text-gray-400 shrink-0" />
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. BATASAN & ATURAN PENGACAKAN OTOMATIS (CONSTRAINTS) */}
      {!isLocked && (
        <div className="rounded-base border-2 border-black bg-white p-4 shadow-[3px_3px_0px_0px_#000] space-y-3">
          <div className="flex items-center gap-2">
            <Shield size={16} className="text-black" />
            <h3 className="font-heading text-xs font-black uppercase tracking-wider text-black">
              BATASAN & ATURAN PENGACAKAN OTOMATIS (CONSTRAINTS)
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Constraint 1: Pisah Pool Sisi Bagan */}
            <label className="flex items-start gap-2.5 rounded-base border-2 border-black bg-[#E8D5FF]/30 p-3 shadow-[2px_2px_0px_0px_#000] cursor-pointer hover:bg-[#E8D5FF]/50 transition-colors">
              <input
                type="checkbox"
                checked={separateSameGroup}
                onChange={(e) => setSeparateSameGroup(e.target.checked)}
                className="mt-0.5 size-4 rounded-sm border-2 border-black accent-black"
              />
              <div className="min-w-0">
                <span className="block font-heading text-xs font-bold text-black">
                  Pisah Pool Tim Se-Grup / Afiliasi
                </span>
                <span className="block font-body text-[11px] text-gray-600 leading-snug mt-0.5">
                  Tim satu grup (cth: <em>Gresvo A & Gresvo B</em>) otomatis dipisah ke Pool Atas vs Bawah agar tidak saling gugur sebelum Final.
                </span>
              </div>
            </label>

            {/* Constraint 2: Cegah Pertemuan Babak 1 */}
            <label className="flex items-start gap-2.5 rounded-base border-2 border-black bg-[#D4F5C4]/30 p-3 shadow-[2px_2px_0px_0px_#000] cursor-pointer hover:bg-[#D4F5C4]/50 transition-colors">
              <input
                type="checkbox"
                checked={separateFirstRound}
                onChange={(e) => setSeparateFirstRound(e.target.checked)}
                className="mt-0.5 size-4 rounded-sm border-2 border-black accent-black"
              />
              <div className="min-w-0">
                <span className="block font-heading text-xs font-bold text-black">
                  Cegah Pertemuan di Babak 1
                </span>
                <span className="block font-body text-[11px] text-gray-600 leading-snug mt-0.5">
                  Menjamin tidak ada dua tim dari afiliasi yang sama langsung berhadapan di babak pembuka.
                </span>
              </div>
            </label>
          </div>

          {/* Group Afiliasi Info Tag */}
          {detectedGroups.length > 0 && (
            <div className="rounded-base border border-black bg-gray-50 p-2.5 text-xs font-body text-gray-700 flex items-center gap-2">
              <Sparkles size={16} className="text-black shrink-0" />
              <span>
                <strong>{detectedGroups.length} grup/afiliasi multi-tim terdeteksi:</strong>{' '}
                {detectedGroups
                  .map((g) => `${g.groupName} (${g.teams.map((t) => t.name).join(', ')})`)
                  .join(' • ')}
              </span>
            </div>
          )}
        </div>
      )}

      {/* 4. TOOLBAR AKSI BAGAN (TERSTRUKTUR RAPI SESUAI STATUS KERANGKA) */}
      <div className="rounded-base border-3 border-black bg-white p-4 sm:p-5 shadow-[4px_4px_0px_0px_#000] space-y-3">
        {/* Sub-header info toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b-2 border-black/15 pb-2.5">
          <div className="flex items-center gap-2">
            <span className="rounded-base border-2 border-black bg-[#FEF08A] px-2 py-0.5 font-heading text-[10px] font-black uppercase text-black shadow-[1px_1px_0px_0px_#000]">
              ⚡ KONTROL BAGAN
            </span>
            <span className="font-heading text-xs font-black uppercase text-black">
              {isLocked
                ? 'BAGAN TERKUNCI RESMI'
                : previewBracket
                ? `KERANGKA AKTIF (${previewBracket.bracketSize} SLOT • ${previewBracket.totalByes} BYE)`
                : 'KERANGKA BAGAN BELUM DIBUAT'}
            </span>
          </div>

          {!isLocked && previewBracket && (
            <div className="font-body text-xs font-semibold text-gray-600 flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-green-500 inline-block shrink-0" />
              <span>Kerangka siap: Silakan atur/acak tim di bawah, lalu kunci jika sudah final.</span>
            </div>
          )}
        </div>

        {/* Baris Tombol Aksi yang Terstruktur */}
        <div>
          {!isLocked ? (
            !previewBracket ? (
              /* TAHAP 1: Belum Ada Kerangka -> Tampilan Minimalis & Terfokus */
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <p className="font-body text-xs text-gray-600">
                  {selectedCount} tim terpilih. Klik salah satu tombol untuk membuat kerangka bagan:
                </p>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={handleGenerateEmpty}
                    disabled={isPending || selectedCount < 2}
                    className="w-full sm:w-auto justify-center inline-flex min-h-[44px] items-center gap-2 rounded-base border-2 border-black bg-[#BAE6FD] px-5 py-2 font-heading text-xs font-black uppercase tracking-wider text-black shadow-[3px_3px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-50 cursor-pointer transition-all"
                  >
                    {loadingAction === 'GENERATE' ? (
                      <>
                        <Loader2 size={16} className="animate-spin text-black" />
                        <span>Membuat Kerangka...</span>
                      </>
                    ) : (
                      <>
                        <Layers size={16} />
                        <span>Buat Kerangka Kosong ({selectedCount} Tim)</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleShuffleTeams}
                    disabled={isPending || selectedCount < 2}
                    className="w-full sm:w-auto justify-center inline-flex min-h-[44px] items-center gap-2 rounded-base border-2 border-black bg-[#FFF3B0] px-5 py-2 font-heading text-xs font-black uppercase tracking-wider text-black shadow-[3px_3px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-50 cursor-pointer transition-all"
                  >
                    {loadingAction === 'SHUFFLE' ? (
                      <>
                        <Loader2 size={16} className="animate-spin text-black" />
                        <span>Mengacak Tim...</span>
                      </>
                    ) : (
                      <>
                        <Shuffle size={16} />
                        <span>Acak & Buat Bagan Langsung</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              /* TAHAP 2: Kerangka Sudah Ada -> Dikelompokkan Rapi: Atur Tim (Kiri) vs Terbitkan (Kanan) */
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 sm:gap-4">
                {/* Grup Kiri: Pengaturan Posisi Tim */}
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full lg:w-auto">
                  <span className="col-span-2 font-heading text-[11px] font-black uppercase text-gray-500 hidden lg:inline">
                    Atur Tim:
                  </span>

                  {/* Tombol Acak Tim */}
                  <button
                    type="button"
                    onClick={handleShuffleTeams}
                    disabled={isPending || selectedCount < 2}
                    className="col-span-1 justify-center inline-flex min-h-[42px] items-center gap-1.5 rounded-base border-2 border-black bg-[#FFF3B0] px-3 sm:px-4 py-2 font-heading text-xs font-black uppercase tracking-wider text-black shadow-[2px_2px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-50 cursor-pointer transition-all"
                    title="Kocok ulang penempatan tim dalam slot bagan"
                  >
                    {loadingAction === 'SHUFFLE' ? (
                      <>
                        <Loader2 size={15} className="animate-spin text-black" />
                        <span>Mengacak...</span>
                      </>
                    ) : (
                      <>
                        <Shuffle size={15} />
                        <span>Acak Tim (Kocok Ulang)</span>
                      </>
                    )}
                  </button>

                  {/* Tombol Input Manual */}
                  <button
                    type="button"
                    onClick={() => setIsManualModalOpen(true)}
                    disabled={isPending}
                    className="col-span-1 justify-center inline-flex min-h-[42px] items-center gap-1.5 rounded-base border-2 border-black bg-[#E8D5FF] px-3 sm:px-4 py-2 font-heading text-xs font-black uppercase tracking-wider text-black shadow-[2px_2px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-50 cursor-pointer transition-all"
                    title="Ketik nama tim atau ubah per slot"
                  >
                    <Edit3 size={15} />
                    <span>Input / Edit Manual</span>
                  </button>

                  {/* Tombol Reset / Kosongkan Slot (Tombol Sekunder Abu-abu) */}
                  <button
                    type="button"
                    onClick={handleGenerateEmpty}
                    disabled={isPending}
                    className="col-span-2 sm:col-auto justify-center inline-flex min-h-[42px] items-center gap-1.5 rounded-base border-2 border-black bg-gray-100 px-3 py-2 font-heading text-xs font-bold uppercase tracking-wider text-gray-700 shadow-[2px_2px_0px_0px_#000] hover:bg-gray-200 active:translate-x-[1px] active:translate-y-[1px] disabled:opacity-50 cursor-pointer transition-all"
                    title="Kosongkan kembali semua nama tim di slot bagan"
                  >
                    <Layers size={14} />
                    <span>Kosongkan Slot</span>
                  </button>
                </div>

                {/* Grup Kanan: Tombol Final Terbitkan Bagan */}
                <div className="flex items-center gap-2 pt-2 lg:pt-0 border-t lg:border-t-0 border-black/10 w-full lg:w-auto">
                  <button
                    type="button"
                    onClick={handleLock}
                    disabled={isPending}
                    className="w-full lg:w-auto inline-flex min-h-[44px] items-center justify-center gap-2 rounded-base border-2 border-black bg-black px-6 py-2.5 font-heading text-xs font-black uppercase tracking-wider text-white shadow-[3px_3px_0px_0px_#000] hover:bg-gray-900 hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-50 cursor-pointer transition-all"
                  >
                    {loadingAction === 'LOCK' ? (
                      <>
                        <Loader2 size={16} className="animate-spin text-white" />
                        <span>Menyimpan Bagan...</span>
                      </>
                    ) : (
                      <>
                        <Lock size={16} />
                        <span>Kunci & Terbitkan Bagan →</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )
          ) : (
            /* BAGAN SUDAH TERKUNCI RESMI */
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <p className="font-body text-xs text-gray-600">
                Bagan telah resmi dikunci dan aktif di halaman turnamen publik.
              </p>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                <Link
                  href={`/admin/tournaments/${tournament.id}/matches`}
                  className="w-full sm:w-auto justify-center inline-flex min-h-[42px] items-center gap-2 rounded-base border-2 border-black bg-[#C8E6FF] px-4 py-2 font-heading text-xs font-black uppercase tracking-wider text-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#B3DCFF] hover:translate-x-[1px] hover:translate-y-[1px] cursor-pointer transition-all"
                >
                  <Calendar size={15} /> Atur Jadwal & Input Skor →
                </Link>

                <button
                  type="button"
                  onClick={() => setShowQrModal(true)}
                  className="w-full sm:w-auto justify-center inline-flex min-h-[42px] items-center gap-2 rounded-base border-2 border-black bg-[#E8D5FF] px-4 py-2 font-heading text-xs font-black uppercase tracking-wider text-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#d8bbfb] hover:translate-x-[1px] hover:translate-y-[1px] cursor-pointer transition-all"
                >
                  <QrCode size={15} /> QR Code Bagan
                </button>

                <button
                  type="button"
                  onClick={() => setIsLiveEditModalOpen(true)}
                  disabled={isPending}
                  className="w-full sm:w-auto justify-center inline-flex min-h-[42px] items-center gap-2 rounded-base border-2 border-black bg-[#FEF08A] px-4 py-2 font-heading text-xs font-black uppercase tracking-wider text-black shadow-[2px_2px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] cursor-pointer transition-all"
                >
                  <Edit3 size={15} /> Edit Tim Manual (Koreksi Slot)
                </button>

                {isConfirmingReset ? (
                  <div className="flex items-center justify-between sm:justify-start gap-2 rounded-base border-2 border-black bg-[#FFD6E0] p-1.5 shadow-[2px_2px_0px_0px_#000]">
                    <span className="font-body text-xs font-bold text-black px-1">
                      Yakin reset?
                    </span>
                    <button
                      onClick={handleReset}
                      disabled={isPending}
                      className="inline-flex items-center gap-1.5 rounded-sm border border-black bg-black px-2.5 py-1 font-heading text-xs font-black uppercase text-white hover:bg-red-700 cursor-pointer disabled:opacity-60"
                    >
                      {loadingAction === 'RESET' && <Loader2 size={12} className="animate-spin text-white" />}
                      <span>Ya, Reset</span>
                    </button>
                    <button
                      onClick={() => setIsConfirmingReset(false)}
                      disabled={isPending}
                      className="rounded-sm border border-black bg-white px-2.5 py-1 font-heading text-xs font-bold uppercase text-black hover:bg-gray-100 cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsConfirmingReset(true)}
                    className="w-full sm:w-auto justify-center inline-flex min-h-[42px] items-center gap-1.5 rounded-base border-2 border-black bg-white px-4 py-2 font-heading text-xs font-bold uppercase tracking-wider text-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#FFD6E0] transition-colors cursor-pointer"
                  >
                    <Unlock size={15} /> Buka Kunci / Reset Bagan
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 5. VISUALISASI BAGAN DENGAN SPINNER BACKDROP OVERLAY */}
      <div className="relative">
        {isPending && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-white/85 backdrop-blur-xs rounded-base border-3 border-black p-6 min-h-[350px]">
            <div className="flex flex-col items-center gap-3 p-6 rounded-base border-3 border-black bg-[#FEF08A] shadow-[5px_5px_0px_0px_#000] text-center max-w-sm">
              <Loader2 size={44} className="animate-spin text-black" />
              <p className="font-heading text-sm font-black uppercase text-black tracking-wider">
                {loadingAction === 'GENERATE' && 'Sedang Membuat Kerangka Bagan...'}
                {loadingAction === 'SHUFFLE' && 'Sedang Mengacak Posisi Tim Peserta...'}
                {loadingAction === 'LOCK' && 'Sedang Menyimpan & Mengunci Bagan...'}
                {loadingAction === 'RESET' && 'Sedang Mereset Bagan Pertandingan...'}
                {!loadingAction && 'Sedang Memproses...'}
              </p>
              <p className="font-body text-xs font-bold text-gray-700">
                Mohon tunggu, bagan sedang diperbarui secara real-time...
              </p>
            </div>
          </div>
        )}

        <BracketView
          tournamentName={tournament.name}
          tournamentLogoUrl={tournament.logoUrl}
          sportType={tournament.sportType}
          category={tournament.category}
          rounds={activeRounds}
          totalTeams={isLocked ? registeredTeamsCount : selectedCount}
          totalByes={isLocked ? existingBracket?.totalByes : calculatedByes}
          isLocked={isLocked}
          onMatchClick={isLocked ? handleMatchClick : undefined}
        />
      </div>

      {/* Modal 1: Input / Edit Slot Tim Manual (Sebelum Dikunci) */}
      {isManualModalOpen && previewBracket && (
        <ManualSlotEditorModal
          isOpen={isManualModalOpen}
          onClose={() => setIsManualModalOpen(false)}
          bracket={previewBracket}
          availableTeams={registeredTeams.filter((t) => selectedTeamIds.includes(t.id))}
          onSaveSlots={handleSaveManualSlots}
        />
      )}

      {/* Modal 2: Koreksi Tim Manual pada Pertandingan Berjalan (Setelah Dikunci) */}
      {isLiveEditModalOpen && existingBracket && (
        <LiveMatchEditModal
          isOpen={isLiveEditModalOpen}
          onClose={() => setIsLiveEditModalOpen(false)}
          tournamentId={tournament.id}
          existingBracket={existingBracket}
          availableTeams={registeredTeams}
        />
      )}

      {/* Modal 3: Input Skor Langsung Saat Match di Bagan Diklik */}
      {activeMatchForScore && (
        <MatchScoreModal
          isOpen={Boolean(activeMatchForScore)}
          onClose={() => setActiveMatchForScore(null)}
          tournamentId={tournament.id}
          match={activeMatchForScore}
        />
      )}

      {/* Modal 4: QR Code Bagan Resmi Turnamen */}
      <TournamentQrModal
        isOpen={showQrModal}
        onClose={() => setShowQrModal(false)}
        tournamentName={tournament.name}
        tournamentSlug={tournament.slug}
        sportType={tournament.sportType}
        category={tournament.category}
        logoUrl={tournament.logoUrl}
        initialTab="bracket"
      />
    </div>
  )
}

/**
 * Helper untuk menyusun data database BracketMatch menjadi array round untuk BracketView
 */
function buildRoundsFromDatabaseMatches(
  matches: BracketWithDetails['matches']
): BracketRoundDisplay[] {
  const roundMap = new Map<number, BracketWithDetails['matches']>()

  for (const m of matches) {
    if (!roundMap.has(m.round)) {
      roundMap.set(m.round, [])
    }
    roundMap.get(m.round)!.push(m)
  }

  const sortedRounds = Array.from(roundMap.keys()).sort((a, b) => a - b)
  const totalRounds = sortedRounds.length

  return sortedRounds.map((rNum) => {
    const roundMatches = roundMap.get(rNum)!
    const distanceToFinal = totalRounds - rNum
    let roundName = `Babak ${rNum}`
    if (distanceToFinal === 0) roundName = 'Final'
    else if (distanceToFinal === 1) roundName = 'Semifinal'
    else if (distanceToFinal === 2) roundName = 'Perempat Final'
    else if (distanceToFinal === 3) roundName = 'Babak 16 Besar'

    return {
      roundNumber: rNum,
      roundName,
      matches: roundMatches.map((m) => ({
        id: m.id,
        matchNumber: m.matchNumber,
        round: m.round,
        roundName,
        position: m.position,
        homeTeamName: m.homeTeam?.team?.name || null,
        awayTeamName: m.awayTeam?.team?.name || null,
        homeTeamRegion: m.homeTeam?.team?.region || null,
        awayTeamRegion: m.awayTeam?.team?.region || null,
        homeSetsWon: m.homeSetsWon,
        awaySetsWon: m.awaySetsWon,
        isBye: m.isBye,
        winnerName: m.winnerTeam?.team?.name || null,
        isWinnerHome: Boolean(m.winnerTeamId && m.winnerTeamId === m.homeTeamId),
        isWinnerAway: Boolean(m.winnerTeamId && m.winnerTeamId === m.awayTeamId),
        status: m.status,
        courtNumber: m.courtNumber,
        scheduledDate: m.scheduledDate,
        scheduledTime: m.scheduledTime,
      })),
    }
  })
}
