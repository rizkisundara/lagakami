// src/features/teams/DeleteTeamButton.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2, AlertCircle, X, Loader2 } from 'lucide-react'
import { deleteTeamAction } from './actions'
import { Modal } from '@/components/ui/Modal'

interface DeleteTeamButtonProps {
  teamId: string
  teamName: string
}

export function DeleteTeamButton({ teamId, teamName }: DeleteTeamButtonProps) {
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
      const res = await deleteTeamAction(teamId)
      if (!res.success) {
        setErrorMessage(res.error || 'Gagal menghapus data tim.')
        setIsDeleting(false)
        return
      }

      setIsOpen(false)
      router.refresh()
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Terjadi kesalahan saat menghapus tim.')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        title={`Hapus tim ${teamName}`}
        className="inline-flex items-center gap-1 rounded-base border-2 border-black bg-white px-2.5 py-1.5 font-heading text-xs font-bold uppercase text-black hover:bg-[#FFD6E0] transition-all shadow-[2px_2px_0px_0px_#000] hover:shadow-[1px_1px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] cursor-pointer"
      >
        <Trash2 size={13} className="text-red-600" />
      </button>

      {/* Modal Konfirmasi Hapus Tim (Neo-Brutalist) */}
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
                    KONFIRMASI HAPUS TIM
                  </h4>
                  <p className="font-body text-[11px] font-bold text-gray-500">
                    Master Tim & Klub
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                disabled={isDeleting}
                className="border border-black p-1 hover:bg-gray-100 disabled:opacity-50"
              >
                <X size={14} />
              </button>
            </div>

            <div className="space-y-2">
              <p className="font-body text-xs text-gray-700 leading-relaxed">
                Apakah Anda yakin ingin menghapus data tim berikut dari sistem?
              </p>
              <div className="border-2 border-black bg-[#FEF08A] p-2.5 shadow-[2px_2px_0px_0px_#000]">
                <span className="block font-heading text-sm font-black text-black">
                  {teamName}
                </span>
              </div>
              <p className="font-body text-[11px] text-gray-500 italic">
                *Tindakan ini permanen. Tim yang sudah memiliki riwayat pertandingan turnamen tidak dapat dihapus.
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
                disabled={isDeleting}
                className="border-2 border-black bg-white px-3.5 py-1.5 font-heading text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-gray-100 disabled:opacity-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                className="inline-flex items-center gap-1.5 border-2 border-black bg-[#FFD6E0] px-4 py-1.5 font-heading text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-red-200 disabled:opacity-50 cursor-pointer"
              >
                {isDeleting ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                <span>{isDeleting ? 'Menghapus...' : 'Ya, Hapus Tim'}</span>
              </button>
            </div>
          </div>
      </Modal>
    </>
  )
}
