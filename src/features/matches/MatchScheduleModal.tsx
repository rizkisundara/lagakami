// src/features/matches/MatchScheduleModal.tsx
'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { X, Calendar, Clock, MapPin, Loader2, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { updateMatchScheduleAction } from './actions'
import { Modal } from '@/components/ui/Modal'

export interface MatchForSchedule {
  id: string
  matchNumber: number
  round: number
  roundName: string
  homeTeamName: string | null
  awayTeamName: string | null
  courtNumber: number | null
  scheduledDate: Date | string | null
  scheduledTime: string | null
  estimatedDurationMinutes?: number | null
}

interface MatchScheduleModalProps {
  isOpen: boolean
  onClose: () => void
  tournamentId: string
  match: MatchForSchedule | null
}

export function MatchScheduleModal({
  isOpen,
  onClose,
  tournamentId,
  match,
}: MatchScheduleModalProps) {
  if (!isOpen || !match) return null

  return (
    <MatchScheduleModalContent
      key={match.id}
      onClose={onClose}
      tournamentId={tournamentId}
      match={match}
    />
  )
}

function MatchScheduleModalContent({
  onClose,
  tournamentId,
  match,
}: {
  onClose: () => void
  tournamentId: string
  match: MatchForSchedule
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const [courtNumber, setCourtNumber] = useState<string>(() =>
    match.courtNumber ? String(match.courtNumber) : ''
  )
  const [scheduledDate, setScheduledDate] = useState<string>(() => {
    if (match.scheduledDate) {
      const d = new Date(match.scheduledDate)
      return !isNaN(d.getTime()) ? d.toISOString().split('T')[0] : ''
    }
    return ''
  })
  const [scheduledTime, setScheduledTime] = useState<string>(() => match.scheduledTime || '')
  const [estimatedDuration, setEstimatedDuration] = useState<string>(() =>
    match.estimatedDurationMinutes ? String(match.estimatedDurationMinutes) : '90'
  )

  const handleSave = () => {
    setErrorMessage(null)
    setSuccessMessage(null)

    startTransition(async () => {
      const payload = {
        courtNumber: courtNumber ? parseInt(courtNumber, 10) : null,
        scheduledDate: scheduledDate ? scheduledDate : null,
        scheduledTime: scheduledTime ? scheduledTime.trim() : null,
        estimatedDurationMinutes: estimatedDuration ? parseInt(estimatedDuration, 10) : 90,
      }

      const res = await updateMatchScheduleAction(tournamentId, match.id, payload)
      if (!res.success) {
        setErrorMessage(res.error || 'Gagal menyimpan jadwal pertandingan.')
        return
      }

      setSuccessMessage('Jadwal pertandingan berhasil disimpan!')
      setTimeout(() => {
        router.refresh()
        onClose()
      }, 700)
    })
  }

  const handleClearSchedule = () => {
    setCourtNumber('')
    setScheduledDate('')
    setScheduledTime('')
  }

  return (
    <Modal isOpen={true} onClose={onClose}>
      <div
        className="relative flex max-h-[92vh] w-full max-w-lg flex-col rounded-base border-3 border-black bg-white shadow-[4px_4px_0px_0px_#000] sm:shadow-[6px_6px_0px_0px_#000] cursor-auto select-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="flex items-center justify-between border-b-2 border-black bg-[#C8E6FF] p-3.5 sm:p-4">
          <div className="flex items-center gap-2">
            <div className="flex size-7 items-center justify-center rounded-sm border-2 border-black bg-white font-heading text-xs font-black shadow-[1px_1px_0px_0px_#000]">
              ⏱
            </div>
            <div>
              <h3 className="font-heading text-sm sm:text-base font-black uppercase text-black">
                Atur Jadwal Pertandingan
              </h3>
              <p className="font-body text-xs font-bold text-gray-700">
                Match #{match.matchNumber} • {match.roundName}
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
          {/* Info Tim Bertanding */}
          <div className="rounded-base border-2 border-black bg-gray-50 p-3 text-center">
            <div className="flex items-center justify-center gap-3 font-heading text-xs sm:text-sm font-black text-black">
              <span className="truncate max-w-[150px]">{match.homeTeamName || 'TBD (Slot 1)'}</span>
              <span className="rounded-sm border border-black bg-[#FEF08A] px-2 py-0.5 text-[10px] font-black">
                VS
              </span>
              <span className="truncate max-w-[150px]">{match.awayTeamName || 'TBD (Slot 2)'}</span>
            </div>
          </div>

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

          {/* Input Nomor Lapangan / Court */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 font-heading text-xs font-black uppercase text-black">
              <MapPin size={14} /> Nomor Lapangan / Venue
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="1"
                max="99"
                value={courtNumber}
                onChange={(e) => setCourtNumber(e.target.value)}
                placeholder="Contoh: 1 (Lapangan 1)"
                className="w-full rounded-base border-2 border-black p-2.5 font-heading text-xs font-bold shadow-[2px_2px_0px_0px_#000] focus:bg-[#FFF3B0] focus:outline-hidden"
              />
            </div>
            {/* Quick Chips */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[10px] font-bold text-gray-500 mr-1">Pilih cepat:</span>
              {[1, 2, 3, 4].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setCourtNumber(String(num))}
                  className={`rounded-sm border border-black px-2 py-0.5 font-heading text-[10px] font-black cursor-pointer transition-all ${
                    courtNumber === String(num)
                      ? 'bg-black text-white'
                      : 'bg-white text-black hover:bg-gray-100'
                  }`}
                >
                  Lap. {num}
                </button>
              ))}
            </div>
          </div>

          {/* Grid Tanggal & Jam */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Tanggal */}
            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 font-heading text-xs font-black uppercase text-black">
                <Calendar size={14} /> Tanggal Pertandingan
              </label>
              <input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="w-full rounded-base border-2 border-black p-2.5 font-heading text-xs font-bold shadow-[2px_2px_0px_0px_#000] focus:bg-[#FFF3B0] focus:outline-hidden"
              />
            </div>

            {/* Jam */}
            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 font-heading text-xs font-black uppercase text-black">
                <Clock size={14} /> Jam Pertandingan (WIB)
              </label>
              <input
                type="text"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                placeholder="14:00"
                maxLength={5}
                className="w-full rounded-base border-2 border-black p-2.5 font-heading text-xs font-bold shadow-[2px_2px_0px_0px_#000] focus:bg-[#FFF3B0] focus:outline-hidden"
              />
              <span className="text-[10px] font-medium text-gray-500">Format: JJ:MM (24 Jam)</span>
            </div>
          </div>

          {/* Tombol Bersihkan Jadwal */}
          <div className="pt-1">
            <button
              type="button"
              onClick={handleClearSchedule}
              className="font-body text-xs font-bold text-gray-500 underline hover:text-black cursor-pointer"
            >
              Kosongkan jadwal (reset ke belum dijadwalkan)
            </button>
          </div>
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
            onClick={handleSave}
            disabled={isPending}
            className="inline-flex items-center gap-1.5 rounded-base border-2 border-black bg-[#C8E6FF] px-5 py-2 font-heading text-xs font-black uppercase text-black shadow-[3px_3px_0px_0px_#000] hover:bg-[#B3DCFF] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all cursor-pointer disabled:opacity-50"
          >
            {isPending && <Loader2 size={14} className="animate-spin text-black" />}
            {isPending ? 'Menyimpan...' : 'Simpan Jadwal'}
          </button>
        </div>
      </div>
    </Modal>
  )
}
