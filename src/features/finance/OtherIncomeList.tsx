// src/features/finance/OtherIncomeList.tsx
'use client'

import { useState, useMemo, useTransition } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import {
  Coins,
  PlusCircle,
  Search,
  Filter,
  Trash2,
  Edit,
  ExternalLink,
  Calendar,
  Building2,
  DollarSign,
  AlertTriangle,
  X,
  Loader2,
} from 'lucide-react'
import { IncomeCategory } from '@prisma/client'
import { IncomeRecordItem } from '@/services/finance.service'
import { INCOME_CATEGORY_LABEL, INCOME_CATEGORY_COLOR } from '@/constants/finance'
import { PAYMENT_METHOD_LABEL } from '@/constants/payment'
import { formatRupiah, formatDate } from '@/lib/utils'
import { IncomeModal } from './IncomeModal'
import { deleteIncomeAction } from './actions'

interface OtherIncomeListProps {
  tournamentId: string
  incomes: IncomeRecordItem[]
}

export function OtherIncomeList({
  tournamentId,
  incomes,
}: OtherIncomeListProps) {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL')

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [incomeToEdit, setIncomeToEdit] = useState<IncomeRecordItem | null>(null)
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null)

  // Delete State
  const [incomeToDelete, setIncomeToDelete] = useState<IncomeRecordItem | null>(null)
  const [isDeleting, startDeleteTransition] = useTransition()
  const [deleteError, setDeleteError] = useState<string | null>(null)

  // Filtered incomes
  const filteredIncomes = useMemo(() => {
    return incomes.filter((item) => {
      if (selectedCategory !== 'ALL' && item.category !== selectedCategory) {
        return false
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase()
        const matchTitle = item.title.toLowerCase().includes(q)
        const matchSource = item.sourceName?.toLowerCase().includes(q) || false
        const matchNotes = item.notes?.toLowerCase().includes(q) || false
        if (!matchTitle && !matchSource && !matchNotes) return false
      }

      return true
    })
  }, [incomes, selectedCategory, searchQuery])

  // Aggregate stats
  const totalFilteredAmount = useMemo(() => {
    return filteredIncomes.reduce((acc, curr) => acc + curr.amount, 0)
  }, [filteredIncomes])

  const totalAllAmount = useMemo(() => {
    return incomes.reduce((acc, curr) => acc + curr.amount, 0)
  }, [incomes])

  const handleDelete = () => {
    if (!incomeToDelete) return
    setDeleteError(null)

    startDeleteTransition(async () => {
      const res = await deleteIncomeAction(tournamentId, incomeToDelete.id)
      if (!res.success) {
        setDeleteError(res.error || 'Gagal menghapus catatan pemasukan.')
        return
      }

      setIncomeToDelete(null)
      router.refresh()
    })
  }

  return (
    <div className="space-y-6">
      {/* Top Bar: Action & Stats Summary */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-2 border-black bg-white p-4 nb-shadow">
        <div>
          <span className="font-body text-xs font-bold uppercase tracking-wider text-gray-500">
            Total Pemasukan Tambahan & Sponsor
          </span>
          <div className="flex items-baseline gap-3 mt-0.5">
            <h2 className="font-heading text-2xl sm:text-3xl font-black text-green-700">
              {formatRupiah(totalAllAmount)}
            </h2>
            <span className="border border-black bg-[#D4F5C4] px-2 py-0.5 font-heading text-xs font-black text-black">
              {incomes.length} Transaksi
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 border-2 border-black bg-black px-5 py-3 font-heading text-xs sm:text-sm font-black uppercase text-white shadow-[4px_4px_0px_0px_#000] hover:bg-gray-800 transition-all hover:translate-x-0.5 hover:translate-y-0.5"
        >
          <PlusCircle size={18} />
          <span>Catat Pemasukan Baru</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari pemasukan, nama sponsor, atau catatan..."
            className="w-full border-2 border-black bg-white pl-10 pr-3 py-2 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] focus:outline-none placeholder:text-gray-400"
          />
        </div>

        {/* Category Select Filter */}
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-gray-600 shrink-0 hidden sm:block" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="border-2 border-black bg-white px-3 py-2 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] focus:outline-none"
          >
            <option value="ALL">Semua Kategori Pemasukan</option>
            {Object.entries(INCOME_CATEGORY_LABEL).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Filter Notification */}
      {(selectedCategory !== 'ALL' || searchQuery.trim()) && (
        <div className="flex items-center justify-between border border-black bg-[#FFF2B2] p-2.5 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000]">
          <span>
            Menampilkan {filteredIncomes.length} dari {incomes.length} transaksi (Subtotal:{' '}
            <strong className="text-green-800">{formatRupiah(totalFilteredAmount)}</strong>)
          </span>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('ALL')
              setSearchQuery('')
            }}
            className="text-xs underline hover:text-gray-700"
          >
            Reset Filter
          </button>
        </div>
      )}

      {/* Table / List */}
      {filteredIncomes.length === 0 ? (
        <div className="border-3 border-black bg-white p-12 text-center nb-shadow space-y-3">
          <div className="flex size-14 items-center justify-center border-2 border-black bg-[#D4F5C4] mx-auto shadow-[3px_3px_0px_0px_#000]">
            <Coins size={28} className="text-black" />
          </div>
          <h3 className="font-heading text-lg font-black text-black">
            {incomes.length === 0
              ? 'Belum Ada Pemasukan Lain Dicatat'
              : 'Tidak Ada Transaksi Sesuai Filter'}
          </h3>
          <p className="font-body text-xs sm:text-sm text-gray-600 max-w-md mx-auto">
            {incomes.length === 0
              ? 'Catat dana sponsor, donasi tokoh masyarakat, hibah pemerintah, tiket, atau uang sewa tenda UMKM.'
              : 'Coba ubah kata kunci pencarian atau ganti kategori pemasukan.'}
          </p>
          {incomes.length === 0 && (
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(true)}
              className="mt-2 inline-flex items-center gap-2 border-2 border-black bg-black px-4 py-2 font-heading text-xs font-black uppercase text-white shadow-[3px_3px_0px_0px_#000] hover:bg-gray-800"
            >
              <PlusCircle size={14} /> Catat Pemasukan Pertama
            </button>
          )}
        </div>
      ) : (
        <div className="border-3 border-black bg-white nb-shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b-2 border-black bg-[#F8F9FA] font-heading font-black uppercase tracking-wider text-black">
                  <th className="p-3 w-10 text-center">No</th>
                  <th className="p-3">Tanggal Terima</th>
                  <th className="p-3">Sumber / Keterangan</th>
                  <th className="p-3">Kategori</th>
                  <th className="p-3">Sponsor / Instansi</th>
                  <th className="p-3 text-right">Nominal</th>
                  <th className="p-3 text-center">Bukti</th>
                  <th className="p-3 text-center w-24">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/20 font-body">
                {filteredIncomes.map((inc, idx) => {
                  const catStyle = INCOME_CATEGORY_COLOR[inc.category] || {
                    bg: '#F1F5F9',
                    text: '#000',
                  }

                  return (
                    <tr key={inc.id} className="hover:bg-green-50/40 transition-colors">
                      {/* No */}
                      <td className="p-3 text-center font-bold text-gray-500">
                        {idx + 1}
                      </td>

                      {/* Tanggal */}
                      <td className="p-3 whitespace-nowrap font-bold text-gray-700">
                        {formatDate(inc.incomeDate)}
                      </td>

                      {/* Keterangan */}
                      <td className="p-3">
                        <div className="font-heading font-black text-black text-sm">
                          {inc.title}
                        </div>
                        {inc.notes && (
                          <div className="text-[11px] text-gray-500 mt-0.5 line-clamp-1 italic">
                            &quot;{inc.notes}&quot;
                          </div>
                        )}
                        {inc.recordedByName && (
                          <div className="text-[10px] text-gray-400 mt-0.5">
                            Dicatat oleh: {inc.recordedByName}
                          </div>
                        )}
                      </td>

                      {/* Kategori Badge */}
                      <td className="p-3 whitespace-nowrap">
                        <span
                          className="inline-block border border-black px-2 py-0.5 text-[10px] font-heading font-black uppercase shadow-[1px_1px_0px_0px_#000]"
                          style={{
                            backgroundColor: catStyle.bg,
                            color: catStyle.text,
                          }}
                        >
                          {inc.categoryLabel}
                        </span>
                      </td>

                      {/* Sponsor / Instansi */}
                      <td className="p-3">
                        <div className="font-bold text-black">
                          {inc.sourceName || <span className="text-gray-400">-</span>}
                        </div>
                        <div className="text-[10px] text-gray-500">
                          {PAYMENT_METHOD_LABEL[inc.paymentMethod] || inc.paymentMethod}
                        </div>
                      </td>

                      {/* Nominal */}
                      <td className="p-3 text-right whitespace-nowrap font-heading font-black text-green-700 text-sm">
                        {formatRupiah(inc.amount)}
                      </td>

                      {/* Bukti Transfer */}
                      <td className="p-3 text-center">
                        {inc.proofFileUrl ? (
                          <button
                            type="button"
                            onClick={() => setPreviewImageUrl(inc.proofFileUrl)}
                            className="inline-flex items-center gap-1 border border-black bg-white px-1.5 py-1 text-[10px] font-bold text-black shadow-[1px_1px_0px_0px_#000] hover:bg-[#D4F5C4]"
                            title="Lihat Bukti"
                          >
                            <ExternalLink size={12} />
                            <span>Bukti</span>
                          </button>
                        ) : (
                          <span className="text-[10px] text-gray-400 italic">Tidak ada</span>
                        )}
                      </td>

                      {/* Aksi */}
                      <td className="p-3 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setIncomeToEdit(inc)}
                            className="border border-black bg-white p-1 text-black shadow-[1px_1px_0px_0px_#000] hover:bg-[#FFE27A] transition-colors"
                            title="Edit Pemasukan"
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setIncomeToDelete(inc)}
                            className="border border-black bg-white p-1 text-red-600 shadow-[1px_1px_0px_0px_#000] hover:bg-red-50 hover:text-red-700 transition-colors"
                            title="Hapus Pemasukan"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Buat / Edit Pemasukan */}
      <IncomeModal
        isOpen={isCreateModalOpen || Boolean(incomeToEdit)}
        onClose={() => {
          setIsCreateModalOpen(false)
          setIncomeToEdit(null)
        }}
        tournamentId={tournamentId}
        incomeToEdit={incomeToEdit}
      />

      {/* Image Preview Modal */}
      {previewImageUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setPreviewImageUrl(null)}
          />
          <div className="relative border-3 border-black bg-white p-3 shadow-[8px_8px_0px_0px_#000] max-w-xl max-h-[85vh] overflow-hidden z-10 flex flex-col">
            <div className="flex items-center justify-between border-b-2 border-black pb-2 mb-2">
              <span className="font-heading text-xs font-black uppercase text-black">
                Foto Bukti / Struk Pemasukan
              </span>
              <button
                type="button"
                onClick={() => setPreviewImageUrl(null)}
                className="border border-black p-1 hover:bg-[#FFD6E0]"
              >
                <X size={16} />
              </button>
            </div>
            <div className="relative flex-1 overflow-auto flex items-center justify-center bg-gray-100 min-h-[300px]">
              <Image
                src={previewImageUrl}
                alt="Bukti Pemasukan"
                width={800}
                height={800}
                className="max-h-[70vh] w-auto object-contain border border-black"
                unoptimized
              />
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal (Neo-Brutalist, no window.confirm) */}
      {incomeToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => !isDeleting && setIncomeToDelete(null)}
          />
          <div className="relative border-3 border-black bg-white p-5 max-w-md w-full shadow-[8px_8px_0px_0px_#000] z-10 space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex size-10 items-center justify-center border-2 border-black bg-[#FFD6E0] shrink-0 shadow-[2px_2px_0px_0px_#000]">
                <AlertTriangle size={20} className="text-red-600" />
              </div>
              <div>
                <h3 className="font-heading text-base font-black uppercase text-black">
                  Hapus Catatan Pemasukan?
                </h3>
                <p className="font-body text-xs text-gray-600 mt-1">
                  Pemasukan <strong>&quot;{incomeToDelete.title}&quot;</strong> senilai{' '}
                  <strong className="text-green-700">{formatRupiah(incomeToDelete.amount)}</strong> akan
                  dihapus dari catatan kas turnamen.
                </p>
              </div>
            </div>

            {deleteError && (
              <div className="border border-red-600 bg-red-50 p-2 text-xs font-bold text-red-600">
                {deleteError}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t-2 border-black">
              <button
                type="button"
                onClick={() => setIncomeToDelete(null)}
                disabled={isDeleting}
                className="border-2 border-black bg-white px-3 py-1.5 font-heading text-xs font-black uppercase text-black hover:bg-gray-100 shadow-[2px_2px_0px_0px_#000] disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                className="inline-flex items-center gap-1.5 border-2 border-black bg-red-600 px-4 py-1.5 font-heading text-xs font-black uppercase text-white hover:bg-red-700 shadow-[2px_2px_0px_0px_#000] disabled:opacity-50"
              >
                {isDeleting ? (
                  <>
                    <Loader2 size={12} className="animate-spin" />
                    <span>Menghapus...</span>
                  </>
                ) : (
                  <span>Ya, Hapus</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
