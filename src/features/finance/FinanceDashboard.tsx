// src/features/finance/FinanceDashboard.tsx
'use client'

import { useState, useTransition } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  CreditCard,
  Coins,
  Receipt,
  FileSpreadsheet,
  ChevronDown,
  Trophy,
  ArrowUpRight,
  ArrowDownRight,
  DollarSign,
} from 'lucide-react'
import { TournamentPaymentSummary } from '@/services/payment.service'
import { TournamentFinanceSummary } from '@/services/finance.service'
import { PaymentsDashboard } from '@/features/payments/PaymentsDashboard'
import { OtherIncomeList } from './OtherIncomeList'
import { ExpenseList } from './ExpenseList'
import { CashflowReportView } from './CashflowReportView'
import { formatRupiah } from '@/lib/utils'

export type FinanceTab = 'REGISTRATION' | 'OTHER_INCOME' | 'EXPENSES' | 'REPORT'

interface FinanceDashboardProps {
  paymentData: TournamentPaymentSummary
  financeData: TournamentFinanceSummary
  allTournaments: Array<{
    id: string
    name: string
    category: string
    sportType: string
    registrationFee: number
    status: string
    _count: { tournamentTeams: number }
  }>
}

export function FinanceDashboard({
  paymentData,
  financeData,
  allTournaments,
}: FinanceDashboardProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const currentTabFromUrl = (searchParams.get('tab') as FinanceTab) || 'REGISTRATION'
  const [activeTab, setActiveTab] = useState<FinanceTab>(currentTabFromUrl)

  const handleTabChange = (tab: FinanceTab) => {
    setActiveTab(tab)
    const params = new URLSearchParams(searchParams.toString())
    params.set('tab', tab)
    router.replace(`?${params.toString()}`, { scroll: false })
  }

  const { tournament, overview } = financeData

  // Tim data untuk laporan LPJ
  const teamRegistrationList = paymentData.teams.map((t) => ({
    teamName: t.teamName,
    clubName: t.clubName,
    amount:
      t.latestPayment?.amount ||
      (t.paymentStatus === 'PAID' ? paymentData.tournament.registrationFee : 0),
    paymentStatus: t.paymentStatus,
    paidAt: t.latestPayment?.paidAt || null,
  }))

  return (
    <div className="space-y-6">
      {/* Top Header & Tournament Selector */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b-2 border-black pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="border border-black bg-[#E8D5FF] px-2 py-0.5 font-body text-[10px] font-bold uppercase">
              Administrasi & Keuangan Turnamen
            </span>
            <span className="border border-black bg-[#D4F5C4] px-2 py-0.5 font-body text-[10px] font-bold uppercase">
              Biaya Reg: {formatRupiah(tournament.registrationFee)} / tim
            </span>
            <span
              className={`border border-black px-2 py-0.5 font-body text-[10px] font-bold uppercase ${
                overview.isSurplus ? 'bg-[#C8E6FF] text-blue-900' : 'bg-[#FFD6E0] text-red-900'
              }`}
            >
              Kas: {overview.isSurplus ? 'Surplus' : 'Defisit'}{' '}
              ({formatRupiah(overview.netCashflow)})
            </span>
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-black text-black">
            KEUANGAN & KAS TURNAMEN
          </h1>
          <p className="font-body text-xs sm:text-sm text-gray-700">
            Kelola verifikasi pembayaran tim, pencatatan sponsor/donasi, belanja operasional, dan LPJ kas.
          </p>
        </div>

        {/* Dropdown Tournament Switcher */}
        {allTournaments.length > 1 && (
          <div className="flex items-center gap-2">
            <label className="font-body text-xs font-bold text-gray-600 shrink-0">Turnamen:</label>
            <div className="relative">
              <select
                value={tournament.id}
                onChange={(e) => {
                  const params = new URLSearchParams(searchParams.toString())
                  params.set('tournamentId', e.target.value)
                  router.push(`?${params.toString()}`)
                }}
                className="appearance-none border-2 border-black bg-white pl-3 pr-8 py-2 font-heading text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] focus:outline-none"
              >
                {allTournaments.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t._count.tournamentTeams} Tim)
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-black"
              />
            </div>
          </div>
        )}
      </div>

      {/* Main Neo-Brutalist Tab Navigation */}
      <div className="border-b-2 border-black bg-white">
        <div className="flex overflow-x-auto gap-2 p-1">
          {/* Tab 1: Pemasukan Registrasi Tim */}
          <button
            type="button"
            onClick={() => handleTabChange('REGISTRATION')}
            className={`flex items-center gap-2 border-2 border-black px-4 py-2.5 text-xs font-heading font-black uppercase transition-all whitespace-nowrap ${
              activeTab === 'REGISTRATION'
                ? 'bg-black text-white shadow-[3px_3px_0px_0px_#000]'
                : 'bg-white text-black hover:bg-gray-100 shadow-[1px_1px_0px_0px_#000]'
            }`}
          >
            <CreditCard size={16} />
            <span>Pemasukan Tim</span>
            <span
              className={`border border-black px-1.5 py-0.2 text-[10px] ${
                activeTab === 'REGISTRATION'
                  ? 'bg-[#FEF08A] text-black font-black'
                  : 'bg-gray-100 text-gray-700 font-bold'
              }`}
            >
              {paymentData.stats.paidCount + paymentData.stats.waivedCount}/{paymentData.stats.totalTeams}
            </span>
          </button>

          {/* Tab 2: Pemasukan Lain & Sponsor */}
          <button
            type="button"
            onClick={() => handleTabChange('OTHER_INCOME')}
            className={`flex items-center gap-2 border-2 border-black px-4 py-2.5 text-xs font-heading font-black uppercase transition-all whitespace-nowrap ${
              activeTab === 'OTHER_INCOME'
                ? 'bg-black text-white shadow-[3px_3px_0px_0px_#000]'
                : 'bg-white text-black hover:bg-gray-100 shadow-[1px_1px_0px_0px_#000]'
            }`}
          >
            <Coins size={16} />
            <span>Sponsor & Pemasukan Lain</span>
            <span
              className={`border border-black px-1.5 py-0.2 text-[10px] ${
                activeTab === 'OTHER_INCOME'
                  ? 'bg-[#D4F5C4] text-black font-black'
                  : 'bg-gray-100 text-gray-700 font-bold'
              }`}
            >
              {financeData.incomes.length}
            </span>
          </button>

          {/* Tab 3: Pengeluaran Operasional */}
          <button
            type="button"
            onClick={() => handleTabChange('EXPENSES')}
            className={`flex items-center gap-2 border-2 border-black px-4 py-2.5 text-xs font-heading font-black uppercase transition-all whitespace-nowrap ${
              activeTab === 'EXPENSES'
                ? 'bg-black text-white shadow-[3px_3px_0px_0px_#000]'
                : 'bg-white text-black hover:bg-gray-100 shadow-[1px_1px_0px_0px_#000]'
            }`}
          >
            <Receipt size={16} />
            <span>Pengeluaran Operasional</span>
            <span
              className={`border border-black px-1.5 py-0.2 text-[10px] ${
                activeTab === 'EXPENSES'
                  ? 'bg-[#FFD6E0] text-black font-black'
                  : 'bg-gray-100 text-gray-700 font-bold'
              }`}
            >
              {financeData.expenses.length}
            </span>
          </button>

          {/* Tab 4: Rekap Kas & Cetak LPJ */}
          <button
            type="button"
            onClick={() => handleTabChange('REPORT')}
            className={`flex items-center gap-2 border-2 border-black px-4 py-2.5 text-xs font-heading font-black uppercase transition-all whitespace-nowrap ${
              activeTab === 'REPORT'
                ? 'bg-black text-white shadow-[3px_3px_0px_0px_#000]'
                : 'bg-white text-black hover:bg-gray-100 shadow-[1px_1px_0px_0px_#000]'
            }`}
          >
            <FileSpreadsheet size={16} />
            <span>Rekap Kas & LPJ</span>
            <span
              className={`border border-black px-1.5 py-0.2 text-[10px] ${
                overview.isSurplus
                  ? 'bg-[#C8E6FF] text-black font-black'
                  : 'bg-[#FFD6CC] text-red-900 font-black'
              }`}
            >
              {overview.isSurplus ? 'Surplus' : 'Defisit'}
            </span>
          </button>
        </div>
      </div>

      {/* Tab Panels */}
      <div>
        {activeTab === 'REGISTRATION' && (
          <PaymentsDashboard
            initialData={paymentData}
            allTournaments={allTournaments}
            hideHeader={true}
          />
        )}

        {activeTab === 'OTHER_INCOME' && (
          <OtherIncomeList
            tournamentId={tournament.id}
            incomes={financeData.incomes}
          />
        )}

        {activeTab === 'EXPENSES' && (
          <ExpenseList
            tournamentId={tournament.id}
            expenses={financeData.expenses}
            totalRegistrationIncome={overview.totalRegistrationIncome}
            totalOtherIncome={overview.totalOtherIncome}
          />
        )}

        {activeTab === 'REPORT' && (
          <CashflowReportView
            data={financeData}
            teamRegistrationList={teamRegistrationList}
          />
        )}
      </div>
    </div>
  )
}
