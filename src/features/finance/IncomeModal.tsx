// src/features/finance/IncomeModal.tsx
'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  X,
  AlertTriangle,
  AlertCircle,
  Coins,
  Loader2,
  Calendar,
  Building2,
  FileText,
  DollarSign,
} from 'lucide-react'
import { IncomeCategory, PaymentMethod } from '@prisma/client'
import { ImageUpload } from '@/components/ui/ImageUpload'
import { createIncomeAction, updateIncomeAction } from './actions'
import { INCOME_CATEGORY_LABEL } from '@/constants/finance'
import { PAYMENT_METHOD_LABEL } from '@/constants/payment'
import { formatRupiah } from '@/lib/utils'
import { IncomeRecordItem } from '@/services/finance.service'
import { Modal } from '@/components/ui/Modal'

interface IncomeModalProps {
  isOpen: boolean
  onClose: () => void
  tournamentId: string
  incomeToEdit?: IncomeRecordItem | null
}

const CATEGORY_OPTIONS: IncomeCategory[] = [
  'SPONSORSHIP',
  'DONATION',
  'GOVERNMENT_GRANT',
  'TICKET_SALES',
  'MERCHANDISE_BOOTH',
  'OTHER',
]

const QUICK_AMOUNTS = [500000, 1000000, 2500000, 5000000, 10000000]

export function IncomeModal({
  isOpen,
  onClose,
  tournamentId,
  incomeToEdit,
}: IncomeModalProps) {
  if (!isOpen) return null

  return (
    <IncomeModalContent
      key={incomeToEdit?.id || 'new-income'}
      onClose={onClose}
      tournamentId={tournamentId}
      incomeToEdit={incomeToEdit}
    />
  )
}

function IncomeModalContent({
  onClose,
  tournamentId,
  incomeToEdit,
}: {
  onClose: () => void
  tournamentId: string
  incomeToEdit?: IncomeRecordItem | null
}) {
  const router = useRouter()
  const isEditing = Boolean(incomeToEdit)
  const [isPending, startTransition] = useTransition()
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  // Form states
  const [title, setTitle] = useState(incomeToEdit?.title || '')
  const [category, setCategory] = useState<IncomeCategory>(
    incomeToEdit?.category || 'SPONSORSHIP'
  )
  const [amount, setAmount] = useState<string>(
    incomeToEdit ? String(incomeToEdit.amount) : ''
  )
  const [incomeDate, setIncomeDate] = useState<string>(
    incomeToEdit?.incomeDate
      ? new Date(incomeToEdit.incomeDate).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0]
  )
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    incomeToEdit?.paymentMethod || 'TRANSFER'
  )
  const [sourceName, setSourceName] = useState(incomeToEdit?.sourceName || '')
  const [proofFileUrl, setProofFileUrl] = useState<string | null>(
    incomeToEdit?.proofFileUrl || null
  )
  const [notes, setNotes] = useState(incomeToEdit?.notes || '')

  const addQuickAmount = (val: number) => {
    const current = Number(amount) || 0
    setAmount(String(current + val))
    if (fieldErrors.amount) {
      setFieldErrors((prev) => ({ ...prev, amount: '' }))
    }
  }

  const validate = (): boolean => {
    const errs: Record<string, string> = {}

    if (!title.trim() || title.trim().length < 3) {
      errs.title = 'Keterangan pemasukan minimal 3 karakter.'
    }

    const numAmount = Number(amount)
    if (!amount.trim() || isNaN(numAmount) || numAmount <= 0) {
      errs.amount = 'Nominal harus berupa angka lebih besar dari Rp 0.'
    } else if (numAmount > 1_000_000_000) {
      errs.amount = 'Nominal maksimal Rp 1.000.000.000.'
    }

    if (!incomeDate) {
      errs.incomeDate = 'Tanggal penerimaan wajib diisi.'
    }

    setFieldErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    setErrorMessage(null)

    startTransition(async () => {
      const payload = {
        title: title.trim(),
        category,
        amount: Number(amount),
        incomeDate,
        paymentMethod,
        sourceName: sourceName.trim() || null,
        proofFileUrl: proofFileUrl || null,
        notes: notes.trim() || null,
      }

      const res = isEditing && incomeToEdit
        ? await updateIncomeAction(tournamentId, incomeToEdit.id, {
            ...payload,
            id: incomeToEdit.id,
          })
        : await createIncomeAction(tournamentId, payload)

      if (!res.success) {
        setErrorMessage(res.error || 'Gagal menyimpan catatan pemasukan.')
        if (res.fieldErrors) {
          const mapped: Record<string, string> = {}
          Object.entries(res.fieldErrors).forEach(([k, v]) => {
            if (v && v.length > 0) mapped[k] = v[0]
          })
          setFieldErrors(mapped)
        }
        return
      }

      router.refresh()
      onClose()
    })
  }

  return (
    <Modal isOpen={true} onClose={onClose}>
      {/* Modal Dialog */}
      <div
        className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto border-3 border-black bg-white p-5 sm:p-6 shadow-[8px_8px_0px_0px_#000] cursor-auto select-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b-2 border-black pb-3">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center border-2 border-black bg-[#D4F5C4] shadow-[2px_2px_0px_0px_#000]">
              <Coins size={22} className="text-black" />
            </div>
            <div>
              <h2 className="font-heading text-lg sm:text-xl font-black uppercase text-black">
                {isEditing ? 'Edit Pemasukan Lain' : 'Catat Pemasukan Lain & Sponsor'}
              </h2>
              <p className="font-body text-xs text-gray-600">
                Catat dana dari sponsorship, donasi, penjualan tiket, dana desa, atau sewa stan.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="border-2 border-black bg-white p-1 hover:bg-[#FFD6E0] transition-colors shadow-[2px_2px_0px_0px_#000]"
          >
            <X size={18} className="text-black" />
          </button>
        </div>

        {/* Global Error Banner */}
        {errorMessage && (
          <div className="mt-4 flex items-center gap-2 border-2 border-black bg-[#FFD6E0] p-3 text-xs font-bold text-red-900 shadow-[2px_2px_0px_0px_#000]">
            <AlertTriangle size={16} className="text-red-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Judul Pemasukan */}
          <div>
            <label className="block font-heading text-xs font-black uppercase text-black mb-1">
              Keterangan / Nama Pemasukan <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value)
                if (fieldErrors.title) setFieldErrors((p) => ({ ...p, title: '' }))
              }}
              disabled={isPending}
              placeholder="Contoh: Sponsor Utama Bank Nagari, Bantuan Dana Pemuda Desa, Tiket Hari ke-1"
              className={`w-full border-2 px-3 py-2 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] focus:outline-none ${
                fieldErrors.title ? 'border-red-600 bg-red-50' : 'border-black bg-white'
              }`}
            />
            {fieldErrors.title && (
              <p className="mt-1 flex items-center gap-1 text-[11px] font-bold text-red-600">
                <AlertCircle size={12} />
                <span>{fieldErrors.title}</span>
              </p>
            )}
          </div>

          {/* Kategori Pemasukan */}
          <div>
            <label className="block font-heading text-xs font-black uppercase text-black mb-1">
              Kategori Pemasukan <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {CATEGORY_OPTIONS.map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setCategory(cat)}
                  disabled={isPending}
                  className={`border-2 border-black px-3 py-2 text-left text-xs font-bold transition-all ${
                    category === cat
                      ? 'bg-black text-white shadow-[2px_2px_0px_0px_#000]'
                      : 'bg-white text-black hover:bg-gray-100'
                  }`}
                >
                  {INCOME_CATEGORY_LABEL[cat]}
                </button>
              ))}
            </div>
          </div>

          {/* Nominal Pemasukan */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block font-heading text-xs font-black uppercase text-black">
                Nominal Pemasukan (Rp) <span className="text-red-500">*</span>
              </label>
              {amount && !isNaN(Number(amount)) && Number(amount) > 0 && (
                <span className="font-heading text-xs font-black text-green-700">
                  {formatRupiah(Number(amount))}
                </span>
              )}
            </div>
            <input
              type="number"
              min={0}
              step="any"
              required
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value)
                if (fieldErrors.amount) setFieldErrors((p) => ({ ...p, amount: '' }))
              }}
              disabled={isPending}
              placeholder="0"
              className={`w-full border-2 px-3 py-2 text-sm font-bold text-black shadow-[2px_2px_0px_0px_#000] focus:outline-none ${
                fieldErrors.amount ? 'border-red-600 bg-red-50' : 'border-black bg-white'
              }`}
            />
            {fieldErrors.amount && (
              <p className="mt-1 flex items-center gap-1 text-[11px] font-bold text-red-600">
                <AlertCircle size={12} />
                <span>{fieldErrors.amount}</span>
              </p>
            )}

            {/* Quick Presets */}
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="text-[10px] font-bold text-gray-500 self-center mr-1">
                + Cepat:
              </span>
              {QUICK_AMOUNTS.map((val) => (
                <button
                  type="button"
                  key={val}
                  onClick={() => addQuickAmount(val)}
                  disabled={isPending}
                  className="border border-black bg-[#F8F9FA] hover:bg-[#D4F5C4] px-2 py-0.5 text-[11px] font-bold text-black shadow-[1px_1px_0px_0px_#000]"
                >
                  +{val >= 1000000 ? `${val / 1000000}jt` : `${val / 1000}rb`}
                </button>
              ))}
            </div>
          </div>

          {/* Grid: Tanggal, Metode, Instansi/Sponsor */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Tanggal */}
            <div>
              <label className="block font-heading text-xs font-black uppercase text-black mb-1">
                Tanggal Diterima <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                required
                value={incomeDate}
                onChange={(e) => setIncomeDate(e.target.value)}
                disabled={isPending}
                className="w-full border-2 border-black bg-white px-3 py-2 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] focus:outline-none"
              />
            </div>

            {/* Metode Penerimaan */}
            <div>
              <label className="block font-heading text-xs font-black uppercase text-black mb-1">
                Metode Terima <span className="text-red-500">*</span>
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                disabled={isPending}
                className="w-full border-2 border-black bg-white px-3 py-2 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] focus:outline-none"
              >
                {(['TRANSFER', 'CASH', 'EWALLET', 'OTHER'] as PaymentMethod[]).map((m) => (
                  <option key={m} value={m}>
                    {PAYMENT_METHOD_LABEL[m] || m}
                  </option>
                ))}
              </select>
            </div>

            {/* Nama Instansi / Sponsor */}
            <div>
              <label className="block font-heading text-xs font-black uppercase text-black mb-1">
                Sponsor / Sumber Dana (Opsional)
              </label>
              <input
                type="text"
                maxLength={100}
                value={sourceName}
                onChange={(e) => setSourceName(e.target.value)}
                disabled={isPending}
                placeholder="Contoh: PT Semen Padang, Pemuda RW 02"
                className="w-full border-2 border-black bg-white px-3 py-2 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] focus:outline-none"
              />
            </div>
          </div>

          {/* Upload Bukti Pembayaran / Surat Kemitraan */}
          <div>
            <label className="block font-heading text-xs font-black uppercase text-black mb-1">
              Foto Bukti Transfer / Kwitansi / Dokumen (Opsional)
            </label>
            <ImageUpload
              value={proofFileUrl}
              onChange={(url) => setProofFileUrl(url)}
              folder="incomes"
              label="Unggah Bukti Pemasukan / Struk"
              description="Format JPG, PNG, atau WebP (maks. 5MB)"
              disabled={isPending}
            />
          </div>

          {/* Catatan / Keterangan */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block font-heading text-xs font-black uppercase text-black">
                Catatan Tambahan (Opsional)
              </label>
              <span className="text-[10px] text-gray-500">{notes.length}/500</span>
            </div>
            <textarea
              rows={2}
              maxLength={500}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              disabled={isPending}
              placeholder="Catatan nomor rekening pengirim, syarat penayangan spanduk sponsor, dll..."
              className="w-full border-2 border-black bg-white px-3 py-2 text-xs font-medium text-black shadow-[2px_2px_0px_0px_#000] focus:outline-none"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t-2 border-black">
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
              className="inline-flex items-center gap-2 border-2 border-black bg-black px-5 py-2 font-heading text-xs font-black uppercase text-white shadow-[3px_3px_0px_0px_#000] hover:bg-gray-800 disabled:opacity-50"
            >
              {isPending ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <span>{isEditing ? 'Perbarui Pemasukan' : 'Simpan Pemasukan'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  )
}
