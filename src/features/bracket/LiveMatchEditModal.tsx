// src/features/bracket/LiveMatchEditModal.tsx
'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { X, CheckCircle2, AlertTriangle, Edit2, ShieldAlert, Loader2 } from 'lucide-react'
import { BracketWithDetails } from '@/services/bracket.service'
import { DrawParticipant } from '@/core/bracket/types'
import { updateMatchTeamsAction } from './actions'
import { Modal } from '@/components/ui/Modal'

interface LiveMatchEditModalProps {
  isOpen: boolean
  onClose: () => void
  tournamentId: string
  existingBracket: BracketWithDetails
  availableTeams: DrawParticipant[]
}

export function LiveMatchEditModal({
  isOpen,
  onClose,
  tournamentId,
  existingBracket,
  availableTeams,
}: LiveMatchEditModalProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  // Match yang sedang diedit
  const [selectedMatchId, setSelectedMatchId] = useState<string>('')
  const [homeTeamChoice, setHomeTeamChoice] = useState<'SELECT' | 'CUSTOM'>('SELECT')
  const [homeTeamId, setHomeTeamId] = useState<string>('')
  const [homeCustomName, setHomeCustomName] = useState<string>('')

  const [awayTeamChoice, setAwayTeamChoice] = useState<'SELECT' | 'CUSTOM'>('SELECT')
  const [awayTeamId, setAwayTeamId] = useState<string>('')
  const [awayCustomName, setAwayCustomName] = useState<string>('')

  if (!isOpen || !existingBracket) return null

  // Daftar match Babak 1 (yang dapat diedit timnya)
  const round1Matches = existingBracket.matches.filter((m) => m.round === 1)

  const activeMatch = existingBracket.matches.find((m) => m.id === selectedMatchId)

  const handleSelectMatch = (matchId: string) => {
    setSelectedMatchId(matchId)
    setErrorMessage(null)
    setSuccessMessage(null)

    const match = existingBracket.matches.find((m) => m.id === matchId)
    if (match) {
      setHomeTeamChoice('SELECT')
      setHomeTeamId(match.homeTeamId || '')
      setHomeCustomName('')

      setAwayTeamChoice('SELECT')
      setAwayTeamId(match.awayTeamId || '')
      setAwayCustomName('')
    }
  }

  const handleSaveMatch = () => {
    if (!selectedMatchId) return
    setErrorMessage(null)
    setSuccessMessage(null)

    startTransition(async () => {
      const homeInput =
        homeTeamChoice === 'CUSTOM'
          ? { customName: homeCustomName }
          : { teamId: homeTeamId }

      const awayInput =
        awayTeamChoice === 'CUSTOM'
          ? { customName: awayCustomName }
          : { teamId: awayTeamId }

      const res = await updateMatchTeamsAction(
        tournamentId,
        selectedMatchId,
        homeInput,
        awayInput
      )

      if (!res.success) {
        setErrorMessage(res.error || 'Gagal memperbarui tim pertandingan.')
        return
      }

      setSuccessMessage('Tim pertandingan berhasil diperbarui!')
      router.refresh()
    })
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div
        className="relative flex max-h-[95vh] sm:max-h-[90vh] w-full max-w-3xl flex-col rounded-base border-3 border-black bg-white shadow-[4px_4px_0px_0px_#000] sm:shadow-[6px_6px_0px_0px_#000] cursor-auto select-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b-3 border-black bg-[#E8D5FF] p-3.5 sm:p-4 sm:px-6">
          <div className="space-y-0.5 min-w-0 pr-2">
            <span className="font-heading text-[10px] font-black uppercase tracking-wider text-black/70">
              KOREKSI KONDISI DI LAPANGAN / TURNAMEN AKTIF
            </span>
            <h2 className="font-heading text-base sm:text-xl font-black uppercase text-black flex items-center gap-2 truncate">
              <Edit2 size={18} className="shrink-0" /> EDIT TIM PERTANDINGAN (BAGAN BERJALAN)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-8 shrink-0 items-center justify-center rounded-base border-2 border-black bg-white shadow-[2px_2px_0px_0px_#000] hover:bg-gray-100 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Warning Banner */}
        <div className="border-b-2 border-black bg-[#FFF3B0] px-3 py-2 sm:px-6 flex items-center gap-2 text-[11px] sm:text-xs font-body text-black">
          <ShieldAlert size={16} className="shrink-0 text-black" />
          <span>
            Gunakan fitur ini jika ada tim pengganti di lapangan atau jika bagan dikocok manual dan ingin memasukkan nama tim ke dalam sistem.
          </span>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-6 space-y-4 sm:space-y-5">
          {/* 1. Pilih Pertandingan yang Ingin Dikoreksi */}
          <div>
            <label className="block font-heading text-xs font-black uppercase text-black mb-1.5">
              1. Pilih Nomor Pertandingan:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-44 overflow-y-auto p-1">
              {round1Matches.map((m) => {
                const isSelected = m.id === selectedMatchId
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleSelectMatch(m.id)}
                    className={`rounded-base border-2 border-black p-2 text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#FEF08A] shadow-[3px_3px_0px_0px_#000]'
                        : 'bg-white hover:bg-gray-50 shadow-[1px_1px_0px_0px_#000]'
                    }`}
                  >
                    <div className="font-heading text-xs font-black uppercase">
                      Match #{m.matchNumber}
                    </div>
                    <div className="font-body text-[10px] text-gray-600 truncate mt-0.5">
                      {m.homeTeam?.team?.name || (m.isBye ? 'BYE' : 'Kosong')} vs{' '}
                      {m.awayTeam?.team?.name || (m.isBye ? 'BYE' : 'Kosong')}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 2. Form Edit Match Terpilih */}
          {activeMatch ? (
            <div className="rounded-base border-2 border-black bg-gray-50 p-4 space-y-4">
              <div className="border-b border-black/20 pb-2">
                <span className="font-heading text-sm font-black uppercase text-black">
                  Mengedit Match #{activeMatch.matchNumber} (Babak 1)
                </span>
              </div>

              {/* Home Team Slot */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="font-heading text-xs font-bold uppercase text-black">
                    Tim Home (Atas):
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setHomeTeamChoice('SELECT')}
                      className={`rounded-sm px-2 py-0.5 font-heading text-[10px] font-bold uppercase ${
                        homeTeamChoice === 'SELECT'
                          ? 'bg-black text-white'
                          : 'bg-gray-200 text-black'
                      }`}
                    >
                      Pilih Terdaftar
                    </button>
                    <button
                      type="button"
                      onClick={() => setHomeTeamChoice('CUSTOM')}
                      className={`rounded-sm px-2 py-0.5 font-heading text-[10px] font-bold uppercase ${
                        homeTeamChoice === 'CUSTOM'
                          ? 'bg-black text-white'
                          : 'bg-gray-200 text-black'
                      }`}
                    >
                      Ketik Manual
                    </button>
                  </div>
                </div>

                {homeTeamChoice === 'SELECT' ? (
                  <select
                    value={homeTeamId}
                    onChange={(e) => setHomeTeamId(e.target.value)}
                    className="w-full rounded-base border-2 border-black bg-white px-3 py-2 font-heading text-xs font-bold text-black shadow-[1px_1px_0px_0px_#000]"
                  >
                    <option value="">-- Kosongkan Slot --</option>
                    {availableTeams.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} {t.clubName ? `(${t.clubName})` : ''}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    placeholder="Ketik nama tim manual..."
                    value={homeCustomName}
                    onChange={(e) => setHomeCustomName(e.target.value)}
                    className="w-full rounded-base border-2 border-black bg-white px-3 py-2 font-heading text-xs font-bold text-black shadow-[1px_1px_0px_0px_#000]"
                  />
                )}
              </div>

              {/* Away Team Slot */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="font-heading text-xs font-bold uppercase text-black">
                    Tim Away (Bawah):
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setAwayTeamChoice('SELECT')}
                      className={`rounded-sm px-2 py-0.5 font-heading text-[10px] font-bold uppercase ${
                        awayTeamChoice === 'SELECT'
                          ? 'bg-black text-white'
                          : 'bg-gray-200 text-black'
                      }`}
                    >
                      Pilih Terdaftar
                    </button>
                    <button
                      type="button"
                      onClick={() => setAwayTeamChoice('CUSTOM')}
                      className={`rounded-sm px-2 py-0.5 font-heading text-[10px] font-bold uppercase ${
                        awayTeamChoice === 'CUSTOM'
                          ? 'bg-black text-white'
                          : 'bg-gray-200 text-black'
                      }`}
                    >
                      Ketik Manual
                    </button>
                  </div>
                </div>

                {awayTeamChoice === 'SELECT' ? (
                  <select
                    value={awayTeamId}
                    onChange={(e) => setAwayTeamId(e.target.value)}
                    className="w-full rounded-base border-2 border-black bg-white px-3 py-2 font-heading text-xs font-bold text-black shadow-[1px_1px_0px_0px_#000]"
                  >
                    <option value="">-- Kosongkan Slot --</option>
                    {availableTeams.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} {t.clubName ? `(${t.clubName})` : ''}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    placeholder="Ketik nama tim manual..."
                    value={awayCustomName}
                    onChange={(e) => setAwayCustomName(e.target.value)}
                    className="w-full rounded-base border-2 border-black bg-white px-3 py-2 font-heading text-xs font-bold text-black shadow-[1px_1px_0px_0px_#000]"
                  />
                )}
              </div>

              {/* Notifications */}
              {errorMessage && (
                <div className="rounded-base border border-black bg-red-100 p-2 text-xs font-bold text-red-700 flex items-center gap-1.5">
                  <AlertTriangle size={14} /> {errorMessage}
                </div>
              )}
              {successMessage && (
                <div className="rounded-base border border-black bg-green-100 p-2 text-xs font-bold text-green-700 flex items-center gap-1.5">
                  <CheckCircle2 size={14} /> {successMessage}
                </div>
              )}

              {/* Action Button */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleSaveMatch}
                  disabled={isPending}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-base border-2 border-black bg-[#FEF08A] py-2.5 font-heading text-xs font-black uppercase tracking-wider text-black shadow-[2px_2px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] active:shadow-none disabled:opacity-50 cursor-pointer"
                >
                  {isPending ? (
                    <>
                      <Loader2 size={16} className="animate-spin text-black" />
                      <span>Menyimpan Perubahan...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={16} />
                      <span>Simpan Tim Match Ini</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-base border-2 border-dashed border-gray-400 p-6 text-center font-body text-xs text-gray-500">
              Pilih salah satu nomor pertandingan di atas untuk mengoreksi timnya.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t-3 border-black bg-white p-4 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-base border-2 border-black bg-white px-5 py-2 font-heading text-xs font-bold uppercase tracking-wider text-black shadow-[2px_2px_0px_0px_#000] hover:bg-gray-100 cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </Modal>
  )
}
