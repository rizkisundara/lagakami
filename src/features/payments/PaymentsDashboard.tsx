// src/features/payments/PaymentsDashboard.tsx
'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  CreditCard,
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  ExternalLink,
  MessageSquare,
  DollarSign,
  Filter,
  ShieldCheck,
  ChevronDown,
  Edit,
  Building,
  AlertTriangle,
  X,
  Loader2,
} from 'lucide-react'
import { TournamentPaymentSummary } from '@/services/payment.service'
import { PAYMENT_STATUS_COLOR, PAYMENT_STATUS_LABEL, PAYMENT_METHOD_LABEL } from '@/constants/payment'
import { formatRupiah, formatDate, buildWhatsAppUrl } from '@/lib/utils'
import { PaymentStatus, PaymentMethod } from '@prisma/client'
import { PaymentRecordModal } from './PaymentRecordModal'
import { PaymentVerifyModal } from './PaymentVerifyModal'
import { quickUpdateTeamPaymentStatusAction } from './actions'

interface PaymentsDashboardProps {
  initialData: TournamentPaymentSummary
  allTournaments: Array<{
    id: string
    name: string
    category: string
    sportType: string
    registrationFee: number
    status: string
    _count: { tournamentTeams: number }
  }>
  hideHeader?: boolean
}

type TabFilter = 'ALL' | 'PENDING_VERIFICATION' | 'UNPAID' | 'PAID' | 'REJECTED'

export function PaymentsDashboard({
  initialData,
  allTournaments,
  hideHeader = false,
}: PaymentsDashboardProps) {
  const router = useRouter()
  const { tournament, stats, teams } = initialData

  // State filtering
  const [activeTab, setActiveTab] = useState<TabFilter>('ALL')
  const [searchQuery, setSearchQuery] = useState('')

  // Modals state
  const [recordModalTeam, setRecordModalTeam] = useState<{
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
  } | null>(null)

  const [verifyModalPayment, setVerifyModalPayment] = useState<{
    paymentId: string
    teamName: string
    clubName: string | null
    amount: number
    paymentMethod: string | null
    referenceNumber: string | null
    paidAt: Date | null
    proofFileUrl: string | null
    notes: string | null
  } | null>(null)

  // Filtered teams list
  const filteredTeams = useMemo(() => {
    return teams.filter((t) => {
      // Filter tab
      if (activeTab === 'PENDING_VERIFICATION' && t.paymentStatus !== 'PENDING_VERIFICATION') return false
      if (activeTab === 'UNPAID' && t.paymentStatus !== 'UNPAID') return false
      if (activeTab === 'PAID' && t.paymentStatus !== 'PAID' && t.paymentStatus !== 'WAIVED') return false
      if (activeTab === 'REJECTED' && t.paymentStatus !== 'REJECTED') return false

      // Filter search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase()
        const matchName = t.teamName.toLowerCase().includes(q)
        const matchClub = t.clubName?.toLowerCase().includes(q) || false
        const matchPic = t.picName?.toLowerCase().includes(q) || false
        const matchWa = t.picWhatsapp?.includes(q) || false
        const matchRef = t.latestPayment?.referenceNumber?.toLowerCase().includes(q) || false
        if (!matchName && !matchClub && !matchPic && !matchWa && !matchRef) return false
      }

      return true
    })
  }, [teams, activeTab, searchQuery])

  // Hitung persentase pelunasan
  const percentCollected =
    stats.expectedTotalAmount > 0
      ? Math.round((stats.totalPaidAmount / stats.expectedTotalAmount) * 100)
      : 100

  // Quick action: Lunas Tunai (Neo-Brutalist Confirmation Modal)
  const [quickActionError, setQuickActionError] = useState<string | null>(null)
  const [quickActionSuccess, setQuickActionSuccess] = useState<string | null>(null)
  const [confirmCashTeam, setConfirmCashTeam] = useState<{
    tournamentTeamId: string
    teamName: string
    clubName: string | null
    fee: number
  } | null>(null)
  const [isSubmittingCash, setIsSubmittingCash] = useState(false)

  const executeCashPayment = async () => {
    if (!confirmCashTeam) return
    setIsSubmittingCash(true)
    setQuickActionError(null)
    setQuickActionSuccess(null)

    try {
      const res = await quickUpdateTeamPaymentStatusAction(
        tournament.id,
        confirmCashTeam.tournamentTeamId,
        'PAID',
        'Pembayaran lunas tunai di meja panitia'
      )
      if (!res.success) {
        setQuickActionError(res.error || 'Gagal memproses pembayaran tunai.')
        return
      }
      setQuickActionSuccess(`Pembayaran tunai tim "${confirmCashTeam.teamName}" berhasil dilunaskan!`)
      setConfirmCashTeam(null)
      setTimeout(() => setQuickActionSuccess(null), 4000)
      router.refresh()
    } catch (err: unknown) {
      setQuickActionError('Terjadi kesalahan koneksi atau server saat memproses pembayaran tunai.')
    } finally {
      setIsSubmittingCash(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Quick Action Alerts */}
      {quickActionError && (
        <div className="flex items-center justify-between border-2 border-black bg-[#FFD6E0] p-3 text-xs font-bold text-black shadow-[3px_3px_0px_0px_#000]">
          <div className="flex items-center gap-2">
            <AlertTriangle size={16} className="text-red-600 shrink-0" />
            <span>{quickActionError}</span>
          </div>
          <button
            type="button"
            onClick={() => setQuickActionError(null)}
            className="text-black hover:text-gray-600"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {quickActionSuccess && (
        <div className="flex items-center justify-between border-2 border-black bg-[#D4F5C4] p-3 text-xs font-bold text-black shadow-[3px_3px_0px_0px_#000]">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-green-700 shrink-0" />
            <span>{quickActionSuccess}</span>
          </div>
          <button
            type="button"
            onClick={() => setQuickActionSuccess(null)}
            className="text-black hover:text-gray-600"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Header & Tournament Selector */}
      {!hideHeader && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b-2 border-black pb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="border border-black bg-[#E8D5FF] px-2 py-0.5 font-body text-[10px] font-bold uppercase">
                Modul Administrasi Keuangan
              </span>
              <span className="border border-black bg-[#D4F5C4] px-2 py-0.5 font-body text-[10px] font-bold uppercase">
                Biaya: {formatRupiah(tournament.registrationFee)} / tim
              </span>
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl font-black text-black">
              PEMBAYARAN TURNAMEN
            </h1>
            <p className="font-body text-xs sm:text-sm text-gray-700">
              Kelola verifikasi bukti transfer, status pelunasan biaya registrasi, dan catatan kas masuk tim peserta.
            </p>
          </div>

          {/* Dropdown Tournament Switcher */}
          {allTournaments.length > 1 && (
            <div className="flex items-center gap-2">
              <label className="font-body text-xs font-bold text-gray-600 shrink-0">Pilih Turnamen:</label>
              <div className="relative">
                <select
                  value={tournament.id}
                  onChange={(e) => router.push(`/admin/payments?tournamentId=${e.target.value}`)}
                  className="appearance-none border-2 border-black bg-white pl-3 pr-8 py-2 font-heading text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] focus:outline-none"
                >
                  {allTournaments.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t._count.tournamentTeams} Tim)
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-black" />
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4 Kartu Metrik Keuangan (Neo-Brutalism Cards) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Terkumpul */}
        <div className="border-2 border-black bg-[#D4F5C4] p-4 nb-shadow flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-body text-xs font-black uppercase text-black/80">
              Total Dana Masuk
            </span>
            <div className="border border-black bg-white p-1 shadow-[1px_1px_0px_0px_#000]">
              <DollarSign size={16} className="text-black" />
            </div>
          </div>
          <div className="mt-3">
            <p className="font-heading text-2xl font-black text-black">
              {formatRupiah(stats.totalPaidAmount)}
            </p>
            <p className="font-body text-[11px] font-bold text-black/70 mt-1">
              Target: {formatRupiah(stats.expectedTotalAmount)} ({percentCollected}%)
            </p>
          </div>
        </div>

        {/* Tim Lunas */}
        <div className="border-2 border-black bg-[#FEF08A] p-4 nb-shadow flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-body text-xs font-black uppercase text-black/80">
              Tim Lunas / Bebas
            </span>
            <div className="border border-black bg-white p-1 shadow-[1px_1px_0px_0px_#000]">
              <CheckCircle2 size={16} className="text-black" />
            </div>
          </div>
          <div className="mt-3">
            <p className="font-heading text-2xl font-black text-black">
              {stats.paidCount + stats.waivedCount} <span className="text-sm font-bold">/ {stats.totalTeams} Tim</span>
            </p>
            <p className="font-body text-[11px] font-bold text-black/70 mt-1">
              {stats.paidCount} Lunas Bayar • {stats.waivedCount} Dibebaskan
            </p>
          </div>
        </div>

        {/* Menunggu Verifikasi */}
        <div className="border-2 border-black bg-[#FFD6CC] p-4 nb-shadow flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="font-body text-xs font-black uppercase text-black/80">
                Verifikasi Pending
              </span>
              {stats.pendingCount > 0 && (
                <span className="size-2 rounded-full bg-red-600 animate-ping" />
              )}
            </div>
            <div className="border border-black bg-white p-1 shadow-[1px_1px_0px_0px_#000]">
              <Clock size={16} className="text-black" />
            </div>
          </div>
          <div className="mt-3">
            <p className="font-heading text-2xl font-black text-black">
              {stats.pendingCount} <span className="text-sm font-bold">Tim</span>
            </p>
            <p className="font-body text-[11px] font-bold text-black/70 mt-1">
              {stats.pendingCount > 0 ? 'Perlu pengecekan bukti transfer' : 'Semua bukti telah diperiksa'}
            </p>
          </div>
        </div>

        {/* Belum Bayar / Ditolak */}
        <div className="border-2 border-black bg-[#FFD6E0] p-4 nb-shadow flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-body text-xs font-black uppercase text-black/80">
              Belum Lunas / Ditolak
            </span>
            <div className="border border-black bg-white p-1 shadow-[1px_1px_0px_0px_#000]">
              <AlertCircle size={16} className="text-black" />
            </div>
          </div>
          <div className="mt-3">
            <p className="font-heading text-2xl font-black text-black">
              {stats.unpaidCount + stats.rejectedCount} <span className="text-sm font-bold">Tim</span>
            </p>
            <p className="font-body text-[11px] font-bold text-black/70 mt-1">
              {stats.unpaidCount} Belum Bayar • {stats.rejectedCount} Ditolak
            </p>
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="border-2 border-black bg-white p-4 nb-shadow space-y-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {/* Tab Filter Status */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('ALL')}
              className={`border-2 border-black px-3 py-1.5 font-body text-xs font-bold transition-all ${
                activeTab === 'ALL'
                  ? 'bg-black text-white shadow-[2px_2px_0px_0px_#000]'
                  : 'bg-white text-black hover:bg-gray-100'
              }`}
            >
              Semua ({stats.totalTeams})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('PENDING_VERIFICATION')}
              className={`border-2 border-black px-3 py-1.5 font-body text-xs font-bold transition-all ${
                activeTab === 'PENDING_VERIFICATION'
                  ? 'bg-[#FFD6CC] text-black font-black shadow-[2px_2px_0px_0px_#000]'
                  : 'bg-white text-black hover:bg-[#FFF3B0]'
              }`}
            >
              Menunggu Verifikasi ({stats.pendingCount})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('UNPAID')}
              className={`border-2 border-black px-3 py-1.5 font-body text-xs font-bold transition-all ${
                activeTab === 'UNPAID'
                  ? 'bg-[#FFD6E0] text-black font-black shadow-[2px_2px_0px_0px_#000]'
                  : 'bg-white text-black hover:bg-gray-100'
              }`}
            >
              Belum Bayar ({stats.unpaidCount})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('PAID')}
              className={`border-2 border-black px-3 py-1.5 font-body text-xs font-bold transition-all ${
                activeTab === 'PAID'
                  ? 'bg-[#D4F5C4] text-black font-black shadow-[2px_2px_0px_0px_#000]'
                  : 'bg-white text-black hover:bg-gray-100'
              }`}
            >
              Lunas / Bebas ({stats.paidCount + stats.waivedCount})
            </button>
            {stats.rejectedCount > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('REJECTED')}
                className={`border-2 border-black px-3 py-1.5 font-body text-xs font-bold transition-all ${
                  activeTab === 'REJECTED'
                    ? 'bg-red-500 text-white font-black shadow-[2px_2px_0px_0px_#000]'
                    : 'bg-white text-black hover:bg-gray-100'
                }`}
              >
                Ditolak ({stats.rejectedCount})
              </button>
            )}
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-72">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari tim, PIC, no. WA..."
              className="w-full border-2 border-black bg-white pl-9 pr-3 py-1.5 font-body text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Tabel Data Pembayaran */}
      {filteredTeams.length === 0 ? (
        <div className="border-2 border-dashed border-black bg-white p-12 text-center nb-shadow">
          <CreditCard size={48} className="mx-auto mb-3 text-gray-400" />
          <h3 className="font-heading text-base font-black text-black">
            Tidak Ada Data Pembayaran Ditemukan
          </h3>
          <p className="font-body text-xs text-gray-600 mt-1 max-w-sm mx-auto">
            {searchQuery
              ? `Tidak ada tim yang cocok dengan pencarian "${searchQuery}".`
              : 'Belum ada tim peserta yang terdaftar pada turnamen ini.'}
          </p>
        </div>
      ) : (
        <div className="border-2 border-black bg-white nb-shadow overflow-hidden">
          {/* Mobile view: Stacked Cards */}
          <div className="divide-y-2 divide-black md:hidden">
            {filteredTeams.map((item, idx) => {
              const paymentBg = PAYMENT_STATUS_COLOR[item.paymentStatus] || '#F5F5F5'
              const paymentText = PAYMENT_STATUS_LABEL[item.paymentStatus] || item.paymentStatus
              const isPendingVerif = item.paymentStatus === 'PENDING_VERIFICATION'

              // Link WA untuk follow up pembayaran
              const waFollowUpUrl = item.picWhatsapp
                ? buildWhatsAppUrl(
                    item.picWhatsapp,
                    `Halo ${item.picName || 'PIC'} (${item.teamName}), kami dari panitia ${tournament.name}. Mengingatkan terkait administrasi registrasi tim sebesar ${formatRupiah(tournament.registrationFee)}. Mohon konfirmasi atau kirimkan bukti transfer. Terima kasih!`
                  )
                : null

              return (
                <div key={item.id} className="p-4 space-y-3 font-body">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-gray-500">#{idx + 1}</span>
                        <h3 className="font-heading text-base font-black text-black">
                          {item.teamName}
                        </h3>
                      </div>
                      <p className="text-xs text-gray-600 font-semibold mt-0.5">
                        Klub: {item.clubName || 'Independen'} {item.region ? `• ${item.region}` : ''}
                      </p>
                    </div>
                    <span
                      className="border border-black px-2 py-0.5 text-[10px] font-black uppercase"
                      style={{ backgroundColor: paymentBg }}
                    >
                      {paymentText}
                    </span>
                  </div>

                  <div className="border-2 border-black bg-gray-50 p-2 text-xs space-y-1">
                    <p className="flex justify-between">
                      <span className="text-gray-500 font-bold">PIC & WA:</span>
                      <span className="font-bold">{item.picName || '—'} {item.picWhatsapp ? `(${item.picWhatsapp})` : ''}</span>
                    </p>
                    <p className="flex justify-between">
                      <span className="text-gray-500 font-bold">Terbayar:</span>
                      <span className="font-black">
                        {item.latestPayment ? formatRupiah(item.latestPayment.amount) : 'Rp 0'}
                        {item.latestPayment?.paymentMethod ? ` (${PAYMENT_METHOD_LABEL[item.latestPayment.paymentMethod] || item.latestPayment.paymentMethod})` : ''}
                      </span>
                    </p>
                    {item.latestPayment?.referenceNumber && (
                      <p className="flex justify-between">
                        <span className="text-gray-500 font-bold">No. Ref:</span>
                        <span className="font-mono">{item.latestPayment.referenceNumber}</span>
                      </p>
                    )}
                    {item.latestPayment?.rejectionReason && item.paymentStatus === 'REJECTED' && (
                      <p className="text-red-600 font-bold pt-1 border-t border-gray-200">
                        Alasan Tolak: {item.latestPayment.rejectionReason}
                      </p>
                    )}
                  </div>

                  {/* Tombol Aksi Mobile */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {isPendingVerif && item.latestPayment ? (
                      <button
                        type="button"
                        onClick={() =>
                          setVerifyModalPayment({
                            paymentId: item.latestPayment!.id,
                            teamName: item.teamName,
                            clubName: item.clubName,
                            amount: item.latestPayment!.amount,
                            paymentMethod: item.latestPayment!.paymentMethod,
                            referenceNumber: item.latestPayment!.referenceNumber,
                            paidAt: item.latestPayment!.paidAt,
                            proofFileUrl: item.latestPayment!.proofFileUrl,
                            notes: item.latestPayment!.notes,
                          })
                        }
                        className="flex-1 inline-flex items-center justify-center gap-1 border-2 border-black bg-[#FFD6CC] px-3 py-2 font-heading text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000]"
                      >
                        <ShieldCheck size={14} /> Verifikasi
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setRecordModalTeam({
                            tournamentTeamId: item.id,
                            teamName: item.teamName,
                            clubName: item.clubName,
                            picName: item.picName,
                            picWhatsapp: item.picWhatsapp,
                            registrationFee: tournament.registrationFee,
                            currentPaymentStatus: item.paymentStatus,
                            latestPayment: item.latestPayment,
                          })
                        }
                        className="flex-1 inline-flex items-center justify-center gap-1 border-2 border-black bg-[#FFF3B0] px-3 py-2 font-heading text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000]"
                      >
                        <Edit size={14} /> Catat / Edit
                      </button>
                    )}

                    {item.paymentStatus === 'UNPAID' && (
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmCashTeam({
                            tournamentTeamId: item.id,
                            teamName: item.teamName,
                            clubName: item.clubName,
                            fee: tournament.registrationFee,
                          })
                        }
                        title="Bayar Tunai di Tempat"
                        className="border-2 border-black bg-[#D4F5C4] px-3 py-2 font-heading text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-green-200"
                      >
                        Tunai ✓
                      </button>
                    )}

                    {waFollowUpUrl && (
                      <a
                        href={waFollowUpUrl}
                        target="_blank"
                        rel="noreferrer"
                        title="Chat WA Tagihan"
                        className="border-2 border-black bg-[#D4F5C4] p-2 text-black shadow-[2px_2px_0px_0px_#000]"
                      >
                        <MessageSquare size={16} />
                      </a>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Desktop view: Neobrutalism Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left font-body text-xs border-collapse">
              <thead>
                <tr className="border-b-2 border-black bg-black text-white uppercase tracking-wider font-heading">
                  <th className="p-3.5 w-12 text-center">No</th>
                  <th className="p-3.5">Tim & Klub</th>
                  <th className="p-3.5">PIC & Kontak</th>
                  <th className="p-3.5">Nominal & Metode</th>
                  <th className="p-3.5">Bukti Bayar</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-black">
                {filteredTeams.map((item, idx) => {
                  const paymentBg = PAYMENT_STATUS_COLOR[item.paymentStatus] || '#F5F5F5'
                  const paymentText = PAYMENT_STATUS_LABEL[item.paymentStatus] || item.paymentStatus
                  const isPendingVerif = item.paymentStatus === 'PENDING_VERIFICATION'

                  const waFollowUpUrl = item.picWhatsapp
                    ? buildWhatsAppUrl(
                        item.picWhatsapp,
                        `Halo ${item.picName || 'PIC'} (${item.teamName}), kami dari panitia ${tournament.name}. Mengingatkan terkait administrasi registrasi tim sebesar ${formatRupiah(tournament.registrationFee)}. Mohon konfirmasi atau kirimkan bukti transfer. Terima kasih!`
                      )
                    : null

                  return (
                    <tr
                      key={item.id}
                      className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/70 hover:bg-yellow-50/40'}
                    >
                      {/* No */}
                      <td className="p-3.5 text-center font-bold text-gray-500">
                        #{idx + 1}
                      </td>

                      {/* Tim & Klub */}
                      <td className="p-3.5">
                        <div className="flex items-center gap-2.5">
                          {item.logoUrl ? (
                            <img
                              src={item.logoUrl}
                              alt={item.teamName}
                              className="size-8 border-2 border-black object-cover shrink-0"
                            />
                          ) : (
                            <div className="size-8 border-2 border-black bg-[#FFF3B0] flex items-center justify-center font-heading text-[10px] font-black shrink-0">
                              {item.teamName.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <span className="font-heading text-sm font-black text-black block">
                              {item.teamName}
                            </span>
                            <span className="text-gray-600 font-bold text-[11px]">
                              {item.clubName ? item.clubName : 'Tim Independen'}
                              {item.region ? ` • ${item.region}` : ''}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* PIC & WhatsApp */}
                      <td className="p-3.5">
                        <div className="space-y-0.5">
                          <p className="font-bold text-black">{item.picName || '—'}</p>
                          {item.picWhatsapp ? (
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-gray-600 font-semibold">
                                +{item.picWhatsapp}
                              </span>
                              {waFollowUpUrl && (
                                <a
                                  href={waFollowUpUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  title="Chat WA Tagihan"
                                  className="border border-black bg-[#D4F5C4] px-1 py-0.5 text-[9px] font-black uppercase text-black hover:bg-green-200"
                                >
                                  WA
                                </a>
                              )}
                            </div>
                          ) : (
                            <span className="text-gray-400 italic">No WA belum ada</span>
                          )}
                        </div>
                      </td>

                      {/* Nominal & Metode */}
                      <td className="p-3.5">
                        <div className="space-y-0.5">
                          <p className="font-heading font-black text-sm text-black">
                            {item.latestPayment
                              ? formatRupiah(item.latestPayment.amount)
                              : formatRupiah(tournament.registrationFee)}
                          </p>
                          <p className="text-[11px] font-bold text-gray-600">
                            {item.latestPayment?.paymentMethod
                              ? PAYMENT_METHOD_LABEL[item.latestPayment.paymentMethod] || item.latestPayment.paymentMethod
                              : 'Belum ada transaksi'}
                            {item.latestPayment?.referenceNumber ? ` • Ref: ${item.latestPayment.referenceNumber}` : ''}
                          </p>
                        </div>
                      </td>

                      {/* Bukti Transfer */}
                      <td className="p-3.5">
                        {item.latestPayment?.proofFileUrl ? (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setVerifyModalPayment({
                                  paymentId: item.latestPayment!.id,
                                  teamName: item.teamName,
                                  clubName: item.clubName,
                                  amount: item.latestPayment!.amount,
                                  paymentMethod: item.latestPayment!.paymentMethod,
                                  referenceNumber: item.latestPayment!.referenceNumber,
                                  paidAt: item.latestPayment!.paidAt,
                                  proofFileUrl: item.latestPayment!.proofFileUrl,
                                  notes: item.latestPayment!.notes,
                                })
                              }
                              className="relative group border-2 border-black bg-white p-0.5 shadow-[1px_1px_0px_0px_#000] hover:scale-105 transition-transform"
                            >
                              <img
                                src={item.latestPayment.proofFileUrl}
                                alt="Bukti Transfer"
                                className="size-10 object-cover"
                              />
                            </button>
                            <span className="text-[10px] font-bold text-gray-500">
                              Ada Berkas
                            </span>
                          </div>
                        ) : (
                          <span className="text-gray-400 font-bold">—</span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="p-3.5">
                        <div className="space-y-1">
                          <span
                            className="inline-block border-2 border-black px-2.5 py-1 font-heading text-[10px] font-black uppercase tracking-wider"
                            style={{ backgroundColor: paymentBg }}
                          >
                            {paymentText}
                          </span>
                          {item.latestPayment?.rejectionReason && item.paymentStatus === 'REJECTED' && (
                            <p className="text-[10px] font-bold text-red-600 max-w-xs">
                              {item.latestPayment.rejectionReason}
                            </p>
                          )}
                        </div>
                      </td>

                      {/* Aksi */}
                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {isPendingVerif && item.latestPayment ? (
                            <button
                              type="button"
                              onClick={() =>
                                setVerifyModalPayment({
                                  paymentId: item.latestPayment!.id,
                                  teamName: item.teamName,
                                  clubName: item.clubName,
                                  amount: item.latestPayment!.amount,
                                  paymentMethod: item.latestPayment!.paymentMethod,
                                  referenceNumber: item.latestPayment!.referenceNumber,
                                  paidAt: item.latestPayment!.paidAt,
                                  proofFileUrl: item.latestPayment!.proofFileUrl,
                                  notes: item.latestPayment!.notes,
                                })
                              }
                              className="inline-flex items-center gap-1 border-2 border-black bg-[#FFD6CC] px-2.5 py-1.5 font-heading text-[11px] font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-orange-200 transition-all"
                            >
                              <ShieldCheck size={14} /> Verifikasi
                            </button>
                          ) : null}

                          <button
                            type="button"
                            onClick={() =>
                              setRecordModalTeam({
                                tournamentTeamId: item.id,
                                teamName: item.teamName,
                                clubName: item.clubName,
                                picName: item.picName,
                                picWhatsapp: item.picWhatsapp,
                                registrationFee: tournament.registrationFee,
                                currentPaymentStatus: item.paymentStatus,
                                latestPayment: item.latestPayment,
                              })
                            }
                            className="inline-flex items-center gap-1 border-2 border-black bg-[#FFF3B0] px-2.5 py-1.5 font-heading text-[11px] font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-yellow-200 transition-all"
                          >
                            <Edit size={12} /> Catat / Edit
                          </button>

                          {item.paymentStatus === 'UNPAID' && (
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmCashTeam({
                                  tournamentTeamId: item.id,
                                  teamName: item.teamName,
                                  clubName: item.clubName,
                                  fee: tournament.registrationFee,
                                })
                              }
                              title="Bayar Tunai di Tempat"
                              className="border-2 border-black bg-[#D4F5C4] px-2 py-1.5 font-heading text-[11px] font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-green-200 cursor-pointer"
                            >
                              Tunai ✓
                            </button>
                          )}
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

      {/* Modal Catat Pembayaran */}
      {recordModalTeam && (
        <PaymentRecordModal
          key={recordModalTeam.tournamentTeamId}
          isOpen={!!recordModalTeam}
          onClose={() => setRecordModalTeam(null)}
          tournamentId={tournament.id}
          teamData={recordModalTeam}
        />
      )}

      {/* Modal Verifikasi Pembayaran */}
      {verifyModalPayment && (
        <PaymentVerifyModal
          key={verifyModalPayment.paymentId}
          isOpen={!!verifyModalPayment}
          onClose={() => setVerifyModalPayment(null)}
          tournamentId={tournament.id}
          paymentData={verifyModalPayment}
        />
      )}

      {/* Modal Konfirmasi Pembayaran Tunai (Neo-Brutalist Custom Modal) */}
      {confirmCashTeam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-md rounded-base border-3 border-black bg-white shadow-[6px_6px_0px_0px_#000] p-5 sm:p-6 space-y-4 font-body">
            <div className="flex items-center justify-between border-b-2 border-black pb-3">
              <div className="flex items-center gap-2.5">
                <div className="size-9 rounded-base border-2 border-black bg-[#D4F5C4] flex items-center justify-center shadow-[2px_2px_0px_0px_#000]">
                  <DollarSign size={20} className="text-black" />
                </div>
                <div>
                  <h3 className="font-heading text-base font-black uppercase text-black">
                    KONFIRMASI LUNAS TUNAI
                  </h3>
                  <p className="text-xs text-gray-600 font-bold">
                    Pembayaran Langsung di Meja Panitia
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setConfirmCashTeam(null)}
                disabled={isSubmittingCash}
                className="border-2 border-black bg-white p-1 text-black shadow-[2px_2px_0px_0px_#000] hover:bg-gray-100 disabled:opacity-50"
              >
                <X size={16} />
              </button>
            </div>

            <div className="text-xs sm:text-sm text-black space-y-3">
              <p className="text-gray-700">
                Apakah Anda yakin ingin menandai pembayaran tim berikut sebagai <strong>LUNAS (Tunai)</strong>?
              </p>

              <div className="border-2 border-black bg-[#FEF08A] p-3.5 space-y-1.5 shadow-[2px_2px_0px_0px_#000]">
                <div className="flex justify-between">
                  <span className="text-gray-700 font-bold uppercase text-[11px]">Nama Tim:</span>
                  <span className="font-black text-black">{confirmCashTeam.teamName}</span>
                </div>
                {confirmCashTeam.clubName && (
                  <div className="flex justify-between">
                    <span className="text-gray-700 font-bold uppercase text-[11px]">Klub:</span>
                    <span className="font-bold text-black">{confirmCashTeam.clubName}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-black/20 pt-1.5 mt-1">
                  <span className="text-gray-700 font-bold uppercase text-[11px]">Nominal Tunai:</span>
                  <span className="font-heading text-base font-black text-black">
                    {formatRupiah(confirmCashTeam.fee)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-700 font-bold uppercase text-[11px]">Metode Bayar:</span>
                  <span className="font-bold text-black">Tunai (Cash di Tempat)</span>
                </div>
              </div>

              <p className="text-[11px] text-gray-500 italic">
                *Status tim akan otomatis berubah menjadi LUNAS dan riwayat transaksi akan tercatat secara resmi di sistem audit turnamen.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 border-t-2 border-black pt-3">
              <button
                type="button"
                onClick={() => setConfirmCashTeam(null)}
                disabled={isSubmittingCash}
                className="border-2 border-black bg-white px-4 py-2 font-heading text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-gray-100 disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={executeCashPayment}
                disabled={isSubmittingCash}
                className="inline-flex items-center gap-1.5 border-2 border-black bg-[#D4F5C4] px-5 py-2 font-heading text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#bbf0a7] disabled:opacity-50"
              >
                {isSubmittingCash && <Loader2 size={14} className="animate-spin" />}
                <span>✓ Konfirmasi Lunas</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
