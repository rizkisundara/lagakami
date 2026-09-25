// src/features/payments/PaymentVerifyModal.tsx
'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  X,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  ExternalLink,
  Loader2,
  ShieldCheck,
  ShieldAlert,
} from 'lucide-react'
import { verifyPaymentAction } from './actions'
import { PAYMENT_METHOD_LABEL } from '@/constants/payment'
import { formatRupiah, formatDate } from '@/lib/utils'
import { Modal } from '@/components/ui/Modal'

interface PaymentVerifyModalProps {
  isOpen: boolean
  onClose: () => void
  tournamentId: string
  paymentData: {
    paymentId: string
    teamName: string
    clubName: string | null
    amount: number
    paymentMethod: string | null
    referenceNumber: string | null
    paidAt: Date | null
    proofFileUrl: string | null
    notes: string | null
  } | null
}

export function PaymentVerifyModal({
  isOpen,
  onClose,
  tournamentId,
  paymentData,
}: PaymentVerifyModalProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [rejectionError, setRejectionError] = useState<string | null>(null)

  // Rejection mode
  const [isRejecting, setIsRejecting] = useState(false)
  const [rejectionReason, setRejectionReason] = useState('')

  if (!isOpen || !paymentData) return null

  const handleVerify = (status: 'PAID' | 'REJECTED') => {
    setErrorMessage(null)
    setSuccessMessage(null)
    setRejectionError(null)

    if (status === 'REJECTED') {
      const cleanReason = rejectionReason.trim()
      if (!cleanReason) {
        setRejectionError('Alasan penolakan wajib diisi.')
        setErrorMessage('Harap masukkan alasan penolakan bukti pembayaran.')
        return
      }
      if (cleanReason.length < 3) {
        setRejectionError('Alasan penolakan minimal 3 karakter agar informatif bagi tim.')
        setErrorMessage('Alasan penolakan terlalu singkat.')
        return
      }
      if (cleanReason.length > 500) {
        setRejectionError('Alasan penolakan maksimal 500 karakter.')
        setErrorMessage('Alasan penolakan melebihi batas 500 karakter.')
        return
      }
    }

    startTransition(async () => {
      const res = await verifyPaymentAction(
        tournamentId,
        paymentData.paymentId,
        status,
        status === 'REJECTED' ? rejectionReason.trim() : null
      )

      if (!res.success) {
        setErrorMessage(res.error || 'Gagal memproses verifikasi.')
        if (res.fieldErrors?.rejectionReason?.[0]) {
          setRejectionError(res.fieldErrors.rejectionReason[0])
        }
        return
      }

      setSuccessMessage(
        status === 'PAID'
          ? 'Pembayaran berhasil diverifikasi (LUNAS)!'
          : 'Pembayaran telah ditolak dengan alasan yang tercatat.'
      )

      setTimeout(() => {
        setIsRejecting(false)
        setRejectionReason('')
        onClose()
        router.refresh()
      }, 700)
    })
  }

  return (
    <Modal isOpen={true} onClose={onClose}>
      <div
        className="relative flex max-h-[92vh] w-full max-w-lg flex-col rounded-base border-3 border-black bg-white shadow-[6px_6px_0px_0px_#000] cursor-auto select-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="flex items-center justify-between border-b-3 border-black bg-[#E8D5FF] p-4">
          <div className="flex items-center gap-2">
            <div className="border-2 border-black bg-white p-1.5 shadow-[2px_2px_0px_0px_#000]">
              <ShieldCheck size={20} className="text-black" />
            </div>
            <div>
              <h2 className="font-heading text-base sm:text-lg font-black text-black">
                VERIFIKASI BUKTI TRANSFER
              </h2>
              <p className="font-body text-xs text-black/70 font-bold">
                {paymentData.teamName} {paymentData.clubName ? `(${paymentData.clubName})` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="border-2 border-black bg-white p-1 text-black shadow-[2px_2px_0px_0px_#000] hover:bg-gray-100 disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 font-body">
          {/* Global Error Banner */}
          {errorMessage && (
            <div className="flex items-start justify-between gap-2 border-2 border-black bg-[#FFD6E0] p-3 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000]">
              <div className="flex items-start gap-2">
                <AlertTriangle size={16} className="shrink-0 text-red-600 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                className="text-black hover:text-gray-600"
              >
                <X size={14} />
              </button>
            </div>
          )}

          {/* Success Banner */}
          {successMessage && (
            <div className="flex items-center gap-2 border-2 border-black bg-[#D4F5C4] p-3 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000]">
              <CheckCircle2 size={16} className="shrink-0 text-green-700" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Rincian Tagihan & Pembayaran */}
          <div className="grid grid-cols-2 gap-2 border-2 border-black bg-[#F5F5F5] p-3 text-xs shadow-[2px_2px_0px_0px_#000]">
            <div>
              <span className="text-gray-500 font-bold uppercase text-[10px]">Nominal:</span>
              <p className="font-heading text-base font-black text-black">{formatRupiah(paymentData.amount)}</p>
            </div>
            <div>
              <span className="text-gray-500 font-bold uppercase text-[10px]">Metode:</span>
              <p className="font-bold text-black">{PAYMENT_METHOD_LABEL[paymentData.paymentMethod || 'TRANSFER'] || paymentData.paymentMethod}</p>
            </div>
            {paymentData.referenceNumber && (
              <div className="col-span-2 border-t border-gray-300 pt-1.5 mt-1">
                <span className="text-gray-500 font-bold uppercase text-[10px]">No. Referensi / Pengirim:</span>
                <p className="font-mono font-bold text-black">{paymentData.referenceNumber}</p>
              </div>
            )}
            {paymentData.paidAt && (
              <div>
                <span className="text-gray-500 font-bold uppercase text-[10px]">Tanggal Bayar:</span>
                <p className="font-bold text-black">{formatDate(paymentData.paidAt)}</p>
              </div>
            )}
            {paymentData.notes && (
              <div className="col-span-2 border-t border-gray-300 pt-1.5 mt-1">
                <span className="text-gray-500 font-bold uppercase text-[10px]">Catatan:</span>
                <p className="italic text-gray-700">{paymentData.notes}</p>
              </div>
            )}
          </div>

          {/* Preview Gambar Bukti Transfer */}
          <div>
            <span className="block font-heading text-xs font-black uppercase text-black mb-1.5">
              Berkas Bukti Transfer:
            </span>
            {paymentData.proofFileUrl ? (
              <div className="space-y-2">
                <div className="relative border-2 border-black bg-gray-100 p-2 text-center shadow-[3px_3px_0px_0px_#000] overflow-hidden">
                  <img
                    src={paymentData.proofFileUrl}
                    alt="Bukti Transfer"
                    className="max-h-72 w-full object-contain mx-auto rounded-none"
                  />
                </div>
                <a
                  href={paymentData.proofFileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-body text-xs font-black text-black hover:underline"
                >
                  <ExternalLink size={14} /> Buka Gambar Ukuran Penuh (Tab Baru)
                </a>
              </div>
            ) : (
              <div className="border-2 border-dashed border-black bg-gray-50 p-6 text-center text-xs font-bold text-gray-500">
                Tidak ada lampiran gambar bukti transfer untuk pembayaran ini.
              </div>
            )}
          </div>

          {/* Mode Form Penolakan */}
          {isRejecting && (
            <div className="border-2 border-black bg-[#FFD6E0] p-3 space-y-2 shadow-[2px_2px_0px_0px_#000]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 font-heading text-xs font-black text-black uppercase">
                  <ShieldAlert size={16} className="text-red-700" />
                  Alasan Penolakan Bukti Pembayaran: <span className="text-red-600">*</span>
                </div>
                <span className="text-[10px] text-gray-600">{rejectionReason.length}/500</span>
              </div>
              <textarea
                rows={2}
                maxLength={500}
                value={rejectionReason}
                onChange={(e) => {
                  setRejectionReason(e.target.value)
                  if (rejectionError) setRejectionError(null)
                }}
                placeholder="Contoh: Bukti buram tidak terbaca, nominal kurang, atau nama pengirim tidak cocok."
                className={`w-full border-2 p-2 text-xs font-bold text-black focus:outline-none ${
                  rejectionError
                    ? 'border-red-600 bg-red-50/80'
                    : 'border-black bg-white'
                }`}
              />
              {rejectionError && (
                <p className="flex items-center gap-1 text-[11px] font-bold text-red-700">
                  <AlertCircle size={12} className="shrink-0" />
                  <span>{rejectionError}</span>
                </p>
              )}
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsRejecting(false)
                    setRejectionError(null)
                  }}
                  disabled={isPending}
                  className="border-2 border-black bg-white px-3 py-1.5 text-xs font-bold text-black hover:bg-gray-100"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => handleVerify('REJECTED')}
                  disabled={isPending}
                  className="border-2 border-black bg-red-600 px-3 py-1.5 text-xs font-black text-white hover:bg-red-700 disabled:opacity-50 inline-flex items-center gap-1"
                >
                  {isPending && <Loader2 size={12} className="animate-spin" />}
                  <span>Konfirmasi Tolak</span>
                </button>
              </div>
            </div>
          )}

          {/* Tombol Aksi Verifikasi */}
          {!isRejecting && (
            <div className="flex flex-col sm:flex-row items-center gap-2 border-t-2 border-black pt-4">
              <button
                type="button"
                onClick={() => setIsRejecting(true)}
                disabled={isPending}
                className="w-full sm:w-1/2 border-2 border-black bg-[#FFD6E0] px-4 py-2.5 font-heading text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-red-200 transition-all disabled:opacity-50"
              >
                ✕ Tolak Pembayaran
              </button>
              <button
                type="button"
                onClick={() => handleVerify('PAID')}
                disabled={isPending}
                className="w-full sm:w-1/2 inline-flex items-center justify-center gap-1.5 border-2 border-black bg-[#D4F5C4] px-4 py-2.5 font-heading text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#bbf0a7] transition-all disabled:opacity-50"
              >
                {isPending && <Loader2 size={14} className="animate-spin" />}
                <CheckCircle2 size={16} />
                <span>✓ Setujui (Lunas)</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
