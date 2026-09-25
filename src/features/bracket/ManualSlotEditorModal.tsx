// src/features/bracket/ManualSlotEditorModal.tsx
'use client'

import { useState } from 'react'
import { X, CheckCircle2, Trash2 } from 'lucide-react'
import { BracketSlot, DrawParticipant, GeneratedBracket } from '@/core/bracket/types'
import { Modal } from '@/components/ui/Modal'

interface ManualSlotEditorModalProps {
  isOpen: boolean
  onClose: () => void
  bracket: GeneratedBracket
  availableTeams: DrawParticipant[]
  onSaveSlots: (updatedSlots: BracketSlot[]) => void
}

export function ManualSlotEditorModal({
  isOpen,
  onClose,
  bracket,
  availableTeams,
  onSaveSlots,
}: ManualSlotEditorModalProps) {
  // Salinan lokal slots untuk diedit diinisialisasi langsung dari bracket saat modal dibuka
  const [localSlots, setLocalSlots] = useState<BracketSlot[]>(() =>
    bracket ? JSON.parse(JSON.stringify(bracket.slots)) : []
  )
  // State input teks manual per slotIndex: slotIndex -> typed string
  const [customTypedNames, setCustomTypedNames] = useState<Record<number, string>>(() => {
    const initialCustom: Record<number, string> = {}
    if (bracket) {
      bracket.slots.forEach((s) => {
        if (s.participant && s.participant.id.startsWith('custom:')) {
          initialCustom[s.slotIndex] = s.participant.name
        }
      })
    }
    return initialCustom
  })

  if (!isOpen) return null

  // Cari tim mana saja yang sudah dialokasikan ke slot lain
  const assignedParticipantIds = new Set(
    localSlots.map((s) => s.participant?.id).filter(Boolean)
  )

  // Hitung berapa slot riil (non-BYE) yang sudah terisi
  const nonByeSlots = localSlots.filter((s) => !s.isBye)
  const filledCount = nonByeSlots.filter((s) => s.participant !== null).length

  // Handler memilih tim terdaftar dari dropdown
  const handleSelectTeam = (slotIndex: number, participantId: string) => {
    setLocalSlots((prev) =>
      prev.map((s) => {
        if (s.slotIndex !== slotIndex) return s
        if (!participantId) {
          return { ...s, participant: null }
        }
        const found = availableTeams.find((t) => t.id === participantId)
        return {
          ...s,
          participant: found ? { ...found } : null,
        }
      })
    )
    // Kosongkan input ketik jika memilih dari dropdown
    setCustomTypedNames((prev) => {
      const copy = { ...prev }
      delete copy[slotIndex]
      return copy
    })
  }

  // Handler mengetik nama tim secara manual
  const handleTypeCustomName = (slotIndex: number, typedName: string) => {
    setCustomTypedNames((prev) => ({ ...prev, [slotIndex]: typedName }))

    const cleanName = typedName.trim()
    setLocalSlots((prev) =>
      prev.map((s) => {
        if (s.slotIndex !== slotIndex) return s
        if (!cleanName) {
          return { ...s, participant: null }
        }
        // Buat objek participant custom
        const customParticipant: DrawParticipant = {
          id: `custom:${slotIndex}-${Date.now()}`,
          teamId: `custom:${slotIndex}`,
          name: cleanName,
          clubName: 'Tim Manual',
          seedNumber: null,
        }
        return {
          ...s,
          participant: customParticipant,
        }
      })
    )
  }

  // Handler menghapus isi slot
  const handleClearSlot = (slotIndex: number) => {
    setLocalSlots((prev) =>
      prev.map((s) => (s.slotIndex === slotIndex ? { ...s, participant: null } : s))
    )
    setCustomTypedNames((prev) => {
      const copy = { ...prev }
      delete copy[slotIndex]
      return copy
    })
  }

  // Terapkan perubahan ke bagan
  const handleApply = () => {
    onSaveSlots(localSlots)
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div
        className="relative flex max-h-[95vh] sm:max-h-[90vh] w-full max-w-4xl flex-col rounded-base border-3 border-black bg-white shadow-[4px_4px_0px_0px_#000] sm:shadow-[6px_6px_0px_0px_#000] cursor-auto select-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b-3 border-black bg-[#FEF08A] p-3.5 sm:p-4 sm:px-6">
          <div className="space-y-0.5 min-w-0 pr-2">
            <span className="font-heading text-[10px] font-black uppercase tracking-wider text-black/70">
              PENGISIAN MANUAL HASIL UNDIAN TM / LAPANGAN
            </span>
            <h2 className="font-heading text-base sm:text-xl font-black uppercase text-black truncate">
              INPUT / EDIT TIM PER SLOT BAGAN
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

        {/* Info & Counter Bar */}
        <div className="border-b-2 border-black bg-gray-50 px-3 py-2.5 sm:px-6 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span className="rounded-base border border-black bg-black px-2 py-0.5 font-heading text-[10px] font-black uppercase text-white">
              Kapasitas: {bracket.bracketSize} Slot ({bracket.totalByes} BYE)
            </span>
            <span
              className={`rounded-base border border-black px-2 py-0.5 font-heading text-[10px] font-black uppercase ${
                filledCount === nonByeSlots.length
                  ? 'bg-[#D4F5C4] text-black'
                  : 'bg-[#FFF3B0] text-black'
              }`}
            >
              Terisi: {filledCount} / {nonByeSlots.length} Tim
            </span>
          </div>
          <p className="font-body text-[11px] sm:text-xs text-gray-600">
            Pilih dari dropdown atau ketik nama tim manual jika ada tim baru di lapangan.
          </p>
        </div>

        {/* Slot Grid List */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {localSlots.map((slot) => {
              const matchNumber = Math.ceil(slot.slotIndex / 2)
              const isHome = slot.slotIndex % 2 === 1
              const positionLabel = isHome ? 'Home (Atas)' : 'Away (Bawah)'
              const isAssigned = slot.participant !== null
              const isCustom = slot.participant?.id.startsWith('custom:')

              if (slot.isBye) {
                return (
                  <div
                    key={slot.slotIndex}
                    className="rounded-base border-2 border-dashed border-gray-400 bg-gray-100/70 p-3 flex items-center justify-between text-gray-400"
                  >
                    <div className="flex items-center gap-2">
                      <span className="rounded-sm border border-gray-400 bg-white px-2 py-0.5 font-heading text-[10px] font-black text-gray-600">
                        Slot #{slot.slotIndex}
                      </span>
                      <span className="font-body text-xs font-semibold text-gray-500">
                        Match #{matchNumber} ({positionLabel})
                      </span>
                    </div>
                    <span className="font-heading text-xs font-black uppercase italic text-gray-500">
                      — BYE Otomatis —
                    </span>
                  </div>
                )
              }

              return (
                <div
                  key={slot.slotIndex}
                  className={`rounded-base border-2 border-black p-3 transition-all ${
                    isAssigned
                      ? 'bg-white shadow-[2px_2px_0px_0px_#000]'
                      : 'bg-[#FFF3B0]/20 border-dashed shadow-none'
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-black/20 pb-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-sm border border-black bg-[#E8D5FF] px-2 py-0.5 font-heading text-[10px] font-black text-black shadow-[1px_1px_0px_0px_#000]">
                        Slot #{slot.slotIndex}
                      </span>
                      <span className="font-body text-xs font-bold text-gray-700">
                        Match #{matchNumber} • {positionLabel}
                      </span>
                    </div>

                    {isAssigned && (
                      <button
                        type="button"
                        onClick={() => handleClearSlot(slot.slotIndex)}
                        className="inline-flex items-center gap-1 font-heading text-[10px] font-bold text-red-600 hover:underline cursor-pointer"
                        title="Kosongkan slot ini"
                      >
                        <Trash2 size={12} /> Hapus
                      </button>
                    )}
                  </div>

                  {/* Input Pilihan Tim: Dropdown atau Ketik Manual */}
                  <div className="space-y-2">
                    {/* 1. Dropdown dari Tim Terdaftar */}
                    <div>
                      <label className="block font-heading text-[10px] font-bold text-gray-600 uppercase mb-0.5">
                        Pilih Dari Tim Terdaftar:
                      </label>
                      <select
                        value={isCustom ? '' : slot.participant?.id || ''}
                        onChange={(e) => handleSelectTeam(slot.slotIndex, e.target.value)}
                        className="w-full rounded-base border-2 border-black bg-white px-2.5 py-1.5 font-heading text-xs font-bold text-black shadow-[1px_1px_0px_0px_#000] focus:outline-none cursor-pointer"
                      >
                        <option value="">-- Pilih Tim Terdaftar --</option>
                        {availableTeams.map((team) => {
                          const alreadyInOtherSlot =
                            assignedParticipantIds.has(team.id) &&
                            slot.participant?.id !== team.id
                          return (
                            <option
                              key={team.id}
                              value={team.id}
                              disabled={alreadyInOtherSlot}
                            >
                              {team.name}{' '}
                              {team.clubName ? `(${team.clubName})` : ''}
                              {alreadyInOtherSlot ? ' (Sudah Dipilih)' : ''}
                            </option>
                          )
                        })}
                      </select>
                    </div>

                    {/* 2. Atau Ketik Manual */}
                    <div>
                      <label className="block font-heading text-[10px] font-bold text-gray-600 uppercase mb-0.5">
                        Atau Ketik Nama Tim Manual:
                      </label>
                      <input
                        type="text"
                        placeholder="Contoh: Desa Sukamaju / Bhayangkara C..."
                        value={
                          customTypedNames[slot.slotIndex] ??
                          (isCustom ? slot.participant?.name || '' : '')
                        }
                        onChange={(e) => handleTypeCustomName(slot.slotIndex, e.target.value)}
                        className="w-full rounded-base border-2 border-black bg-white px-2.5 py-1.5 font-heading text-xs font-bold text-black shadow-[1px_1px_0px_0px_#000] focus:outline-none placeholder:text-gray-400 placeholder:font-normal"
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between border-t-3 border-black bg-white p-3 sm:p-4 sm:px-6 gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 sm:flex-initial inline-flex min-h-[42px] items-center justify-center rounded-base border-2 border-black bg-white px-5 py-2 font-heading text-xs font-bold uppercase tracking-wider text-black shadow-[2px_2px_0px_0px_#000] hover:bg-gray-100 cursor-pointer"
          >
            Batal
          </button>

          <button
            type="button"
            onClick={handleApply}
            className="flex-1 sm:flex-initial inline-flex min-h-[42px] items-center justify-center gap-2 rounded-base border-2 border-black bg-[#FEF08A] px-5 sm:px-6 py-2 font-heading text-xs font-black uppercase tracking-wider text-black shadow-[3px_3px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none cursor-pointer transition-all"
          >
            <CheckCircle2 size={16} /> Terapkan ke Bagan
          </button>
        </div>
      </div>
    </Modal>
  )
}
