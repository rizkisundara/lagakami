// src/features/finance/CashflowReportView.tsx
'use client'

import { useState } from 'react'
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  PieChart,
  Printer,
  CheckCircle2,
  AlertTriangle,
  Receipt,
  Coins,
  ShieldCheck,
  ArrowUpRight,
  ArrowDownRight,
  Info,
} from 'lucide-react'
import { TournamentFinanceSummary } from '@/services/finance.service'
import { formatRupiah } from '@/lib/utils'
import { EXPENSE_CATEGORY_COLOR, INCOME_CATEGORY_COLOR } from '@/constants/finance'
import { FinancialReportPrint } from './FinancialReportPrint'

interface CashflowReportViewProps {
  data: TournamentFinanceSummary
  teamRegistrationList?: Array<{
    teamName: string
    clubName: string | null
    amount: number
    paymentStatus: string
    paidAt: Date | null
  }>
}

export function CashflowReportView({
  data,
  teamRegistrationList = [],
}: CashflowReportViewProps) {
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false)
  const { tournament, overview, expenseCategoryBreakdown, incomeCategoryBreakdown } = data

  // Hitung persentase penggunaan dana (burn rate)
  const burnRate =
    overview.totalAllIncome > 0
      ? Math.round((overview.totalExpenses / overview.totalAllIncome) * 100)
      : overview.totalExpenses > 0
      ? 100
      : 0

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-2 border-black bg-white p-4 nb-shadow">
        <div>
          <span className="font-body text-xs font-bold uppercase tracking-wider text-gray-500">
            Rekap Arus Kas & Neraca Turnamen
          </span>
          <h2 className="font-heading text-xl sm:text-2xl font-black text-black">
            LAPORAN KAS & SALDO AKHIR
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setIsPrintModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 border-2 border-black bg-black px-5 py-3 font-heading text-xs sm:text-sm font-black uppercase text-white shadow-[4px_4px_0px_0px_#000] hover:bg-gray-800 transition-all hover:translate-x-0.5 hover:translate-y-0.5"
        >
          <Printer size={18} />
          <span>Cetak Laporan Keuangan (LPJ)</span>
        </button>
      </div>

      {/* 4 Kartu Metrik Utama */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Seluruh Pemasukan */}
        <div className="border-3 border-black bg-[#D4F5C4] p-4 nb-shadow flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="font-body text-xs font-black uppercase tracking-wider text-black">
                Total Pemasukan
              </span>
              <div className="size-8 border-2 border-black bg-white flex items-center justify-center shadow-[2px_2px_0px_0px_#000]">
                <ArrowUpRight size={18} className="text-green-700" />
              </div>
            </div>
            <div className="mt-2 font-heading text-2xl font-black text-black">
              {formatRupiah(overview.totalAllIncome)}
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-black/20 text-[11px] font-bold text-gray-700 space-y-0.5">
            <div>Reg Tim: {formatRupiah(overview.totalRegistrationIncome)}</div>
            <div>Sponsor & Lain: {formatRupiah(overview.totalOtherIncome)}</div>
          </div>
        </div>

        {/* Total Seluruh Pengeluaran */}
        <div className="border-3 border-black bg-[#FFD6E0] p-4 nb-shadow flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="font-body text-xs font-black uppercase tracking-wider text-black">
                Total Pengeluaran
              </span>
              <div className="size-8 border-2 border-black bg-white flex items-center justify-center shadow-[2px_2px_0px_0px_#000]">
                <ArrowDownRight size={18} className="text-red-600" />
              </div>
            </div>
            <div className="mt-2 font-heading text-2xl font-black text-black">
              {formatRupiah(overview.totalExpenses)}
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-black/20 text-[11px] font-bold text-gray-700">
            {overview.expenseCount} Transaksi Pengeluaran
          </div>
        </div>

        {/* Saldo Kas Bersih */}
        <div
          className={`border-3 border-black p-4 nb-shadow flex flex-col justify-between ${
            overview.isSurplus ? 'bg-[#C8E6FF]' : 'bg-[#FFE27A]'
          }`}
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="font-body text-xs font-black uppercase tracking-wider text-black">
                Saldo Kas Akhir
              </span>
              <span
                className={`border-2 border-black px-2 py-0.5 font-heading text-[10px] font-black uppercase shadow-[1px_1px_0px_0px_#000] ${
                  overview.isSurplus ? 'bg-[#D4F5C4] text-green-900' : 'bg-[#FFD6E0] text-red-900'
                }`}
              >
                {overview.isSurplus ? 'Surplus' : 'Defisit'}
              </span>
            </div>
            <div
              className={`mt-2 font-heading text-2xl font-black ${
                overview.isSurplus ? 'text-black' : 'text-red-700'
              }`}
            >
              {formatRupiah(overview.netCashflow)}
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-black/20 text-[11px] font-bold text-gray-700">
            {overview.isSurplus
              ? 'Arus kas surplus (ada sisa dana kas)'
              : 'Pengeluaran melebihi pemasukan kas'}
          </div>
        </div>

        {/* Rasio Penggunaan Dana */}
        <div className="border-3 border-black bg-[#E8D5FF] p-4 nb-shadow flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="font-body text-xs font-black uppercase tracking-wider text-black">
                Kas Terpakai
              </span>
              <div className="size-8 border-2 border-black bg-white flex items-center justify-center shadow-[2px_2px_0px_0px_#000]">
                <PieChart size={18} className="text-black" />
              </div>
            </div>
            <div className="mt-2 font-heading text-2xl font-black text-black">
              {burnRate}%
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-black/20 text-[11px] font-bold text-gray-700">
            {burnRate <= 85
              ? 'Efisiensi anggaran optimal'
              : burnRate <= 100
              ? 'Anggaran mendekati batas kas'
              : 'Anggaran melampaui kas (Defisit)'}
          </div>
        </div>
      </div>

      {/* Grid: Analisis Kategori Pengeluaran & Pemasukan */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Kolom Kiri: Breakdown Pengeluaran Operasional */}
        <div className="border-3 border-black bg-white p-5 nb-shadow space-y-4">
          <div className="flex items-center justify-between border-b-2 border-black pb-3">
            <div className="flex items-center gap-2">
              <Receipt size={18} className="text-black" />
              <h3 className="font-heading text-base font-black uppercase text-black">
                Alokasi Pengeluaran
              </h3>
            </div>
            <span className="font-body text-xs font-bold text-gray-600">
              Total: {formatRupiah(overview.totalExpenses)}
            </span>
          </div>

          {expenseCategoryBreakdown.length === 0 ? (
            <p className="font-body text-xs text-gray-500 italic py-6 text-center">
              Belum ada data pengeluaran dicatat.
            </p>
          ) : (
            <div className="space-y-3">
              {expenseCategoryBreakdown.map((cat) => {
                const style = EXPENSE_CATEGORY_COLOR[cat.category] || { bg: '#F1F5F9' }
                return (
                  <div key={cat.category} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-black">{cat.label}</span>
                      <span className="font-heading font-black text-black">
                        {formatRupiah(cat.amount)}{' '}
                        <span className="text-gray-500 text-[10px]">({cat.percentage}%)</span>
                      </span>
                    </div>
                    {/* Progress Bar Neo-Brutalist */}
                    <div className="h-3 w-full border border-black bg-gray-100 overflow-hidden">
                      <div
                        className="h-full border-r border-black transition-all duration-300"
                        style={{
                          width: `${Math.min(cat.percentage, 100)}%`,
                          backgroundColor: style.bg,
                        }}
                      />
                    </div>
                    <div className="text-[10px] text-gray-500">
                      {cat.count} transaksi
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Kolom Kanan: Breakdown Pemasukan */}
        <div className="border-3 border-black bg-white p-5 nb-shadow space-y-4">
          <div className="flex items-center justify-between border-b-2 border-black pb-3">
            <div className="flex items-center gap-2">
              <Coins size={18} className="text-black" />
              <h3 className="font-heading text-base font-black uppercase text-black">
                Sumber Pemasukan
              </h3>
            </div>
            <span className="font-body text-xs font-bold text-gray-600">
              Total: {formatRupiah(overview.totalAllIncome)}
            </span>
          </div>

          {incomeCategoryBreakdown.length === 0 ? (
            <p className="font-body text-xs text-gray-500 italic py-6 text-center">
              Belum ada data pemasukan dicatat.
            </p>
          ) : (
            <div className="space-y-3">
              {incomeCategoryBreakdown.map((cat) => {
                const style =
                  cat.category === 'REGISTRATION'
                    ? { bg: '#D4F5C4' }
                    : INCOME_CATEGORY_COLOR[cat.category] || { bg: '#F1F5F9' }

                return (
                  <div key={cat.category} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-black">{cat.label}</span>
                      <span className="font-heading font-black text-black">
                        {formatRupiah(cat.amount)}{' '}
                        <span className="text-gray-500 text-[10px]">({cat.percentage}%)</span>
                      </span>
                    </div>
                    {/* Progress Bar Neo-Brutalist */}
                    <div className="h-3 w-full border border-black bg-gray-100 overflow-hidden">
                      <div
                        className="h-full border-r border-black transition-all duration-300"
                        style={{
                          width: `${Math.min(cat.percentage, 100)}%`,
                          backgroundColor: style.bg,
                        }}
                      />
                    </div>
                    <div className="text-[10px] text-gray-500">
                      {cat.count} entri / tim
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Ringkasan & Catatan LPJ Card */}
      <div className="border-3 border-black bg-[#FFF2B2] p-5 nb-shadow space-y-2">
        <div className="flex items-center gap-2 font-heading text-sm font-black uppercase text-black">
          <Info size={18} />
          <span>Informasi Pelaporan & Audit Panitia</span>
        </div>
        <p className="font-body text-xs text-gray-800 leading-relaxed">
          Seluruh pencatatan pembayaran tim, pemasukan sponsor, dan nota pengeluaran operasional tersimpan
          lengkap dengan jejak audit log. Klik tombol{' '}
          <strong>&quot;Cetak Laporan Keuangan (LPJ)&quot;</strong> di pojok kanan atas untuk mengunduh
          atau mencetak lembar LPJ resmi berformat standar A4 lengkap dengan kolom tanda tangan Ketua Panitia
          dan Bendahara.
        </p>
      </div>

      {/* Modal Cetak LPJ */}
      <FinancialReportPrint
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        data={data}
        teamRegistrationList={teamRegistrationList}
      />
    </div>
  )
}
