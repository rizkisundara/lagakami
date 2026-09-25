// src/features/tournaments/DeleteTournamentButton.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2, AlertTriangle, X, Loader2 } from 'lucide-react'
import { deleteTournamentAction } from './actions'
import { Modal } from '@/components/ui/Modal'

interface DeleteTournamentButtonProps {
  tournamentId: string
  tournamentName: string
  variant?: 'icon' | 'button' | 'danger-zone'
  redirectTo?: string
}

export function DeleteTournamentButton({
  tournamentId,
  tournamentName,
  variant = 'icon',
  redirectTo,
}: DeleteTournamentButtonProps) {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleOpen = () => {
    setErrorMessage(null)
    setIsOpen(true)
  }

  const handleClose = () => {
    if (isDeleting) return
    setIsOpen(false)
    setErrorMessage(null)
  }

  async function handleDelete() {
    setIsDeleting(true)
    setErrorMessage(null)

    try {
      const res = await deleteTournamentAction(tournamentId)
      if (!res.success) {
        setErrorMessage(res.error || 'Gagal menghapus turnamen.')
        setIsDeleting(false)
        return
      }

      setIsOpen(false)
      if (redirectTo) {
        router.push(redirectTo)
      } else {
        router.refresh()
      }
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Terjadi kesalahan saat menghapus turnamen.'
      )
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <>
      {/* 1. VARIANT: ICON BUTTON (Untuk Kartu di Daftar Turnamen) */}
      {variant === 'icon' && (
        <button
          type="button"
          onClick={handleOpen}
          title={`Hapus turnamen ${tournamentName}`}
          className="inline-flex min-h-[38px] items-center justify-center rounded-base border-2 border-black bg-white px-3 py-2 text-red-600 hover:bg-[#FFD6E0] transition-all shadow-[2px_2px_0px_0px_#000] hover:shadow-[1px_1px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none cursor-pointer shrink-0"
          aria-label={`Hapus ${tournamentName}`}
        >
          <Trash2 size={15} className="text-red-600" />
        </button>
      )}

      {/* 2. VARIANT: BUTTON PENUH (Untuk Header Detail Turnamen) */}
      {variant === 'button' && (
        <button
          type="button"
          onClick={handleOpen}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-base border-2 border-black bg-[#FFD6E0] hover:bg-[#ffbccb] px-4 py-2 font-body text-xs font-bold uppercase tracking-wider text-black shadow-[2px_2px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all cursor-pointer"
        >
          <Trash2 size={14} className="text-red-600" /> Hapus Turnamen
        </button>
      )}

      {/* 3. VARIANT: DANGER ZONE (Untuk Form Edit Turnamen di Bawah) */}
      {variant === 'danger-zone' && (
        <button
          type="button"
          onClick={handleOpen}
          className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-base border-2 border-black bg-[#FFD6E0] hover:bg-[#ffbccb] px-5 py-2.5 font-heading text-xs font-black uppercase tracking-wider text-black shadow-[3px_3px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none cursor-pointer transition-all"
        >
          <Trash2 size={16} className="text-red-600" /> Hapus Turnamen Ini
        </button>
      )}

      {/* MODAL KONFIRMASI HAPUS TURNAMEN (Neo-Brutalist) */}
      <Modal isOpen={isOpen} onClose={handleClose}>
        <div
          className="w-full max-w-md rounded-base border-3 border-black bg-white p-5 sm:p-6 shadow-[6px_6px_0px_0px_#000] space-y-4 cursor-auto select-auto"
          onClick={(e) => e.stopPropagation()}
        >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b-2 border-black pb-3">
              <div className="flex items-center gap-2.5">
                <div className="rounded-base border-2 border-black bg-[#FFD6E0] p-1.5 shadow-[2px_2px_0px_0px_#000]">
                  <AlertTriangle size={20} className="text-red-600" />
                </div>
                <div>
                  <h3 className="font-heading text-base font-black uppercase text-black">
                    HAPUS TURNAMEN?
                  </h3>
                  <p className="font-body text-[11px] font-bold text-gray-500">
                    Tindakan ini tidak dapat dibatalkan
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                disabled={isDeleting}
                className="rounded-base border-2 border-black p-1 text-black hover:bg-gray-100 disabled:opacity-50 cursor-pointer"
                aria-label="Tutup"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="space-y-3">
              <p className="font-body text-xs sm:text-sm text-gray-700 leading-relaxed font-medium">
                Apakah Anda yakin ingin menghapus turnamen berikut dari sistem?
              </p>

              <div className="rounded-base border-2 border-black bg-[#FEF08A] p-3 shadow-[2px_2px_0px_0px_#000]">
                <span className="block font-heading text-sm sm:text-base font-black text-black">
                  {tournamentName}
                </span>
              </div>

              <div className="rounded-base border-2 border-black bg-red-50 p-2.5 text-xs font-medium text-red-800 leading-relaxed">
                ⚠️ Seluruh bagan pertandingan, jadwal laga, dan data tim yang terdaftar pada turnamen ini tidak akan ditampilkan lagi di halaman publik.
              </div>

              {errorMessage && (
                <div className="rounded-base border-2 border-black bg-red-100 p-2.5 text-xs font-bold text-red-700">
                  ⚠️ {errorMessage}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t-2 border-black">
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleClose}
                className="rounded-base border-2 border-black bg-white px-4 py-2 font-body text-xs font-bold uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-gray-100 cursor-pointer disabled:opacity-50 transition-all"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleDelete}
                className="inline-flex items-center gap-1.5 rounded-base border-2 border-black bg-red-600 px-4 py-2 font-body text-xs font-bold uppercase text-white shadow-[2px_2px_0px_0px_#000] hover:bg-red-700 disabled:opacity-50 cursor-pointer transition-all"
              >
                {isDeleting ? (
                  <>
                    <Loader2 size={14} className="animate-spin" /> Menghapus...
                  </>
                ) : (
                  <>
                    <Trash2 size={14} /> Ya, Hapus Sekarang
                  </>
                )}
              </button>
            </div>
          </div>
      </Modal>
    </>
  )
}
