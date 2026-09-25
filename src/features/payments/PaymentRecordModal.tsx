// src/features/payments/PaymentRecordModal.tsx
'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  X,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  CreditCard,
  Loader2,
  Info,
} from 'lucide-react'
import { ImageUpload } from '@/components/ui/ImageUpload'
import { recordPaymentAction } from './actions'
import { Modal } from '@/components/ui/Modal'
import { PaymentMethod, PaymentStatus } from '@prisma/client'
import { PAYMENT_STATUS_LABEL, PAYMENT_METHOD_LABEL } from '@/constants/payment'
import { formatRupiah } from '@/lib/utils'

interface PaymentRecordModalProps {
  isOpen: boolean
  onClose: () => void
  tournamentId: string
  teamData: {
    tournamentTeamId: string
    teamName: string
    clubName: string | null
    picName: string | null
    picWhatsapp: string | null
    registrationFee: number
    currentPaymentStatus: PaymentStatus
    latestPayment?: {
      id: string
      amount: number
      paymentMethod: PaymentMethod | null
      paidAt: Date | null
      referenceNumber: string | null
      proofFileUrl: string | null
      notes: string | null
      status: PaymentStatus
    } | null
  } | null
}

export function PaymentRecordModal({
  isOpen,
  onClose,
  tournamentId,
  teamData,
}: PaymentRecordModalProps) {
  if (!isOpen || !teamData) return null

  return (
    <PaymentRecordModalContent
      key={teamData.tournamentTeamId}
      onClose={onClose}
      tournamentId={tournamentId}
      teamData={teamData}
    />
  )
}

function PaymentRecordModalContent({
  onClose,
  tournamentId,
  teamData,
}: {
  onClose: () => void
  tournamentId: string
  teamData: NonNullable<PaymentRecordModalProps['teamData']>
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  // Form states (diinisialisasi langsung saat modal dibuka)
  const defaultAmount = teamData.latestPayment?.amount ?? teamData.registrationFee ?? 0
  const [amount, setAmount] = useState<string>(() => String(defaultAmount))
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    () => teamData.latestPayment?.paymentMethod || 'TRANSFER'
  )
  const [referenceNumber, setReferenceNumber] = useState<string>(
    () => teamData.latestPayment?.referenceNumber || ''
  )
  const [paidAt, setPaidAt] = useState<string>(() =>
    teamData.latestPayment?.paidAt
      ? new Date(teamData.latestPayment.paidAt).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0]
  )
  const [proofFileUrl, setProofFileUrl] = useState<string | null>(
    () => teamData.latestPayment?.proofFileUrl || null
  )
  const [status, setStatus] = useState<PaymentStatus>(
    () => teamData.currentPaymentStatus || 'PAID'
  )
  const [notes, setNotes] = useState<string>(
    () => teamData.latestPayment?.notes || ''
  )

  // Validasi lokal di client
  const validateForm = (): { isValid: boolean; parsedAmount: number; errors: Record<string, string> } => {
    const errors: Record<string, string> = {}

    // 1. Validasi Nominal
    const cleanAmount = amount.trim()
    if (cleanAmount === '') {
      errors.amount = 'Nominal pembayaran wajib diisi (ketik 0 jika dibebaskan).'
    }

    const parsedAmount = cleanAmount === '' ? 0 : Number(cleanAmount)
    if (isNaN(parsedAmount)) {
      errors.amount = 'Nominal pembayaran harus berupa angka yang valid.'
    } else if (parsedAmount < 0) {
      errors.amount = 'Nominal pembayaran tidak boleh bernilai negatif.'
    } else if (parsedAmount > 1_000_000_000) {
      errors.amount = 'Nominal pembayaran melebihi batas wajar (maks. Rp 1.000.000.000).'
    } else if (status === 'PAID' && parsedAmount <= 0) {
      errors.amount = 'Status Lunas memerlukan nominal lebih dari Rp 0. Jika tim digratiskan, pilih status "Dibebaskan".'
    }

    // 2. Validasi Tanggal Pembayaran
    if (paidAt) {
      const selectedDate = new Date(paidAt)
      if (isNaN(selectedDate.getTime())) {
        errors.paidAt = 'Format tanggal pembayaran tidak valid.'
      } else {
        const tomorrow = new Date()
        tomorrow.setDate(tomorrow.getDate() + 1)
        tomorrow.setHours(23, 59, 59, 999)
        if (selectedDate > tomorrow) {
          errors.paidAt = 'Tanggal pembayaran tidak boleh di masa depan.'
        }
      }
    }

    // 3. Validasi Catatan untuk status REJECTED
    if (status === 'REJECTED' && notes.trim().length < 3) {
      errors.notes = 'Harap cantumkan alasan penolakan pada kolom Catatan Admin (minimal 3 karakter) agar informatif.'
    }

    // 4. Batas panjang karakter
    if (notes.length > 500) {
      errors.notes = 'Catatan admin maksimal 500 karakter.'
    }
    if (referenceNumber.length > 100) {
      errors.referenceNumber = 'Nomor referensi maksimal 100 karakter.'
    }

    return {
      isValid: Object.keys(errors).length === 0,
      parsedAmount,
      errors,
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)
    setSuccessMessage(null)

    const { isValid, parsedAmount, errors } = validateForm()
    if (!isValid) {
      setFieldErrors(errors)
      setErrorMessage(Object.values(errors)[0])
      return
    }

    setFieldErrors({})

    startTransition(async () => {
      const res = await recordPaymentAction(tournamentId, {
        tournamentTeamId: teamData.tournamentTeamId,
        amount: parsedAmount,
        paymentMethod,
        referenceNumber: referenceNumber.trim() || null,
        paidAt: paidAt ? new Date(paidAt).toISOString() : null,
        proofFileUrl: proofFileUrl || null,
        notes: notes.trim() || null,
        status,
      })

      if (!res.success) {
        setErrorMessage(res.error || 'Gagal mencatat pembayaran.')
        if (res.fieldErrors) {
          const mapped: Record<string, string> = {}
          for (const [key, msgs] of Object.entries(res.fieldErrors)) {
            if (msgs && msgs[0]) mapped[key] = msgs[0]
          }
          setFieldErrors(mapped)
        }
        return
      }

      setSuccessMessage('Data pembayaran berhasil disimpan!')
      setTimeout(() => {
        onClose()
        router.refresh()
      }, 700)
    })
  }

  const parsedCurrentAmount = Number(amount) || 0
  const isPaidLessThanFee =
    status === 'PAID' &&
    parsedCurrentAmount > 0 &&
    parsedCurrentAmount < teamData.registrationFee

  return (
    <Modal isOpen={true} onClose={onClose}>
      <div
        className="relative flex max-h-[92vh] w-full max-w-lg flex-col rounded-base border-3 border-black bg-white shadow-[6px_6px_0px_0px_#000] cursor-auto select-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="flex items-center justify-between border-b-3 border-black bg-[#FFD6CC] p-4">
          <div className="flex items-center gap-2">
            <div className="border-2 border-black bg-white p-1.5 shadow-[2px_2px_0px_0px_#000]">
              <CreditCard size={20} className="text-black" />
            </div>
            <div>
              <h2 className="font-heading text-base sm:text-lg font-black text-black">
                CATAT PEMBAYARAN TIM
              </h2>
              <p className="font-body text-xs text-black/70 font-bold">
                {teamData.teamName} {teamData.clubName ? `(${teamData.clubName})` : ''}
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 font-body">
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

          {/* Info Biaya Turnamen */}
          <div className="border-2 border-black bg-[#FEF08A] p-3 flex items-center justify-between shadow-[2px_2px_0px_0px_#000]">
            <div>
              <span className="text-[11px] font-bold uppercase text-gray-700">Biaya Pendaftaran Resmi:</span>
              <p className="font-heading text-lg font-black text-black">{formatRupiah(teamData.registrationFee)}</p>
            </div>
            {teamData.picName && (
              <div className="text-right">
                <span className="text-[11px] font-bold uppercase text-gray-700">PIC Tim:</span>
                <p className="text-xs font-black text-black">{teamData.picName}</p>
                {teamData.picWhatsapp && (
                  <p className="font-mono text-[10px] text-gray-600 font-bold">+{teamData.picWhatsapp}</p>
                )}
              </div>
            )}
          </div>

          {/* Nominal Pembayaran */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block font-heading text-xs font-black uppercase text-black">
                Nominal Diterima (Rp) <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setAmount(String(teamData.registrationFee))
                    setFieldErrors((prev) => ({ ...prev, amount: '' }))
                  }}
                  className="text-[10px] font-bold text-black border border-black px-2 py-0.5 bg-[#FEF08A] hover:bg-yellow-200 transition-colors shadow-[1px_1px_0px_0px_#000]"
                >
                  Sesuai Biaya
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAmount('0')
                    setStatus('WAIVED')
                    setFieldErrors((prev) => ({ ...prev, amount: '' }))
                  }}
                  className="text-[10px] font-bold text-black border border-black px-2 py-0.5 bg-gray-100 hover:bg-gray-200 transition-colors shadow-[1px_1px_0px_0px_#000]"
                >
                  Gratis (0)
                </button>
              </div>
            </div>
            <input
              type="number"
              min={0}
              step="any"
              required
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value)
                if (fieldErrors.amount) {
                  setFieldErrors((prev) => ({ ...prev, amount: '' }))
                }
              }}
              onFocus={(e) => e.target.select()}
              disabled={isPending}
              placeholder="0"
              className={`w-full border-2 text-sm font-bold text-black shadow-[2px_2px_0px_0px_#000] focus:outline-none px-3 py-2 ${
                fieldErrors.amount
                  ? 'border-red-600 bg-red-50/70 focus:border-red-600'
                  : 'border-black bg-white focus:ring-0'
              }`}
            />
            {fieldErrors.amount && (
              <p className="flex items-center gap-1 text-[11px] font-bold text-red-600 mt-1">
                <AlertCircle size={12} className="shrink-0" />
                <span>{fieldErrors.amount}</span>
              </p>
            )}

            {/* Warning Callout jika nominal kurang dari biaya turnamen */}
            {isPaidLessThanFee && !fieldErrors.amount && (
              <div className="mt-1.5 flex items-start gap-1.5 border border-black bg-amber-50 p-2 text-[11px] font-bold text-amber-900 shadow-[1px_1px_0px_0px_#000]">
                <Info size={14} className="shrink-0 text-amber-700 mt-0.5" />
                <span>
                  Nominal (Rp {formatRupiah(parsedCurrentAmount)}) lebih kecil dari biaya resmi turnamen ({formatRupiah(teamData.registrationFee)}). Status akan tetap dicatat LUNAS.
                </span>
              </div>
            )}
          </div>

          {/* Metode & Tanggal Bayar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-heading text-xs font-black uppercase text-black mb-1">
                Metode Pembayaran <span className="text-red-500">*</span>
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                disabled={isPending}
                className="w-full border-2 border-black bg-white px-3 py-2 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] focus:outline-none"
              >
                {Object.entries(PAYMENT_METHOD_LABEL).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-heading text-xs font-black uppercase text-black mb-1">
                Tanggal Pembayaran
              </label>
              <input
                type="date"
                value={paidAt}
                max={new Date().toISOString().split('T')[0]}
                onChange={(e) => {
                  setPaidAt(e.target.value)
                  if (fieldErrors.paidAt) {
                    setFieldErrors((prev) => ({ ...prev, paidAt: '' }))
                  }
                }}
                disabled={isPending}
                className={`w-full border-2 px-3 py-2 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] focus:outline-none ${
                  fieldErrors.paidAt
                    ? 'border-red-600 bg-red-50/70'
                    : 'border-black bg-white'
                }`}
              />
              {fieldErrors.paidAt && (
                <p className="flex items-center gap-1 text-[11px] font-bold text-red-600 mt-1">
                  <AlertCircle size={12} className="shrink-0" />
                  <span>{fieldErrors.paidAt}</span>
                </p>
              )}
            </div>
          </div>

          {/* Status Pembayaran */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block font-heading text-xs font-black uppercase text-black">
                Status Pembayaran <span className="text-red-500">*</span>
              </label>
              <span className="text-[10px] text-gray-500 font-bold">
                Pilih status terkini tim
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(['PAID', 'PENDING_VERIFICATION', 'UNPAID', 'WAIVED', 'REJECTED'] as PaymentStatus[]).map((st) => (
                <button
                  type="button"
                  key={st}
                  onClick={() => {
                    setStatus(st)
                    if (st === 'WAIVED' && (amount === '' || amount === String(teamData.registrationFee))) {
                      setAmount('0')
                    } else if (st === 'PAID' && amount === '0') {
                      setAmount(String(teamData.registrationFee))
                    }
                    if (fieldErrors.amount) {
                      setFieldErrors((prev) => ({ ...prev, amount: '' }))
                    }
                  }}
                  disabled={isPending}
                  className={`border-2 border-black px-2.5 py-1.5 text-xs font-bold text-center transition-all ${
                    status === st
                      ? 'bg-black text-white shadow-[2px_2px_0px_0px_#000]'
                      : 'bg-white text-black hover:bg-gray-100'
                  }`}
                >
                  {PAYMENT_STATUS_LABEL[st] || st}
                </button>
              ))}
            </div>
          </div>

          {/* Nomor Referensi / Resi */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block font-heading text-xs font-black uppercase text-black">
                No. Referensi / 4 Digit Pengirim (Opsional)
              </label>
              <span className="text-[10px] text-gray-500">{referenceNumber.length}/100</span>
            </div>
            <input
              type="text"
              maxLength={100}
              value={referenceNumber}
              onChange={(e) => {
                setReferenceNumber(e.target.value)
                if (fieldErrors.referenceNumber) {
                  setFieldErrors((prev) => ({ ...prev, referenceNumber: '' }))
                }
              }}
              disabled={isPending}
              placeholder="Contoh: TRF-982312 atau Rek. BCA a.n. Budi"
              className={`w-full border-2 px-3 py-2 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] focus:outline-none ${
                fieldErrors.referenceNumber
                  ? 'border-red-600 bg-red-50/70'
                  : 'border-black bg-white'
              }`}
            />
            {fieldErrors.referenceNumber && (
              <p className="flex items-center gap-1 text-[11px] font-bold text-red-600 mt-1">
                <AlertCircle size={12} className="shrink-0" />
                <span>{fieldErrors.referenceNumber}</span>
              </p>
            )}
          </div>

          {/* Upload Bukti Pembayaran */}
          <div>
            <label className="block font-heading text-xs font-black uppercase text-black mb-1">
              Bukti Transfer / Struk (Opsional)
            </label>
            <ImageUpload
              value={proofFileUrl}
              onChange={(url) => setProofFileUrl(url)}
              folder="payments"
              label="Unggah Struk / Bukti Transfer"
              description="Format JPG, PNG, atau WebP (maks. 5MB)"
              disabled={isPending}
            />
          </div>

          {/* Catatan Admin */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block font-heading text-xs font-black uppercase text-black">
                Catatan Admin {status === 'REJECTED' ? <span className="text-red-500">* (Wajib untuk status Ditolak)</span> : '(Opsional)'}
              </label>
              <span className="text-[10px] text-gray-500">{notes.length}/500</span>
            </div>
            <textarea
              rows={2}
              maxLength={500}
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value)
                if (fieldErrors.notes) {
                  setFieldErrors((prev) => ({ ...prev, notes: '' }))
                }
              }}
              disabled={isPending}
              placeholder={
                status === 'REJECTED'
                  ? 'Tuliskan alasan penolakan secara jelas agar diketahui tim...'
                  : 'Contoh: Pembayaran lunas via transfer Mandiri panitia'
              }
              className={`w-full border-2 p-2 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] focus:outline-none ${
                fieldErrors.notes
                  ? 'border-red-600 bg-red-50/70'
                  : 'border-black bg-white'
              }`}
            />
            {fieldErrors.notes && (
              <p className="flex items-center gap-1 text-[11px] font-bold text-red-600 mt-1">
                <AlertCircle size={12} className="shrink-0" />
                <span>{fieldErrors.notes}</span>
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 border-t-2 border-black pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="border-2 border-black bg-white px-4 py-2 font-heading text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-gray-100 disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-1.5 border-2 border-black bg-black px-5 py-2 font-heading text-xs font-black uppercase text-white shadow-[2px_2px_0px_0px_#000] hover:bg-gray-800 disabled:opacity-50"
            >
              {isPending && <Loader2 size={14} className="animate-spin" />}
              <span>Simpan Pembayaran</span>
            </button>
          </div>
        </form>
      </div>
    </Modal>
  )
}
