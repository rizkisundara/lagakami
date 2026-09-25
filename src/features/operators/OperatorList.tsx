// src/features/operators/OperatorList.tsx
'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  Search,
  UserPlus,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Activity,
  Whistle,
  ShieldCheck,
} from 'lucide-react'
import { CreateOperatorModal } from './CreateOperatorModal'
import { EditOperatorModal, type OperatorToEdit } from './EditOperatorModal'
import { handleToggleOperatorStatus, handleDeleteOperator } from './actions'

export interface OperatorItem {
  id: string
  supabaseAuthId: string
  email: string
  fullName: string
  isActive: boolean
  createdAt: string | Date
  createdById?: string | null
  accessibleCount: number
  isGlobal: boolean
  creatorName?: string
  creatorRole?: string
  isOwnOperator: boolean
  _count?: {
    matchConfirms: number
  }
}

interface OperatorListProps {
  initialOperators: OperatorItem[]
  currentUserId: string
  isSuperAdmin?: boolean
  myTournamentCount?: number
}

export function OperatorList({
  initialOperators,
  currentUserId,
  isSuperAdmin = false,
  myTournamentCount = 0,
}: OperatorListProps) {
  const router = useRouter()
  const [, startTransition] = useTransition()

  // State Filter & Search
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL')

  // Modal State
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingOperator, setEditingOperator] = useState<OperatorToEdit | null>(null)
  const [deletingOperator, setDeletingOperator] = useState<OperatorItem | null>(null)
  const [actionMessage, setActionMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // Filter logic
  const filteredOperators = initialOperators.filter((op) => {
    const matchesSearch =
      op.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      op.email.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'ACTIVE' && op.isActive) ||
      (statusFilter === 'INACTIVE' && !op.isActive)

    return matchesSearch && matchesStatus
  })

  function refreshData() {
    startTransition(() => {
      router.refresh()
    })
  }

  async function handleToggleStatus(opId: string) {
    setActionMessage(null)
    const res = await handleToggleOperatorStatus(opId)
    if (res.success) {
      setActionMessage({ type: 'success', text: res.message || 'Status berhasil diubah.' })
      refreshData()
    } else {
      setActionMessage({ type: 'error', text: res.error || 'Gagal mengubah status.' })
    }
  }

  async function confirmDelete() {
    if (!deletingOperator) return
    setIsDeleting(true)
    setActionMessage(null)

    const res = await handleDeleteOperator(deletingOperator.id)
    if (res.success) {
      setActionMessage({ type: 'success', text: res.message || 'Akun berhasil dihapus.' })
      setDeletingOperator(null)
      refreshData()
    } else {
      setActionMessage({ type: 'error', text: res.error || 'Gagal menghapus akun.' })
    }
    setIsDeleting(false)
  }

  return (
    <div className="space-y-6">
      {/* Toast Alert Feedback */}
      {actionMessage && (
        <div
          className={`flex items-center justify-between border-2 border-black p-3.5 shadow-[3px_3px_0px_0px_#000] text-xs font-bold ${
            actionMessage.type === 'success'
              ? 'bg-[#D4F5C4] text-green-900'
              : 'bg-[#FFD6CC] text-red-900'
          }`}
        >
          <div className="flex items-center gap-2">
            {actionMessage.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0" />
            )}
            <span>{actionMessage.text}</span>
          </div>
          <button
            onClick={() => setActionMessage(null)}
            className="text-xs uppercase font-heading hover:underline ml-4"
          >
            Tutup
          </button>
        </div>
      )}

      {/* FILTER & PENCARIAN & ACTION BAR */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between border-3 border-black bg-white p-4 shadow-[4px_4px_0px_0px_#000]">
        <div className="flex flex-1 flex-col sm:flex-row gap-3">
          {/* Input Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
            <input
              type="text"
              placeholder="Cari nama atau email wasit..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full border-2 border-black pl-9 pr-3 py-2 font-body text-xs sm:text-sm text-black focus:bg-[#FEF08A] focus:outline-none shadow-[2px_2px_0px_0px_#000]"
            />
          </div>

          {/* Filter Status */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | 'ACTIVE' | 'INACTIVE')}
            className="border-2 border-black px-3 py-2 font-body text-xs sm:text-sm text-black bg-white focus:bg-[#FEF08A] focus:outline-none shadow-[2px_2px_0px_0px_#000]"
          >
            <option value="ALL">Semua Status</option>
            <option value="ACTIVE">Hanya Aktif</option>
            <option value="INACTIVE">Hanya Non-Aktif</option>
          </select>
        </div>

        {/* Tombol Tambah Wasit */}
        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2 border-2 border-black bg-[#FEF08A] px-4 py-2 font-heading text-xs sm:text-sm font-black uppercase text-black shadow-[3px_3px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_#000] transition-all shrink-0"
        >
          <UserPlus className="h-4 w-4" />
          + Tambah Wasit/Operator
        </button>
      </div>

      {/* DAFTAR WASIT / TABEL */}
      <div className="border-3 border-black bg-white shadow-[4px_4px_0px_0px_#000] overflow-hidden">
        {filteredOperators.length === 0 ? (
          <div className="p-12 text-center">
            <div className="mx-auto size-14 border-2 border-black bg-[#FFF3B0] flex items-center justify-center shadow-[3px_3px_0px_0px_#000] mb-3">
              <Activity className="h-7 w-7 text-black" />
            </div>
            <h3 className="font-heading text-base font-black text-black">
              {searchTerm || statusFilter !== 'ALL'
                ? 'Tidak ada wasit yang sesuai filter.'
                : 'Belum Ada Akun Wasit / Operator'}
            </h3>
            <p className="mt-1 font-body text-xs text-gray-600 max-w-md mx-auto">
              {searchTerm || statusFilter !== 'ALL'
                ? 'Coba atur ulang kata kunci pencarian atau status filter Anda.'
                : 'Buat akun operator/wasit untuk membantu input skor per set dan pengaturan jadwal di seluruh turnamen Anda.'}
            </p>
            {(!searchTerm && statusFilter === 'ALL') && (
              <button
                type="button"
                onClick={() => setIsCreateOpen(true)}
                className="mt-4 inline-flex items-center gap-2 border-2 border-black bg-[#FEF08A] px-4 py-2 font-heading text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-yellow-300"
              >
                <UserPlus className="h-4 w-4" />
                Tambah Wasit Pertama
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-3 border-black bg-black text-white font-heading text-xs uppercase tracking-wider">
                  <th className="p-3.5">Nama & Kontak Wasit</th>
                  <th className="p-3.5 text-center">Hak Akses Turnamen</th>
                  <th className="p-3.5 text-center">Status</th>
                  <th className="p-3.5 text-center">Skor Disahkan</th>
                  <th className="p-3.5 text-center">Terdaftar</th>
                  <th className="p-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-black/10 font-body text-xs sm:text-sm">
                {filteredOperators.map((op) => (
                  <tr key={op.id} className="hover:bg-yellow-50/50 transition-colors">
                    {/* Nama & Email */}
                    <td className="p-3.5">
                      <div className="flex items-center gap-3">
                        <div className="size-9 rounded-full border-2 border-black bg-[#FFF3B0] flex items-center justify-center font-heading text-xs font-bold shadow-[1px_1px_0px_0px_#000] shrink-0">
                          {op.fullName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-heading font-black text-black leading-tight">
                            {op.fullName}
                          </p>
                          <p className="font-body text-xs text-gray-600 mt-0.5">
                            {op.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Cakupan Turnamen */}
                    <td className="p-3.5 text-center">
                      {op.isGlobal ? (
                        <div className="inline-flex flex-col items-center">
                          <span className="inline-flex items-center gap-1 border-2 border-black bg-[#D4F5C4] px-2.5 py-1 text-[11px] font-bold text-black shadow-[1px_1px_0px_0px_#000]">
                            <ShieldCheck className="h-3 w-3" />
                            Semua Turnamen ({op.accessibleCount})
                          </span>
                          {isSuperAdmin && (
                            <span className="text-[10px] text-gray-500 font-bold mt-0.5">
                              Wasit Global
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="inline-flex flex-col items-center">
                          <span className="inline-flex items-center gap-1 border-2 border-black bg-[#E8D5FF] px-2.5 py-1 text-[11px] font-bold text-black shadow-[1px_1px_0px_0px_#000]">
                            <ShieldCheck className="h-3 w-3" />
                            {op.accessibleCount} Turnamen {op.isOwnOperator ? 'Anda' : ''}
                          </span>
                          {isSuperAdmin && !op.isOwnOperator && (
                            <span className="text-[10px] text-gray-500 font-bold mt-0.5">
                              Admin: {op.creatorName}
                            </span>
                          )}
                        </div>
                      )}
                    </td>

                    {/* Status */}
                    <td className="p-3.5 text-center">
                      {op.isActive ? (
                        <span className="inline-flex items-center gap-1 border-2 border-black bg-[#D4F5C4] px-2.5 py-0.5 text-[11px] font-bold text-green-900 shadow-[1px_1px_0px_0px_#000]">
                          <CheckCircle2 className="h-3 w-3" /> Aktif
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 border-2 border-black bg-[#FFD6CC] px-2.5 py-0.5 text-[11px] font-bold text-red-900 shadow-[1px_1px_0px_0px_#000]">
                          <XCircle className="h-3 w-3" /> Non-Aktif
                        </span>
                      )}
                    </td>

                    {/* Skor Disahkan */}
                    <td className="p-3.5 text-center font-heading font-black text-gray-700">
                      {op._count?.matchConfirms ?? 0} Match
                    </td>

                    {/* Tanggal */}
                    <td className="p-3.5 text-center text-xs text-gray-600 font-medium">
                      {new Date(op.createdAt).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>

                    {/* Action Buttons */}
                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Toggle Status */}
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(op.id)}
                          title={op.isActive ? 'Nonaktifkan Akun' : 'Aktifkan Akun'}
                          className={`border-2 border-black p-1.5 shadow-[1px_1px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all ${
                            op.isActive
                              ? 'bg-white hover:bg-orange-100 text-gray-700'
                              : 'bg-[#D4F5C4] text-green-900 hover:bg-green-200'
                          }`}
                        >
                          {op.isActive ? (
                            <XCircle className="h-3.5 w-3.5" />
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          )}
                        </button>

                        {/* Edit */}
                        <button
                          type="button"
                          onClick={() =>
                            setEditingOperator({
                              id: op.id,
                              fullName: op.fullName,
                              email: op.email,
                              isActive: op.isActive,
                            })
                          }
                          title="Edit Data Wasit"
                          className="border-2 border-black bg-white p-1.5 text-gray-700 hover:bg-[#C8E6FF] hover:text-black shadow-[1px_1px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>

                        {/* Hapus */}
                        <button
                          type="button"
                          onClick={() => setDeletingOperator(op)}
                          title="Hapus Akun Wasit"
                          className="border-2 border-black bg-white p-1.5 text-red-600 hover:bg-[#FFD6CC] shadow-[1px_1px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL TAMBAH WASIT */}
      <CreateOperatorModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={() => {
          setActionMessage({
            type: 'success',
            text: 'Akun wasit/operator berhasil ditambahkan!',
          })
          refreshData()
        }}
      />

      {/* MODAL EDIT WASIT */}
      <EditOperatorModal
        operator={editingOperator}
        isOpen={!!editingOperator}
        onClose={() => setEditingOperator(null)}
        onSuccess={() => {
          setActionMessage({
            type: 'success',
            text: 'Data wasit/operator berhasil diperbarui!',
          })
          refreshData()
        }}
      />

      {/* MODAL KONFIRMASI HAPUS */}
      {deletingOperator && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="relative w-full max-w-md border-3 border-black bg-white p-6 shadow-[6px_6px_0px_0px_#000]">
            <div className="flex items-center gap-3 border-b-2 border-black pb-3 mb-4">
              <div className="border-2 border-black bg-[#FFD6CC] p-1.5 shadow-[2px_2px_0px_0px_#000]">
                <AlertTriangle className="h-5 w-5 text-red-800" />
              </div>
              <div>
                <h3 className="font-heading text-lg font-black text-black">HAPUS AKUN WASIT</h3>
                <p className="font-body text-xs text-gray-600">Konfirmasi tindakan permanen</p>
              </div>
            </div>

            <p className="font-body text-xs sm:text-sm text-gray-700 leading-relaxed mb-5">
              Apakah Anda yakin ingin menghapus akun wasit/operator{' '}
              <strong>{deletingOperator.fullName}</strong> ({deletingOperator.email})? Tindakan ini tidak dapat dibatalkan.
            </p>

            <div className="flex items-center justify-end gap-3 pt-3 border-t-2 border-black">
              <button
                type="button"
                onClick={() => setDeletingOperator(null)}
                className="border-2 border-black bg-white px-4 py-2 font-heading text-xs font-bold uppercase text-black hover:bg-gray-100 shadow-[2px_2px_0px_0px_#000]"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={confirmDelete}
                className="border-2 border-black bg-[#FF6B6B] px-4 py-2 font-heading text-xs font-black uppercase text-white shadow-[3px_3px_0px_0px_#000] hover:bg-red-600 disabled:opacity-50"
              >
                {isDeleting ? 'Menghapus...' : 'Ya, Hapus Akun'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
