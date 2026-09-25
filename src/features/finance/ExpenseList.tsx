// src/features/finance/ExpenseList.tsx
'use client'

import { useState, useMemo, useTransition } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import {
  Receipt,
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
  CheckCircle2,
  FileText,
} from 'lucide-react'
import { ExpenseCategory } from '@prisma/client'
import { ExpenseRecordItem } from '@/services/finance.service'
import { EXPENSE_CATEGORY_LABEL, EXPENSE_CATEGORY_COLOR } from '@/constants/finance'
import { PAYMENT_METHOD_LABEL } from '@/constants/payment'
import { formatRupiah, formatDate } from '@/lib/utils'
import { ExpenseModal } from './ExpenseModal'
import { deleteExpenseAction } from './actions'

interface ExpenseListProps {
  tournamentId: string
  expenses: ExpenseRecordItem[]
  totalRegistrationIncome: number
  totalOtherIncome: number
}

export function ExpenseList({
  tournamentId,
  expenses,
}: ExpenseListProps) {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL')

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [expenseToEdit, setExpenseToEdit] = useState<ExpenseRecordItem | null>(null)
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null)

  // Delete State
  const [expenseToDelete, setExpenseToDelete] = useState<ExpenseRecordItem | null>(null)
  const [isDeleting, startDeleteTransition] = useTransition()
  const [deleteError, setDeleteError] = useState<string | null>(null)

  // Filtered expenses
  const filteredExpenses = useMemo(() => {
    return expenses.filter((item) => {
      if (selectedCategory !== 'ALL' && item.category !== selectedCategory) {
        return false
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase()
        const matchTitle = item.title.toLowerCase().includes(q)
        const matchRecipient = item.recipient?.toLowerCase().includes(q) || false
        const matchNotes = item.notes?.toLowerCase().includes(q) || false
        if (!matchTitle && !matchRecipient && !matchNotes) return false
      }

      return true
    })
  }, [expenses, selectedCategory, searchQuery])

  // Aggregate stats
  const totalFilteredAmount = useMemo(() => {
    return filteredExpenses.reduce((acc, curr) => acc + curr.amount, 0)
  }, [filteredExpenses])

  const totalAllAmount = useMemo(() => {
    return expenses.reduce((acc, curr) => acc + curr.amount, 0)
  }, [expenses])

  const handleDelete = () => {
    if (!expenseToDelete) return
    setDeleteError(null)

    startDeleteTransition(async () => {
      const res = await deleteExpenseAction(tournamentId, expenseToDelete.id)
      if (!res.success) {
        setDeleteError(res.error || 'Gagal menghapus catatan pengeluaran.')
        return
      }

      setExpenseToDelete(null)
      router.refresh()
    })
  }

  return (
    <div className="space-y-6">
      {/* Top Bar: Action & Stats Summary */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-2 border-black bg-white p-4 nb-shadow">
        <div>
          <span className="font-body text-xs font-bold uppercase tracking-wider text-gray-500">
            Total Seluruh Pengeluaran Terdata
          </span>
          <div className="flex items-baseline gap-3 mt-0.5">
            <h2 className="font-heading text-2xl sm:text-3xl font-black text-red-600">
              {formatRupiah(totalAllAmount)}
            </h2>
            <span className="border border-black bg-[#FFD6E0] px-2 py-0.5 font-heading text-xs font-black text-black">
              {expenses.length} Transaksi
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 border-2 border-black bg-black px-5 py-3 font-heading text-xs sm:text-sm font-black uppercase text-white shadow-[4px_4px_0px_0px_#000] hover:bg-gray-800 transition-all hover:translate-x-0.5 hover:translate-y-0.5"
        >
          <PlusCircle size={18} />
          <span>Catat Pengeluaran Baru</span>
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
            placeholder="Cari pengeluaran, vendor, atau catatan..."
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
            <option value="ALL">Semua Kategori Pengeluaran</option>
            {Object.entries(EXPENSE_CATEGORY_LABEL).map(([key, label]) => (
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
            Menampilkan {filteredExpenses.length} dari {expenses.length} transaksi (Subtotal:{' '}
            <strong className="text-red-700">{formatRupiah(totalFilteredAmount)}</strong>)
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
      {filteredExpenses.length === 0 ? (
        <div className="border-3 border-black bg-white p-12 text-center nb-shadow space-y-3">
          <div className="flex size-14 items-center justify-center border-2 border-black bg-[#FFD6E0] mx-auto shadow-[3px_3px_0px_0px_#000]">
            <Receipt size={28} className="text-black" />
          </div>
          <h3 className="font-heading text-lg font-black text-black">
            {expenses.length === 0
              ? 'Belum Ada Pengeluaran Dicatat'
              : 'Tidak Ada Transaksi Sesuai Filter'}
          </h3>
          <p className="font-body text-xs sm:text-sm text-gray-600 max-w-md mx-auto">
            {expenses.length === 0
              ? 'Mulai dokumentasikan seluruh pengeluaran operasional turnamen agar arus kas dan LPJ tetap transparan.'
              : 'Coba ubah kata kunci pencarian atau ganti kategori pengeluaran.'}
          </p>
          {expenses.length === 0 && (
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(true)}
              className="mt-2 inline-flex items-center gap-2 border-2 border-black bg-black px-4 py-2 font-heading text-xs font-black uppercase text-white shadow-[3px_3px_0px_0px_#000] hover:bg-gray-800"
            >
              <PlusCircle size={14} /> Catat Pengeluaran Pertama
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
                  <th className="p-3">Tanggal</th>
                  <th className="p-3">Keterangan Pengeluaran</th>
                  <th className="p-3">Kategori</th>
                  <th className="p-3">Penerima / Metode</th>
                  <th className="p-3 text-right">Nominal</th>
                  <th className="p-3 text-center">Nota</th>
                  <th className="p-3 text-center w-24">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/20 font-body">
                {filteredExpenses.map((exp, idx) => {
                  const catStyle = EXPENSE_CATEGORY_COLOR[exp.category] || {
                    bg: '#F1F5F9',
                    text: '#000',
                  }

                  return (
                    <tr key={exp.id} className="hover:bg-amber-50/40 transition-colors">
                      {/* No */}
                      <td className="p-3 text-center font-bold text-gray-500">
                        {idx + 1}
                      </td>

                      {/* Tanggal */}
                      <td className="p-3 whitespace-nowrap font-bold text-gray-700">
                        {formatDate(exp.expenseDate)}
                      </td>

                      {/* Keterangan */}
                      <td className="p-3">
                        <div className="font-heading font-black text-black text-sm">
                          {exp.title}
                        </div>
                        {exp.notes && (
                          <div className="text-[11px] text-gray-500 mt-0.5 line-clamp-1 italic">
                            &quot;{exp.notes}&quot;
                          </div>
                        )}
                        {exp.recordedByName && (
                          <div className="text-[10px] text-gray-400 mt-0.5">
                            Dicatat oleh: {exp.recordedByName}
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
                          {exp.categoryLabel}
                        </span>
                      </td>

                      {/* Penerima / Metode */}
                      <td className="p-3">
                        <div className="font-bold text-black">
                          {exp.recipient || <span className="text-gray-400">-</span>}
                        </div>
                        <div className="text-[10px] text-gray-500">
                          {PAYMENT_METHOD_LABEL[exp.paymentMethod] || exp.paymentMethod}
                        </div>
                      </td>

                      {/* Nominal */}
                      <td className="p-3 text-right whitespace-nowrap font-heading font-black text-red-600 text-sm">
                        {formatRupiah(exp.amount)}
                      </td>

                      {/* Nota Struk */}
                      <td className="p-3 text-center">
                        {exp.receiptFileUrl ? (
                          <button
                            type="button"
                            onClick={() => setPreviewImageUrl(exp.receiptFileUrl)}
                            className="inline-flex items-center gap-1 border border-black bg-white px-1.5 py-1 text-[10px] font-bold text-black shadow-[1px_1px_0px_0px_#000] hover:bg-[#FFE27A]"
                            title="Lihat Nota"
                          >
                            <ExternalLink size={12} />
                            <span>Nota</span>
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
                            onClick={() => setExpenseToEdit(exp)}
                            className="border border-black bg-white p-1 text-black shadow-[1px_1px_0px_0px_#000] hover:bg-[#FFE27A] transition-colors"
                            title="Edit Pengeluaran"
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setExpenseToDelete(exp)}
                            className="border border-black bg-white p-1 text-red-600 shadow-[1px_1px_0px_0px_#000] hover:bg-red-50 hover:text-red-700 transition-colors"
                            title="Hapus Pengeluaran"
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

      {/* Modal Buat / Edit Pengeluaran */}
      <ExpenseModal
        isOpen={isCreateModalOpen || Boolean(expenseToEdit)}
        onClose={() => {
          setIsCreateModalOpen(false)
          setExpenseToEdit(null)
        }}
        tournamentId={tournamentId}
        expenseToEdit={expenseToEdit}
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
                Foto Bukti / Nota Pengeluaran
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
                alt="Nota Pengeluaran"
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
      {expenseToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => !isDeleting && setExpenseToDelete(null)}
          />
          <div className="relative border-3 border-black bg-white p-5 max-w-md w-full shadow-[8px_8px_0px_0px_#000] z-10 space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex size-10 items-center justify-center border-2 border-black bg-[#FFD6E0] shrink-0 shadow-[2px_2px_0px_0px_#000]">
                <AlertTriangle size={20} className="text-red-600" />
              </div>
              <div>
                <h3 className="font-heading text-base font-black uppercase text-black">
                  Hapus Catatan Pengeluaran?
                </h3>
                <p className="font-body text-xs text-gray-600 mt-1">
                  Pengeluaran <strong>&quot;{expenseToDelete.title}&quot;</strong> senilai{' '}
                  <strong className="text-red-600">{formatRupiah(expenseToDelete.amount)}</strong> akan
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
                onClick={() => setExpenseToDelete(null)}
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
