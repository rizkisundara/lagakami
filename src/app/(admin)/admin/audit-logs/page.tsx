// src/app/(admin)/admin/audit-logs/page.tsx
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getCurrentDbUser } from '@/services/user.service'
import { getAuditLogs, getAuditSummary } from '@/services/audit.service'
import { AuditLogList } from '@/features/audit-logs/AuditLogList'
import type { AuditLogItem } from '@/features/audit-logs/AuditLogDetailModal'
import {
  History,
  CreditCard,
  Shuffle,
  Activity,
  ShieldAlert,
} from 'lucide-react'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Audit Trail & Log Aktivitas | LAGAKAMI',
  description: 'Pusat pemantauan audit trail dan rekam jejak aktivitas operasional turnamen',
}

export default async function AuditLogsPage() {
  const current = await getCurrentDbUser()

  if (!current?.authUser) {
    redirect('/login')
  }

  // Khusus SUPER_ADMIN
  if (current.dbUser?.role !== 'SUPER_ADMIN') {
    redirect('/admin/dashboard')
  }

  const [summary, logsData] = await Promise.all([
    getAuditSummary(),
    getAuditLogs({ page: 1, pageSize: 20 }),
  ])

  return (
    <div className="space-y-6 pb-12">
      {/* 1. HERO HEADER */}
      <div className="border-3 border-black bg-white p-5 sm:p-6 shadow-[4px_4px_0px_0px_#000]">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="border border-black bg-[#FFD6E0] px-2 py-0.5 font-heading text-[11px] font-black uppercase tracking-wider text-black flex items-center gap-1 shadow-[1px_1px_0px_0px_#000]">
                <ShieldAlert size={13} /> Hak Akses Super Admin
              </span>
              <span className="font-body text-xs text-gray-500 font-medium">
                • Audit Trail & Kepatuhan Sistem
              </span>
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl font-black text-black">
              AUDIT TRAIL & LOG AKTIVITAS
            </h1>
            <p className="font-body text-xs sm:text-sm text-gray-600 font-medium mt-1 max-w-3xl leading-relaxed">
              Pantau seluruh riwayat transaksi finansial kas, perubahan jadwal & skor live, pengundian bagan, serta operasional pengguna secara transparan dan akuntabel.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center">
            <div className="border-2 border-black bg-[#FEF08A] px-3.5 py-1.5 font-body text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000]">
              Peran Anda: <span className="font-heading font-black">SUPER ADMIN</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. STATISTIK RINGKASAN AUDIT (4 KARTU NEO-BRUTALISM) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Log */}
        <div className="border-3 border-black bg-[#FEF08A] p-4 shadow-[4px_4px_0px_0px_#000]">
          <div className="flex items-center justify-between">
            <span className="font-body text-xs font-bold uppercase tracking-wider text-black">
              Total Log Tercatat
            </span>
            <History className="h-4 w-4 text-black" />
          </div>
          <div className="mt-2 font-heading text-2xl sm:text-3xl font-black text-black">
            {summary.totalLogs}
          </div>
          <p className="mt-1 font-body text-[11px] text-gray-800 font-medium">
            {summary.todayLogs} aktivitas hari ini
          </p>
        </div>

        {/* Log Keuangan */}
        <div className="border-3 border-black bg-[#D4F5C4] p-4 shadow-[4px_4px_0px_0px_#000]">
          <div className="flex items-center justify-between">
            <span className="font-body text-xs font-bold uppercase tracking-wider text-black">
              Keuangan & Kas
            </span>
            <CreditCard className="h-4 w-4 text-black" />
          </div>
          <div className="mt-2 font-heading text-2xl sm:text-3xl font-black text-black">
            {summary.financeLogs}
          </div>
          <p className="mt-1 font-body text-[11px] text-gray-800 font-medium">
            Pembayaran, pengeluaran & LPJ
          </p>
        </div>

        {/* Log Skor & Pertandingan */}
        <div className="border-3 border-black bg-[#E8D5FF] p-4 shadow-[4px_4px_0px_0px_#000]">
          <div className="flex items-center justify-between">
            <span className="font-body text-xs font-bold uppercase tracking-wider text-black">
              Skor Pertandingan
            </span>
            <Activity className="h-4 w-4 text-black" />
          </div>
          <div className="mt-2 font-heading text-2xl sm:text-3xl font-black text-black">
            {summary.matchLogs}
          </div>
          <p className="mt-1 font-body text-[11px] text-gray-800 font-medium">
            Input, update & konfirmasi set
          </p>
        </div>

        {/* Log Bagan & Undian */}
        <div className="border-3 border-black bg-[#C8E6FF] p-4 shadow-[4px_4px_0px_0px_#000]">
          <div className="flex items-center justify-between">
            <span className="font-body text-xs font-bold uppercase tracking-wider text-black">
              Bagan & Undian
            </span>
            <Shuffle className="h-4 w-4 text-black" />
          </div>
          <div className="mt-2 font-heading text-2xl sm:text-3xl font-black text-black">
            {summary.bracketLogs}
          </div>
          <p className="mt-1 font-body text-[11px] text-gray-800 font-medium">
            Kocok bagan & penguncian
          </p>
        </div>
      </div>

      {/* 3. INTERACTIVE LIST & DETAIL MODAL */}
      <AuditLogList
        initialLogs={logsData.logs as unknown as AuditLogItem[]}
        totalLogs={logsData.total}
        totalPages={logsData.totalPages}
        currentPage={logsData.currentPage}
        pageSize={logsData.pageSize}
      />
    </div>
  )
}
