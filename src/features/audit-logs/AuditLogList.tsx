// src/features/audit-logs/AuditLogList.tsx
'use client'

import { useState, useTransition } from 'react'
import {
  Search,
  Filter,
  RotateCcw,
  Download,
  Calendar,
  Layers,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  FileJson,
  ShieldCheck,
  User,
  SlidersHorizontal,
} from 'lucide-react'
import type { AuditAction } from '@prisma/client'
import { formatRelativeTime } from '@/lib/utils'
import {
  getActionCategory,
  formatActionLabel,
  type GetAuditLogsParams,
} from '@/services/audit.service'
import { fetchFilteredAuditLogs } from './actions'
import { AuditLogDetailModal, type AuditLogItem } from './AuditLogDetailModal'

interface AuditLogListProps {
  initialLogs: AuditLogItem[]
  totalLogs: number
  totalPages: number
  currentPage: number
  pageSize: number
}

const ALL_ACTIONS: AuditAction[] = [
  'PAYMENT_VERIFIED',
  'PAYMENT_UPDATED',
  'PAYMENT_REJECTED',
  'EXPENSE_CREATED',
  'EXPENSE_UPDATED',
  'EXPENSE_DELETED',
  'INCOME_CREATED',
  'INCOME_UPDATED',
  'INCOME_DELETED',
  'SCORE_SUBMITTED',
  'SCORE_UPDATED',
  'SCORE_CONFIRMED',
  'DRAW_EXECUTED',
  'DRAW_LOCKED',
  'DRAW_UNLOCKED',
  'BRACKET_PUBLISHED',
  'CREATE',
  'UPDATE',
  'DELETE',
]

export function AuditLogList({
  initialLogs,
  totalLogs: initialTotal,
  totalPages: initialTotalPages,
  currentPage: initialPage,
  pageSize: initialPageSize,
}: AuditLogListProps) {
  const [isPending, startTransition] = useTransition()

  // Data State
  const [logs, setLogs] = useState<AuditLogItem[]>(initialLogs)
  const [total, setTotal] = useState(initialTotal)
  const [totalPages, setTotalPages] = useState(initialTotalPages)
  const [page, setPage] = useState(initialPage)
  const [pageSize, setPageSize] = useState(initialPageSize)

  // Filter State
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<GetAuditLogsParams['category']>('ALL')
  const [actionFilter, setActionFilter] = useState<AuditAction | 'ALL'>('ALL')
  const [dateRangeFilter, setDateRangeFilter] = useState<GetAuditLogsParams['dateRange']>('all')

  // Modal State
  const [selectedLog, setSelectedLog] = useState<AuditLogItem | null>(null)

  // Fetch updated data from server action
  function applyFilters(newParams?: Partial<GetAuditLogsParams>) {
    startTransition(async () => {
      const targetPage = newParams?.page !== undefined ? newParams.page : 1
      const targetPageSize = newParams?.pageSize !== undefined ? newParams.pageSize : pageSize
      const targetSearch = newParams?.search !== undefined ? newParams.search : searchTerm
      const targetCategory = newParams?.category !== undefined ? newParams.category : categoryFilter
      const targetAction = newParams?.action !== undefined ? newParams.action : actionFilter
      const targetDateRange = newParams?.dateRange !== undefined ? newParams.dateRange : dateRangeFilter

      const res = await fetchFilteredAuditLogs({
        page: targetPage,
        pageSize: targetPageSize,
        search: targetSearch,
        category: targetCategory,
        action: targetAction,
        dateRange: targetDateRange,
      })

      if (res.success && res.data) {
        setLogs(res.data.logs as unknown as AuditLogItem[])
        setTotal(res.data.total)
        setTotalPages(res.data.totalPages)
        setPage(res.data.currentPage)
        setPageSize(res.data.pageSize)
      }
    })
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault()
    applyFilters({ page: 1, search: searchTerm })
  }

  function handleReset() {
    setSearchTerm('')
    setCategoryFilter('ALL')
    setActionFilter('ALL')
    setDateRangeFilter('all')
    setPage(1)
    applyFilters({
      page: 1,
      search: '',
      category: 'ALL',
      action: 'ALL',
      dateRange: 'all',
    })
  }

  function exportCsv() {
    if (logs.length === 0) return

    const headers = [
      'ID Log',
      'Waktu',
      'Aktor Nama',
      'Aktor Email',
      'Aktor Role',
      'Kategori',
      'Aksi',
      'Entitas',
      'ID Entitas',
      'Catatan',
      'IP Address',
    ]

    const rows = logs.map((log) => {
      const cat = getActionCategory(log.action)
      return [
        `"${log.id}"`,
        `"${new Date(log.createdAt).toISOString()}"`,
        `"${log.user?.fullName || 'Sistem'}"`,
        `"${log.user?.email || '-'}"`,
        `"${log.user?.role || '-'}"`,
        `"${cat.label}"`,
        `"${log.action}"`,
        `"${log.entityType}"`,
        `"${log.entityId}"`,
        `"${(log.notes || '').replace(/"/g, '""')}"`,
        `"${log.ipAddress || '-'}"`,
      ]
    })

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `audit_logs_${new Date().toISOString().slice(0, 10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const startRecord = total === 0 ? 0 : (page - 1) * pageSize + 1
  const endRecord = Math.min(page * pageSize, total)

  return (
    <div className="space-y-5">
      {/* 1. FILTER & SEARCH PANEL */}
      <div className="border-3 border-black bg-white p-4 sm:p-5 shadow-[4px_4px_0px_0px_#000]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b-2 border-black">
          {/* Search Box */}
          <form onSubmit={handleSearchSubmit} className="flex-1 max-w-xl flex gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari aktor, email, catatan, entitas, ID..."
                className="w-full border-2 border-black px-3.5 py-2 pl-9 font-body text-xs font-semibold text-black placeholder:text-gray-400 focus:outline-none focus:bg-yellow-50 shadow-[2px_2px_0px_0px_#000]"
              />
              <Search
                size={16}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500"
              />
            </div>
            <button
              type="submit"
              disabled={isPending}
              className="px-4 py-2 border-2 border-black bg-[#FEF08A] font-heading text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-yellow-300 active:translate-x-[1px] active:translate-y-[1px] disabled:opacity-50"
            >
              Cari
            </button>
          </form>

          {/* Quick Action Tools: CSV & Reset */}
          <div className="flex items-center gap-2 self-end lg:self-auto">
            <button
              type="button"
              onClick={exportCsv}
              disabled={logs.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 border-2 border-black bg-white font-heading text-xs font-bold uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-gray-100 active:translate-x-[1px] active:translate-y-[1px] disabled:opacity-40"
              title="Unduh file CSV log aktivitas"
            >
              <Download size={14} />
              <span>Ekspor CSV</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              disabled={isPending}
              className="inline-flex items-center gap-1.5 px-3 py-2 border-2 border-black bg-[#FFD6E0] font-heading text-xs font-bold uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#ffbccb] active:translate-x-[1px] active:translate-y-[1px]"
              title="Reset semua filter"
            >
              <RotateCcw size={14} />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Filter Controls Row */}
        <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {/* Filter Kategori */}
          <div>
            <label className="font-heading font-black text-black text-[11px] uppercase tracking-wider block mb-1 flex items-center gap-1">
              <Filter size={12} /> Kategori Aksi
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => {
                const val = e.target.value as GetAuditLogsParams['category']
                setCategoryFilter(val)
                setActionFilter('ALL')
                applyFilters({ category: val, action: 'ALL', page: 1 })
              }}
              className="w-full border-2 border-black bg-white px-2.5 py-1.5 font-body font-bold text-black shadow-[2px_2px_0px_0px_#000] focus:outline-none"
            >
              <option value="ALL">Semua Kategori</option>
              <option value="FINANCE">Keuangan & Kas (Payment/Expense/Income)</option>
              <option value="MATCH">Skor & Pertandingan (Live/Update/Confirm)</option>
              <option value="BRACKET">Bagan & Pengundian (Draw/Lock/Publish)</option>
              <option value="CRUD">Operasi CRUD (Create/Update/Delete)</option>
            </select>
          </div>

          {/* Filter Aksi Spesifik */}
          <div>
            <label className="font-heading font-black text-black text-[11px] uppercase tracking-wider block mb-1 flex items-center gap-1">
              <SlidersHorizontal size={12} /> Tipe Aksi Spesifik
            </label>
            <select
              value={actionFilter}
              onChange={(e) => {
                const val = e.target.value as AuditAction | 'ALL'
                setActionFilter(val)
                applyFilters({ action: val, page: 1 })
              }}
              className="w-full border-2 border-black bg-white px-2.5 py-1.5 font-body font-bold text-black shadow-[2px_2px_0px_0px_#000] focus:outline-none"
            >
              <option value="ALL">Semua Tipe Aksi</option>
              {ALL_ACTIONS.map((act) => (
                <option key={act} value={act}>
                  {act} ({formatActionLabel(act)})
                </option>
              ))}
            </select>
          </div>

          {/* Filter Rentang Tanggal */}
          <div>
            <label className="font-heading font-black text-black text-[11px] uppercase tracking-wider block mb-1 flex items-center gap-1">
              <Calendar size={12} /> Rentang Waktu
            </label>
            <select
              value={dateRangeFilter}
              onChange={(e) => {
                const val = e.target.value as GetAuditLogsParams['dateRange']
                setDateRangeFilter(val)
                applyFilters({ dateRange: val, page: 1 })
              }}
              className="w-full border-2 border-black bg-white px-2.5 py-1.5 font-body font-bold text-black shadow-[2px_2px_0px_0px_#000] focus:outline-none"
            >
              <option value="all">Sepanjang Waktu (Semua)</option>
              <option value="today">Hari Ini (24 Jam)</option>
              <option value="7d">7 Hari Terakhir</option>
              <option value="30d">30 Hari Terakhir</option>
            </select>
          </div>

          {/* Tampilan Per Halaman */}
          <div>
            <label className="font-heading font-black text-black text-[11px] uppercase tracking-wider block mb-1 flex items-center gap-1">
              <Layers size={12} /> Jumlah Data
            </label>
            <select
              value={pageSize}
              onChange={(e) => {
                const newSize = Number(e.target.value)
                setPageSize(newSize)
                applyFilters({ pageSize: newSize, page: 1 })
              }}
              className="w-full border-2 border-black bg-white px-2.5 py-1.5 font-body font-bold text-black shadow-[2px_2px_0px_0px_#000] focus:outline-none"
            >
              <option value={10}>10 Baris per Halaman</option>
              <option value={20}>20 Baris per Halaman</option>
              <option value={50}>50 Baris per Halaman</option>
              <option value={100}>100 Baris per Halaman</option>
            </select>
          </div>
        </div>
      </div>

      {/* 2. REKAP STATUS & PENGHITUNG DINAMIS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1 text-xs">
        <div className="font-heading font-black text-black flex items-center gap-2">
          <span>Menampilkan {startRecord} - {endRecord} dari {total} entri log</span>
          {isPending && (
            <span className="text-yellow-600 font-bold animate-pulse">
              (Memuat data...)
            </span>
          )}
        </div>
        <div className="text-gray-500 font-medium">
          Halaman {page} dari {Math.max(1, totalPages)}
        </div>
      </div>

      {/* 3. LOG LIST (TABLE & MOBILE CARDS) */}
      {logs.length === 0 ? (
        <div className="border-3 border-black bg-white p-12 text-center shadow-[4px_4px_0px_0px_#000]">
          <div className="w-14 h-14 mx-auto mb-3 border-3 border-black bg-[#FFD6E0] flex items-center justify-center shadow-[2px_2px_0px_0px_#000]">
            <Search size={28} className="text-black" />
          </div>
          <h3 className="font-heading text-lg font-black text-black">
            Tidak Ditemukan Log Aktivitas
          </h3>
          <p className="font-body text-xs text-gray-600 max-w-md mx-auto mt-1 mb-4">
            Tidak ada riwayat transaksi yang cocok dengan kriteria filter atau pencarian Anda.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 border-2 border-black bg-[#FEF08A] font-heading text-xs font-bold uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-yellow-300"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Desktop Table View */}
          <div className="hidden md:block border-3 border-black bg-white shadow-[4px_4px_0px_0px_#000] overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b-3 border-black bg-[#FEF08A] font-heading font-black uppercase text-black">
                  <th className="p-3 w-40">Waktu</th>
                  <th className="p-3 w-52">Aktor / Pengguna</th>
                  <th className="p-3 w-44">Aksi</th>
                  <th className="p-3 w-40">Entitas Target</th>
                  <th className="p-3">Catatan / Deskripsi</th>
                  <th className="p-3 w-28 text-center">Payload</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-black">
                {logs.map((log) => {
                  const cat = getActionCategory(log.action)
                  const hasPayload =
                    (log.newValues !== null && log.newValues !== undefined) ||
                    (log.oldValues !== null && log.oldValues !== undefined)

                  return (
                    <tr
                      key={log.id}
                      className="hover:bg-yellow-50/60 transition-colors font-body"
                    >
                      {/* Waktu */}
                      <td className="p-3 align-top">
                        <div className="font-heading font-black text-black">
                          {formatRelativeTime(log.createdAt)}
                        </div>
                        <div className="text-[11px] text-gray-500 font-mono mt-0.5">
                          {new Date(log.createdAt).toLocaleDateString('id-ID', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}{' '}
                          {new Date(log.createdAt).toLocaleTimeString('id-ID', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </td>

                      {/* Aktor */}
                      <td className="p-3 align-top">
                        <div className="flex items-center gap-1.5">
                          <span className="font-heading font-black text-black">
                            {log.user?.fullName || 'Sistem / Anonim'}
                          </span>
                          {log.user?.role && (
                            <span className="px-1 py-0.2 font-heading text-[9px] font-black border border-black bg-[#E8D5FF]">
                              {log.user.role}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-gray-600 font-mono truncate max-w-[190px]">
                          {log.user?.email || 'N/A'}
                        </div>
                      </td>

                      {/* Aksi */}
                      <td className="p-3 align-top">
                        <span
                          className={`inline-block px-2 py-0.5 font-heading text-[10px] font-black uppercase border border-black ${cat.color}`}
                        >
                          {cat.label}
                        </span>
                        <div className="font-bold text-gray-900 mt-1">
                          {formatActionLabel(log.action)}
                        </div>
                      </td>

                      {/* Entitas */}
                      <td className="p-3 align-top">
                        <div className="font-heading font-bold text-black">
                          {log.entityType}
                        </div>
                        <div
                          className="text-[10px] font-mono text-gray-500 truncate max-w-[130px]"
                          title={log.entityId}
                        >
                          #{log.entityId.slice(0, 10)}...
                        </div>
                      </td>

                      {/* Deskripsi */}
                      <td className="p-3 align-top text-gray-800">
                        {log.notes ? (
                          <span className="line-clamp-2 leading-relaxed">
                            {log.notes}
                          </span>
                        ) : (
                          <span className="text-gray-400 italic">
                            Operasi {log.action} pada {log.entityType}
                          </span>
                        )}
                      </td>

                      {/* Detail Payload Button */}
                      <td className="p-3 align-top text-center">
                        <button
                          type="button"
                          onClick={() => setSelectedLog(log)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 border-2 border-black bg-white font-heading text-[11px] font-black text-black shadow-[2px_2px_0px_0px_#000] hover:bg-yellow-200 active:translate-x-[1px] active:translate-y-[1px]"
                          title="Lihat rincian payload data JSON"
                        >
                          <FileJson size={13} />
                          <span>{hasPayload ? 'JSON' : 'Info'}</span>
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden space-y-3">
            {logs.map((log) => {
              const cat = getActionCategory(log.action)
              return (
                <div
                  key={log.id}
                  className="border-3 border-black bg-white p-4 shadow-[3px_3px_0px_0px_#000] text-xs space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2 border-b-2 border-black pb-2">
                    <span
                      className={`px-2 py-0.5 font-heading text-[10px] font-black uppercase border border-black ${cat.color}`}
                    >
                      {cat.label}
                    </span>
                    <span className="font-bold text-gray-600 text-[11px]">
                      {formatRelativeTime(log.createdAt)}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-heading font-black text-sm text-black">
                      {formatActionLabel(log.action)}
                    </h4>
                    <p className="text-xs text-gray-700 mt-1 line-clamp-3">
                      {log.notes || `Eksekusi ${log.action} pada ${log.entityType}`}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-200 text-[11px]">
                    <div>
                      <span className="text-gray-500 block">Aktor:</span>
                      <span className="font-bold text-black truncate block">
                        {log.user?.fullName || 'Sistem'}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500 block">Entitas:</span>
                      <span className="font-mono text-black font-semibold">
                        {log.entityType}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedLog(log)}
                    className="w-full mt-2 py-1.5 border-2 border-black bg-[#FEF08A] font-heading text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] flex items-center justify-center gap-1.5"
                  >
                    <FileJson size={14} /> Lihat Detail & Payload JSON
                  </button>
                </div>
              )
            })}
          </div>

          {/* 4. PAGINATION CONTROLS */}
          {totalPages > 1 && (
            <div className="border-3 border-black bg-white p-3.5 shadow-[4px_4px_0px_0px_#000] flex flex-wrap items-center justify-between gap-3">
              <div className="font-heading text-xs font-bold text-black">
                Halaman {page} dari {totalPages}
              </div>

              <div className="flex items-center gap-1.5">
                {/* Pertama */}
                <button
                  type="button"
                  onClick={() => applyFilters({ page: 1 })}
                  disabled={page <= 1 || isPending}
                  className="p-1.5 border-2 border-black bg-white text-black shadow-[2px_2px_0px_0px_#000] hover:bg-yellow-200 disabled:opacity-30 disabled:pointer-events-none"
                  title="Halaman Pertama"
                >
                  <ChevronsLeft size={16} />
                </button>

                {/* Sebelumnya */}
                <button
                  type="button"
                  onClick={() => applyFilters({ page: Math.max(1, page - 1) })}
                  disabled={page <= 1 || isPending}
                  className="px-3 py-1.5 border-2 border-black bg-white font-heading text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] hover:bg-yellow-200 disabled:opacity-30 disabled:pointer-events-none flex items-center gap-1"
                >
                  <ChevronLeft size={14} /> Prev
                </button>

                {/* Page Number Indicator */}
                <span className="px-3 py-1.5 border-2 border-black bg-[#FEF08A] font-heading text-xs font-black text-black shadow-[2px_2px_0px_0px_#000]">
                  {page}
                </span>

                {/* Selanjutnya */}
                <button
                  type="button"
                  onClick={() => applyFilters({ page: Math.min(totalPages, page + 1) })}
                  disabled={page >= totalPages || isPending}
                  className="px-3 py-1.5 border-2 border-black bg-white font-heading text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] hover:bg-yellow-200 disabled:opacity-30 disabled:pointer-events-none flex items-center gap-1"
                >
                  Next <ChevronRight size={14} />
                </button>

                {/* Terakhir */}
                <button
                  type="button"
                  onClick={() => applyFilters({ page: totalPages })}
                  disabled={page >= totalPages || isPending}
                  className="p-1.5 border-2 border-black bg-white text-black shadow-[2px_2px_0px_0px_#000] hover:bg-yellow-200 disabled:opacity-30 disabled:pointer-events-none"
                  title="Halaman Terakhir"
                >
                  <ChevronsRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 5. DETAIL PAYLOAD MODAL */}
      <AuditLogDetailModal
        log={selectedLog}
        onClose={() => setSelectedLog(null)}
      />
    </div>
  )
}
