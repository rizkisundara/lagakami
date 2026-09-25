// src/features/teams/MasterTeamsList.tsx
'use client'

import { useState, useMemo } from 'react'
import {
  Search,
  Users,
  Phone,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react'

import { EditTeamModal } from '@/features/teams/EditTeamModal'
import { DeleteTeamButton } from '@/features/teams/DeleteTeamButton'
import { buildWhatsAppUrl } from '@/lib/utils'
import { detectTeamAffiliation } from '@/lib/bracket-separation'
import type { getTeams } from '@/services/team.service'

type TeamItem = Awaited<ReturnType<typeof getTeams>>[number]

interface MasterTeamsListProps {
  initialTeams: TeamItem[]
  isSuperAdmin?: boolean
}

export function MasterTeamsList({
  initialTeams,
  isSuperAdmin = false,
}: MasterTeamsListProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [pageSize, setPageSize] = useState<number>(10)
  const [currentPage, setCurrentPage] = useState<number>(1)

  // Filter pencarian (nama tim, PIC, nomor WhatsApp, wilayah, atau grup)
  const filteredTeams = useMemo(() => {
    if (!searchTerm.trim()) return initialTeams
    const q = searchTerm.toLowerCase()
    return initialTeams.filter((t) => {
      const nameMatch = t.name.toLowerCase().includes(q)
      const picMatch = t.picName?.toLowerCase().includes(q)
      const waMatch = t.picWhatsapp?.includes(q)
      const regionMatch = t.region?.toLowerCase().includes(q)
      const groupMatch = t.groupName?.toLowerCase().includes(q)
      const captainMatch = t.captainName?.toLowerCase().includes(q)
      return nameMatch || picMatch || waMatch || regionMatch || groupMatch || captainMatch
    })
  }, [initialTeams, searchTerm])

  // Total halaman
  const totalItems = filteredTeams.length
  const effectivePageSize = pageSize === 99999 ? Math.max(totalItems, 1) : pageSize
  const totalPages = Math.max(1, Math.ceil(totalItems / effectivePageSize))

  // Pastikan currentPage valid
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages)

  // Potong data sesuai pagination
  const paginatedTeams = useMemo(() => {
    if (pageSize === 99999) return filteredTeams
    const start = (safeCurrentPage - 1) * pageSize
    return filteredTeams.slice(start, start + pageSize)
  }, [filteredTeams, safeCurrentPage, pageSize])

  const startIndex = totalItems === 0 ? 0 : (safeCurrentPage - 1) * effectivePageSize + 1
  const endIndex = Math.min(safeCurrentPage * effectivePageSize, totalItems)

  // Tentukan angka nomor halaman yang ditampilkan
  const visiblePageNumbers = useMemo(() => {
    const pages: number[] = []
    const maxVisible = 5
    let start = Math.max(1, safeCurrentPage - Math.floor(maxVisible / 2))
    const end = Math.min(totalPages, start + maxVisible - 1)

    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1)
    }

    for (let i = start; i <= end; i++) {
      pages.push(i)
    }
    return pages
  }, [safeCurrentPage, totalPages])

  return (
    <div className="space-y-4">
      {/* Control Bar: Dropdown Page Size + Search Input */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-3 border-2 border-black rounded-base shadow-[3px_3px_0px_0px_#000]">
        {/* Dropdown Jumlah Data */}
        <div className="flex flex-wrap items-center gap-2 font-body text-xs font-bold text-black">
          <label htmlFor="pageSizeSelect" className="shrink-0 uppercase">
            Tampilkan:
          </label>
          <select
            id="pageSizeSelect"
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value))
              setCurrentPage(1)
            }}
            className="border-2 border-black bg-[#FEF08A] px-2.5 py-1.5 font-heading text-xs font-black uppercase text-black shadow-[1px_1px_0px_0px_#000] focus:outline-none cursor-pointer"
          >
            <option value={5}>5 data</option>
            <option value={10}>10 data</option>
            <option value={20}>20 data</option>
            <option value={50}>50 data</option>
            <option value={99999}>Semua data</option>
          </select>
          <span className="text-gray-500 font-medium">
            (Menampilkan {startIndex} - {endIndex} dari {totalItems} tim)
          </span>
        </div>

        {/* Input Pencarian */}
        <div className="relative">
          <Search size={15} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="Cari tim, PIC, wilayah..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value)
              setCurrentPage(1)
            }}
            className="w-full sm:w-64 border-2 border-black bg-white pl-8 pr-3 py-1.5 font-body text-xs font-medium text-black shadow-[1px_1px_0px_0px_#000] focus:outline-none focus:shadow-[2px_2px_0px_0px_#000]"
          />
        </div>
      </div>

      {/* Konten Daftar Tim */}
      {totalItems === 0 ? (
        <div className="rounded-base border-2 border-dashed border-black bg-white p-8 text-center text-sm text-gray-500 font-medium shadow-[2px_2px_0px_0px_#000]">
          {searchTerm
            ? `Tidak ada tim yang cocok dengan pencarian "${searchTerm}".`
            : isSuperAdmin
            ? 'Belum ada tim terdaftar di sistem.'
            : 'Belum ada tim terdaftar. Klik "+ Tambah Tim" di atas untuk menambahkan tim baru.'}
        </div>
      ) : (
        <div className="rounded-base border-3 border-black bg-white shadow-[4px_4px_0px_0px_#000] overflow-hidden">
          {/* Mobile View: Cards */}
          <div className="divide-y-2 divide-black md:hidden">
            {paginatedTeams.map((t, idx) => {
              const globalIdx = (safeCurrentPage - 1) * (pageSize === 99999 ? totalItems : pageSize) + idx + 1
              const waUrl = t.picWhatsapp
                ? buildWhatsAppUrl(
                    t.picWhatsapp,
                    `Halo ${t.picName || 'PIC'}, kami dari pengelola turnamen terkait tim ${t.name}.`
                  )
                : null

              const autoAffiliation = detectTeamAffiliation(t.name, t.groupName)
              const isAutoDetected =
                !t.groupName &&
                autoAffiliation.toLowerCase() !== t.name.trim().toLowerCase()

              return (
                <div key={t.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      {t.logoUrl ? (
                        <img
                          src={t.logoUrl}
                          alt={t.name}
                          className="size-10 rounded-base border-2 border-black object-cover shrink-0"
                        />
                      ) : (
                        <div className="size-10 rounded-base border-2 border-black bg-[#FEF08A] flex items-center justify-center font-heading text-xs font-black shrink-0">
                          {t.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-body text-xs font-bold text-gray-500">#{globalIdx}</span>
                          <h3 className="font-heading text-base font-black text-black">
                            {t.name}
                          </h3>
                        </div>
                        {t.groupName ? (
                          <span className="inline-block mt-0.5 rounded-base border-2 border-black bg-[#E8D5FF] px-1.5 py-0.2 font-heading text-[10px] font-bold uppercase shadow-[1px_1px_0px_0px_#000]">
                            🛡️ Grup: {t.groupName}
                          </span>
                        ) : isAutoDetected ? (
                          <span
                            title="Otomatis terdeteksi untuk pemisahan bagan"
                            className="inline-block mt-0.5 rounded-base border-2 border-black bg-[#FEF08A] px-1.5 py-0.2 font-heading text-[10px] font-bold uppercase shadow-[1px_1px_0px_0px_#000]"
                          >
                            ⚡ Auto: {autoAffiliation}
                          </span>
                        ) : (
                          <span className="inline-block mt-0.5 rounded-base border border-black bg-gray-100 px-1.5 py-0.2 font-body text-[10px] font-medium text-gray-600">
                            Independen
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* PIC & WA Info */}
                  <div className="rounded-base border-2 border-black bg-gray-50 p-2.5 space-y-1 font-body text-xs text-black shadow-[1px_1px_0px_0px_#000]">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500 text-[11px] font-bold uppercase">PIC / Official:</span>
                      <span className="font-bold">{t.picName || '—'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500 text-[11px] font-bold uppercase">No. WhatsApp:</span>
                      {t.picWhatsapp ? (
                        <span className="font-mono font-bold text-black">+{t.picWhatsapp}</span>
                      ) : (
                        <span className="text-gray-400 italic">Belum diisi</span>
                      )}
                    </div>
                    {t.region && (
                      <div className="flex items-center justify-between pt-1 border-t border-gray-200">
                        <span className="text-gray-500 text-[11px] font-bold uppercase">Asal Wilayah:</span>
                        <span className="font-medium text-gray-700">{t.region}</span>
                      </div>
                    )}
                    {isSuperAdmin && t.createdBy && (
                      <div className="flex items-center justify-between pt-1 border-t border-gray-200">
                        <span className="text-gray-500 text-[11px] font-bold uppercase">Pengelola:</span>
                        <span className="font-bold text-black">{t.createdBy.fullName || t.createdBy.email}</span>
                      </div>
                    )}
                  </div>

                  {/* Mobile Actions */}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    {waUrl ? (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-base border-2 border-black bg-[#D4F5C4] px-2.5 py-1.5 font-body text-xs font-bold uppercase text-black hover:bg-[#bbf0a7] shadow-[1px_1px_0px_0px_#000]"
                      >
                        <MessageSquare size={13} /> Chat WA
                      </a>
                    ) : (
                      <span />
                    )}
                    <div className="flex items-center gap-2">
                      <EditTeamModal team={t} />
                      <DeleteTeamButton teamId={t.id} teamName={t.name} />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Desktop View: Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left font-body text-sm border-collapse">
              <thead>
                <tr className="border-b-2 border-black bg-[#FEF08A] text-black text-xs font-heading uppercase tracking-wider">
                  <th className="p-3.5">No</th>
                  <th className="p-3.5">Nama Tim</th>
                  <th className="p-3.5">Grup / Afiliasi Bagan</th>
                  <th className="p-3.5">PIC / Penanggung Jawab</th>
                  <th className="p-3.5">Kontak WhatsApp</th>
                  <th className="p-3.5">Asal Wilayah</th>
                  {isSuperAdmin && <th className="p-3.5">Didaftarkan Oleh</th>}
                  <th className="p-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-black">
                {paginatedTeams.map((t, idx) => {
                  const globalIdx = (safeCurrentPage - 1) * (pageSize === 99999 ? totalItems : pageSize) + idx + 1
                  const waUrl = t.picWhatsapp
                    ? buildWhatsAppUrl(
                        t.picWhatsapp,
                        `Halo ${t.picName || 'PIC'}, kami dari panitia turnamen terkait tim ${t.name}.`
                      )
                    : null

                  const autoAffiliation = detectTeamAffiliation(t.name, t.groupName)
                  const isAutoDetected =
                    !t.groupName &&
                    autoAffiliation.toLowerCase() !== t.name.trim().toLowerCase()

                  return (
                    <tr
                      key={t.id}
                      className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/80'}
                    >
                      <td className="p-3.5 font-bold text-gray-500">{globalIdx}</td>
                      <td className="p-3.5 font-bold text-black">
                        <div className="flex items-center gap-2.5">
                          {t.logoUrl ? (
                            <img
                              src={t.logoUrl}
                              alt={t.name}
                              className="size-8 rounded-base border-2 border-black object-cover shrink-0"
                            />
                          ) : (
                            <div className="size-8 rounded-base border-2 border-black bg-[#FEF08A] flex items-center justify-center font-heading text-[10px] font-black shrink-0">
                              {t.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <span className="block font-heading text-sm font-black">{t.name}</span>
                            {t.captainName && (
                              <span className="text-[11px] text-gray-500 font-medium">
                                Kpt: {t.captainName}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5 text-black">
                        {t.groupName ? (
                          <span className="inline-flex items-center gap-1 rounded-base border-2 border-black bg-[#E8D5FF] px-2 py-0.5 font-heading text-xs font-black uppercase shadow-[1px_1px_0px_0px_#000]">
                            🛡️ {t.groupName}
                          </span>
                        ) : isAutoDetected ? (
                          <span
                            title={`Otomatis terdeteksi dari nama depan "${t.name}"`}
                            className="inline-flex items-center gap-1 rounded-base border-2 border-black bg-[#FEF08A] px-2 py-0.5 font-heading text-xs font-black uppercase shadow-[1px_1px_0px_0px_#000]"
                          >
                            ⚡ {autoAffiliation}
                          </span>
                        ) : (
                          <span className="text-gray-400 italic text-xs">Independen</span>
                        )}
                      </td>
                      <td className="p-3.5 font-bold text-black">
                        {t.picName ? (
                          <span>{t.picName}</span>
                        ) : (
                          <span className="text-gray-400 font-normal italic">Belum diisi</span>
                        )}
                      </td>
                      <td className="p-3.5">
                        {t.picWhatsapp ? (
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-black">
                              +{t.picWhatsapp}
                            </span>
                            {waUrl && (
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noreferrer"
                                title="Chat WhatsApp"
                                className="inline-flex items-center gap-1 rounded-base border border-black bg-[#D4F5C4] px-2 py-0.5 font-body text-xs font-bold text-black hover:bg-[#bbf0a7] shadow-[1px_1px_0px_0px_#000]"
                              >
                                <Phone size={11} /> Chat
                              </a>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-400 italic text-xs">Belum diisi</span>
                        )}
                      </td>
                      <td className="p-3.5 text-gray-600 font-medium">{t.region || '—'}</td>
                      {isSuperAdmin && (
                        <td className="p-3.5">
                          {t.createdBy ? (
                            <span className="inline-block rounded-base border-2 border-black bg-[#D4F5C4] px-2 py-0.5 text-xs font-bold text-black shadow-[1px_1px_0px_0px_#000]">
                              {t.createdBy.fullName || t.createdBy.email}
                            </span>
                          ) : (
                            <span className="text-gray-400 text-xs italic">Sistem / Seed</span>
                          )}
                        </td>
                      )}
                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <EditTeamModal team={t} />
                          <DeleteTeamButton teamId={t.id} teamName={t.name} />
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Navigation Footer */}
          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 bg-white border-t-2 border-black font-body text-xs">
              <div className="text-gray-600 font-medium">
                Halaman <strong className="text-black">{safeCurrentPage}</strong> dari{' '}
                <strong className="text-black">{totalPages}</strong> ({totalItems} total data)
              </div>

              <div className="flex items-center gap-1">
                {/* First Page */}
                <button
                  type="button"
                  title="Halaman Pertama"
                  onClick={() => setCurrentPage(1)}
                  disabled={safeCurrentPage === 1}
                  className="inline-flex size-7 items-center justify-center rounded-base border-2 border-black bg-white font-heading text-xs font-bold shadow-[1px_1px_0px_0px_#000] hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all"
                >
                  <ChevronsLeft size={14} />
                </button>

                {/* Prev Page */}
                <button
                  type="button"
                  title="Halaman Sebelumnya"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={safeCurrentPage === 1}
                  className="inline-flex h-7 px-2 items-center justify-center gap-1 rounded-base border-2 border-black bg-white font-heading text-xs font-bold shadow-[1px_1px_0px_0px_#000] hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all"
                >
                  <ChevronLeft size={14} />
                  <span className="hidden sm:inline">Prev</span>
                </button>

                {/* Page Number Buttons */}
                {visiblePageNumbers.map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setCurrentPage(pageNum)}
                    className={`inline-flex size-7 items-center justify-center rounded-base border-2 border-black font-heading text-xs font-black shadow-[1px_1px_0px_0px_#000] cursor-pointer transition-all ${
                      safeCurrentPage === pageNum
                        ? 'bg-black text-white'
                        : 'bg-white text-black hover:bg-[#FEF08A]'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}

                {/* Next Page */}
                <button
                  type="button"
                  title="Halaman Selanjutnya"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safeCurrentPage === totalPages}
                  className="inline-flex h-7 px-2 items-center justify-center gap-1 rounded-base border-2 border-black bg-white font-heading text-xs font-bold shadow-[1px_1px_0px_0px_#000] hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all"
                >
                  <span className="hidden sm:inline">Next</span>
                  <ChevronRight size={14} />
                </button>

                {/* Last Page */}
                <button
                  type="button"
                  title="Halaman Terakhir"
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={safeCurrentPage === totalPages}
                  className="inline-flex size-7 items-center justify-center rounded-base border-2 border-black bg-white font-heading text-xs font-bold shadow-[1px_1px_0px_0px_#000] hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all"
                >
                  <ChevronsRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
