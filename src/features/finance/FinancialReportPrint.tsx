// src/features/finance/FinancialReportPrint.tsx
'use client'

import { useRef } from 'react'
import { Printer, X, Download, CheckCircle2, TrendingUp, TrendingDown } from 'lucide-react'
import {
  TournamentFinanceSummary,
  ExpenseRecordItem,
  IncomeRecordItem,
} from '@/services/finance.service'
import { formatRupiah, formatDate } from '@/lib/utils'
import { PAYMENT_METHOD_LABEL } from '@/constants/payment'

interface FinancialReportPrintProps {
  isOpen: boolean
  onClose: () => void
  data: TournamentFinanceSummary
  teamRegistrationList?: Array<{
    teamName: string
    clubName: string | null
    amount: number
    paymentStatus: string
    paidAt: Date | null
  }>
}

export function FinancialReportPrint({
  isOpen,
  onClose,
  data,
  teamRegistrationList = [],
}: FinancialReportPrintProps) {
  const printAreaRef = useRef<HTMLDivElement>(null)

  if (!isOpen) return null

  const { tournament, overview, expenseCategoryBreakdown, incomeCategoryBreakdown, expenses, incomes } = data

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-sm p-2 sm:p-6 print:p-0 print:bg-white print:static print:inset-auto">
      {/* Control Action Bar (Hidden on print) */}
      <div className="max-w-4xl mx-auto mb-4 flex items-center justify-between border-2 border-black bg-white p-3 shadow-[4px_4px_0px_0px_#000] print:hidden">
        <div className="flex items-center gap-2">
          <span className="font-heading text-xs sm:text-sm font-black uppercase text-black">
            Pratinjau Cetak LPJ Keuangan
          </span>
          <span className="border border-black bg-[#D4F5C4] px-2 py-0.5 text-[10px] font-bold text-black">
            Siap Cetak / PDF
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 border-2 border-black bg-black px-4 py-1.5 font-heading text-xs font-black uppercase text-white shadow-[2px_2px_0px_0px_#000] hover:bg-gray-800 transition-colors"
          >
            <Printer size={14} />
            <span>Cetak / Simpan PDF</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="border-2 border-black bg-white p-1.5 text-black hover:bg-[#FFD6E0] shadow-[2px_2px_0px_0px_#000]"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Printable Sheet (Standard A4 Paper Look) */}
      <div
        ref={printAreaRef}
        className="max-w-4xl mx-auto bg-white p-6 sm:p-10 border-2 border-black shadow-[8px_8px_0px_0px_#000] print:border-none print:shadow-none print:p-0 text-black text-xs font-serif leading-relaxed"
      >
        {/* Document Header */}
        <div className="border-b-2 border-black pb-4 text-center mb-6">
          <h3 className="text-xs uppercase tracking-widest font-sans font-bold text-gray-700">
            PANITIA PELAKSANA TURNAMEN
          </h3>
          <h1 className="text-xl sm:text-2xl font-black font-sans uppercase tracking-tight text-black mt-1">
            {tournament.name}
          </h1>
          <h2 className="text-sm sm:text-base font-bold font-sans uppercase text-gray-900 mt-0.5 underline">
            LAPORAN PERTANGGUNGJAWABAN KEUANGAN (LPJ KAS)
          </h2>
          <p className="text-[11px] font-sans text-gray-600 mt-1">
            Dicetak pada: {formatDate(new Date())} • Status Rekapitulasi: Final
          </p>
        </div>

        {/* Executive Summary Box */}
        <div className="mb-6 border-2 border-black p-4 font-sans bg-gray-50/50 print:bg-transparent">
          <h4 className="font-heading font-black text-xs uppercase mb-3 border-b border-black pb-1">
            I. REKAPITULASI KAS AKHIR TURNAMEN
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center sm:text-left">
            <div className="border-b sm:border-b-0 sm:border-r border-black/30 pb-2 sm:pb-0 sm:pr-3">
              <span className="text-[10px] uppercase font-bold text-gray-500 block">
                Total Pemasukan Kas
              </span>
              <span className="text-lg font-black text-green-700">
                {formatRupiah(overview.totalAllIncome)}
              </span>
              <div className="text-[10px] text-gray-600 mt-0.5">
                Reg Tim: {formatRupiah(overview.totalRegistrationIncome)} | Sponsor:{' '}
                {formatRupiah(overview.totalOtherIncome)}
              </div>
            </div>

            <div className="border-b sm:border-b-0 sm:border-r border-black/30 pb-2 sm:pb-0 sm:pr-3">
              <span className="text-[10px] uppercase font-bold text-gray-500 block">
                Total Pengeluaran Kas
              </span>
              <span className="text-lg font-black text-red-600">
                {formatRupiah(overview.totalExpenses)}
              </span>
              <div className="text-[10px] text-gray-600 mt-0.5">
                {overview.expenseCount} Transaksi Pengeluaran
              </div>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-gray-500 block">
                Saldo Kas Akhir (Net Cashflow)
              </span>
              <span
                className={`text-lg font-black ${
                  overview.isSurplus ? 'text-green-800' : 'text-red-700'
                }`}
              >
                {formatRupiah(overview.netCashflow)}
              </span>
              <span className="inline-block border border-black px-1.5 py-0.2 text-[9px] font-bold uppercase ml-1.5">
                {overview.isSurplus ? 'SURPLUS' : 'DEFISIT'}
              </span>
            </div>
          </div>
        </div>

        {/* Section II: Rincian Pemasukan */}
        <div className="mb-6 font-sans">
          <h4 className="font-heading font-black text-xs uppercase mb-2 border-b border-black pb-1">
            II. RINCIAN PEMASUKAN DANA
          </h4>

          {/* Sub A: Registrasi Tim */}
          <div className="mb-3">
            <div className="flex items-center justify-between text-xs font-bold bg-gray-100 p-1.5 border border-black">
              <span>A. Biaya Pendaftaran Tim ({overview.teamCount.paid} Tim Lunas / Dibebaskan)</span>
              <span>Subtotal: {formatRupiah(overview.totalRegistrationIncome)}</span>
            </div>
            {teamRegistrationList.length > 0 && (
              <table className="w-full text-left text-[11px] border-collapse border border-black/40 mt-1">
                <thead>
                  <tr className="bg-gray-50 font-bold border-b border-black/40">
                    <th className="p-1.5 w-8 text-center border-r border-black/20">No</th>
                    <th className="p-1.5 border-r border-black/20">Nama Tim</th>
                    <th className="p-1.5 border-r border-black/20">Klub Asal</th>
                    <th className="p-1.5 text-center border-r border-black/20">Status</th>
                    <th className="p-1.5 text-right">Nominal</th>
                  </tr>
                </thead>
                <tbody>
                  {teamRegistrationList.map((tm, idx) => (
                    <tr key={idx} className="border-b border-black/20">
                      <td className="p-1.5 text-center border-r border-black/20">{idx + 1}</td>
                      <td className="p-1.5 font-bold border-r border-black/20">{tm.teamName}</td>
                      <td className="p-1.5 border-r border-black/20">{tm.clubName || '-'}</td>
                      <td className="p-1.5 text-center border-r border-black/20">{tm.paymentStatus}</td>
                      <td className="p-1.5 text-right font-medium">{formatRupiah(tm.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Sub B: Pemasukan Lain / Sponsor */}
          <div>
            <div className="flex items-center justify-between text-xs font-bold bg-gray-100 p-1.5 border border-black">
              <span>B. Pemasukan Sponsor, Hibah, Donasi & Lainnya ({incomes.length} Transaksi)</span>
              <span>Subtotal: {formatRupiah(overview.totalOtherIncome)}</span>
            </div>
            {incomes.length === 0 ? (
              <div className="p-2 text-center text-[11px] italic text-gray-500 border border-t-0 border-black/30">
                Tidak ada pemasukan lain dicatat.
              </div>
            ) : (
              <table className="w-full text-left text-[11px] border-collapse border border-black/40 mt-1">
                <thead>
                  <tr className="bg-gray-50 font-bold border-b border-black/40">
                    <th className="p-1.5 w-8 text-center border-r border-black/20">No</th>
                    <th className="p-1.5 border-r border-black/20">Tanggal</th>
                    <th className="p-1.5 border-r border-black/20">Keterangan Sumber</th>
                    <th className="p-1.5 border-r border-black/20">Kategori</th>
                    <th className="p-1.5 border-r border-black/20">Instansi / Donatur</th>
                    <th className="p-1.5 text-right">Nominal</th>
                  </tr>
                </thead>
                <tbody>
                  {incomes.map((inc, idx) => (
                    <tr key={inc.id} className="border-b border-black/20">
                      <td className="p-1.5 text-center border-r border-black/20">{idx + 1}</td>
                      <td className="p-1.5 whitespace-nowrap border-r border-black/20">
                        {formatDate(inc.incomeDate)}
                      </td>
                      <td className="p-1.5 font-bold border-r border-black/20">{inc.title}</td>
                      <td className="p-1.5 border-r border-black/20">{inc.categoryLabel}</td>
                      <td className="p-1.5 border-r border-black/20">{inc.sourceName || '-'}</td>
                      <td className="p-1.5 text-right font-medium">{formatRupiah(inc.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Section III: Rincian Pengeluaran Operasional */}
        <div className="mb-6 font-sans">
          <div className="flex items-center justify-between border-b border-black pb-1 mb-2">
            <h4 className="font-heading font-black text-xs uppercase">
              III. RINCIAN PENGELUARAN OPERASIONAL ({expenses.length} Transaksi)
            </h4>
            <span className="text-xs font-black">
              Total Pengeluaran: {formatRupiah(overview.totalExpenses)}
            </span>
          </div>

          {expenses.length === 0 ? (
            <div className="p-2 text-center text-[11px] italic text-gray-500 border border-black/30">
              Belum ada pengeluaran operasional dicatat.
            </div>
          ) : (
            <table className="w-full text-left text-[11px] border-collapse border border-black/40">
              <thead>
                <tr className="bg-gray-50 font-bold border-b border-black/40">
                  <th className="p-1.5 w-8 text-center border-r border-black/20">No</th>
                  <th className="p-1.5 border-r border-black/20">Tanggal</th>
                  <th className="p-1.5 border-r border-black/20">Keterangan Belanja</th>
                  <th className="p-1.5 border-r border-black/20">Kategori</th>
                  <th className="p-1.5 border-r border-black/20">Penerima / Vendor</th>
                  <th className="p-1.5 text-right">Nominal</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((exp, idx) => (
                  <tr key={exp.id} className="border-b border-black/20">
                    <td className="p-1.5 text-center border-r border-black/20">{idx + 1}</td>
                    <td className="p-1.5 whitespace-nowrap border-r border-black/20">
                      {formatDate(exp.expenseDate)}
                    </td>
                    <td className="p-1.5 font-bold border-r border-black/20">
                      {exp.title}
                      {exp.notes && (
                        <span className="block text-[10px] text-gray-500 italic">
                          {exp.notes}
                        </span>
                      )}
                    </td>
                    <td className="p-1.5 border-r border-black/20">{exp.categoryLabel}</td>
                    <td className="p-1.5 border-r border-black/20">{exp.recipient || '-'}</td>
                    <td className="p-1.5 text-right font-medium">{formatRupiah(exp.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Section IV: Rekap Alokasi Biaya per Kategori */}
        {expenseCategoryBreakdown.length > 0 && (
          <div className="mb-6 font-sans">
            <h4 className="font-heading font-black text-xs uppercase mb-2 border-b border-black pb-1">
              IV. REKAPITULASI ALOKASI BIAYA PENGELUARAN
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px]">
              {expenseCategoryBreakdown.map((cat) => (
                <div key={cat.category} className="border border-black p-2 bg-gray-50/70">
                  <div className="font-bold text-gray-700">{cat.label}</div>
                  <div className="text-xs font-black text-black mt-0.5">
                    {formatRupiah(cat.amount)}
                  </div>
                  <div className="text-[9px] text-gray-500">
                    {cat.percentage}% dari total pengeluaran
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section V: Lembar Tanda Tangan / Pengesahan */}
        <div className="mt-10 font-sans break-inside-avoid">
          <div className="text-right text-[11px] mb-6">
            Ditetapkan pada: {formatDate(new Date())}
          </div>
          <div className="grid grid-cols-2 gap-8 text-center text-xs">
            <div>
              <p className="font-bold text-gray-700">Mengetahui,</p>
              <p className="font-black uppercase text-black">Ketua Panitia Pelaksana</p>
              <div className="h-20" /> {/* Area tanda tangan */}
              <p className="font-black underline uppercase text-black">
                ( ............................................ )
              </p>
            </div>
            <div>
              <p className="font-bold text-gray-700">Dibuat Oleh,</p>
              <p className="font-black uppercase text-black">Bendahara / Sie Keuangan</p>
              <div className="h-20" /> {/* Area tanda tangan */}
              <p className="font-black underline uppercase text-black">
                ( ............................................ )
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
