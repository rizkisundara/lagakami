// src/features/teams/RemoveTournamentTeamButton.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2, AlertCircle, X, Loader2 } from 'lucide-react'
import { removeTeamFromTournamentAction } from './actions'
import { Modal } from '@/components/ui/Modal'

interface RemoveTournamentTeamButtonProps {
  tournamentTeamId: string
  tournamentId: string
  teamName: string
  size?: 'sm' | 'md'
}

export function RemoveTournamentTeamButton({
  tournamentTeamId,
  tournamentId,
  teamName,
  size = 'md',
}: RemoveTournamentTeamButtonProps) {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [isRemoving, setIsRemoving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleOpen = () => {
    setErrorMessage(null)
    setIsOpen(true)
  }

  const handleClose = () => {
    if (isRemoving) return
    setIsOpen(false)
    setErrorMessage(null)
  }

  async function handleRemove() {
    setIsRemoving(true)
    setErrorMessage(null)

    try {
      const res = await removeTeamFromTournamentAction(tournamentTeamId, tournamentId)
      if (!res.success) {
        setErrorMessage(res.error || 'Gagal mengeluarkan tim dari turnamen.')
        setIsRemoving(false)
        return
      }

      setIsOpen(false)
      router.refresh()
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Terjadi kesalahan saat memproses penghapusan tim.'
      )
    } finally {
      setIsRemoving(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        title={`Keluarkan ${teamName} dari turnamen`}
        className={`${
          size === 'sm' ? 'p-1.5' : 'min-h-[44px] p-2.5'
        } border-2 border-black bg-[#FFD6E0] text-black hover:bg-red-200 shadow-[2px_2px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] cursor-pointer transition-all`}
      >
        <Trash2 size={size === 'sm' ? 15 : 16} />
      </button>

      {/* Modal Konfirmasi Keluarkan Tim (Neo-Brutalist) */}
      <Modal isOpen={isOpen} onClose={handleClose}>
        <div
          className="w-full max-w-sm rounded-base border-3 border-black bg-white p-5 shadow-[6px_6px_0px_0px_#000] space-y-4 cursor-auto select-auto"
          onClick={(e) => e.stopPropagation()}
        >
            <div className="flex items-center justify-between border-b-2 border-black pb-2.5">
              <div className="flex items-center gap-2">
                <div className="border-2 border-black bg-[#FFD6E0] p-1.5 shadow-[2px_2px_0px_0px_#000]">
                  <AlertCircle size={18} className="text-red-600" />
                </div>
                <div>
                  <h4 className="font-heading text-sm font-black uppercase text-black">
                    KELUARKAN DARI TURNAMEN
                  </h4>
                  <p className="font-body text-[11px] font-bold text-gray-500">
                    Pendaftaran Peserta
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                disabled={isRemoving}
                className="border border-black p-1 hover:bg-gray-100 disabled:opacity-50"
              >
                <X size={14} />
              </button>
            </div>

            <div className="space-y-2">
              <p className="font-body text-xs text-gray-700 leading-relaxed">
                Apakah Anda yakin ingin mengeluarkan tim ini dari turnamen?
              </p>
              <div className="border-2 border-black bg-[#FEF08A] p-2.5 shadow-[2px_2px_0px_0px_#000]">
                <span className="block font-heading text-sm font-black text-black">
                  {teamName}
                </span>
              </div>
              <p className="font-body text-[11px] text-gray-500 italic">
                *Data master tim tetap aman di database klub, hanya keikutsertaannya dalam turnamen ini yang dibatalkan.
              </p>
            </div>

            {errorMessage && (
              <div className="flex items-start gap-1.5 border-2 border-black bg-[#FFD6E0] p-2.5 text-xs font-body font-bold text-red-700 shadow-[2px_2px_0px_0px_#000]">
                <AlertCircle size={15} className="shrink-0 text-red-600 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 border-t-2 border-black pt-3">
              <button
                type="button"
                onClick={handleClose}
                disabled={isRemoving}
                className="border-2 border-black bg-white px-3.5 py-1.5 font-heading text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-gray-100 disabled:opacity-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleRemove}
                disabled={isRemoving}
                className="inline-flex items-center gap-1.5 border-2 border-black bg-[#FFD6E0] px-4 py-1.5 font-heading text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-red-200 disabled:opacity-50 cursor-pointer"
              >
                {isRemoving ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                <span>{isRemoving ? 'Memproses...' : 'Ya, Keluarkan'}</span>
              </button>
            </div>
          </div>
      </Modal>
    </>
  )
}
