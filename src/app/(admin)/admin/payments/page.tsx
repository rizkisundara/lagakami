import { Metadata } from 'next'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { PlusCircle, Trophy } from 'lucide-react'
import { getCurrentDbUser } from '@/services/user.service'
import {
  getAdminTournamentsList,
  getTournamentPayments,
} from '@/services/payment.service'
import { getTournamentFinanceSummary } from '@/services/finance.service'
import { FinanceDashboard } from '@/features/finance/FinanceDashboard'

export const metadata: Metadata = {
  title: 'Keuangan & Kas Turnamen | LAGAKAMI',
  description: 'Kelola pembayaran pendaftaran tim, pemasukan sponsor, pengeluaran operasional, dan LPJ kas.',
}

interface PageProps {
  searchParams: Promise<{ tournamentId?: string; tab?: string }>
}

export default async function AdminPaymentsPage({ searchParams }: PageProps) {
  const current = await getCurrentDbUser()

  if (!current?.dbUser) {
    redirect('/login')
  }

  const dbUser = current.dbUser
  if (dbUser.role === 'OPERATOR') {
    redirect('/admin/matches')
  }

  const isSuperAdmin = dbUser.role === 'SUPER_ADMIN'
  const allTournaments = await getAdminTournamentsList(dbUser.id, isSuperAdmin)

  // Jika belum ada turnamen
  if (allTournaments.length === 0) {
    return (
      <div className="space-y-6">
        <div className="border-b-2 border-black pb-4">
          <h1 className="font-heading text-2xl sm:text-3xl font-black text-black">
            KEUANGAN & KAS TURNAMEN
          </h1>
          <p className="font-body text-xs sm:text-sm text-gray-700">
            Kelola verifikasi pembayaran tim, pemasukan sponsor, dan catatan kas pengeluaran operasional.
          </p>
        </div>

        <div className="border-3 border-black bg-white p-12 text-center nb-shadow max-w-lg mx-auto space-y-4">
          <div className="size-16 border-2 border-black bg-[#FFD6CC] mx-auto flex items-center justify-center shadow-[3px_3px_0px_0px_#000]">
            <Trophy size={32} className="text-black" />
          </div>
          <h3 className="font-heading text-xl font-black text-black">
            Belum Ada Turnamen Dibuat
          </h3>
          <p className="font-body text-xs sm:text-sm text-gray-600">
            Anda belum memiliki turnamen. Buat turnamen terlebih dahulu sebelum mengelola keuangan dan pembukuan kas.
          </p>
          <div className="pt-2">
            <Link
              href="/admin/tournaments/new"
              className="inline-flex items-center gap-2 border-2 border-black bg-black px-5 py-2.5 font-heading text-xs font-black uppercase text-white shadow-[3px_3px_0px_0px_#000] hover:bg-gray-800"
            >
              <PlusCircle size={16} /> Buat Turnamen Baru
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const resolvedSearchParams = await searchParams
  const requestedTournamentId = resolvedSearchParams?.tournamentId

  // Cari turnamen yang diminta, atau fallback ke yang pertama
  const activeTournament =
    allTournaments.find((t) => t.id === requestedTournamentId) ||
    allTournaments[0]

  const [paymentData, financeData] = await Promise.all([
    getTournamentPayments(activeTournament.id),
    getTournamentFinanceSummary(activeTournament.id),
  ])

  if (!paymentData || !financeData) {
    return (
      <div className="border-2 border-black bg-white p-6 nb-shadow text-center">
        <p className="font-body text-sm font-bold text-red-600">
          Data administrasi keuangan turnamen tidak dapat dimuat.
        </p>
      </div>
    )
  }

  const formattedTournaments = allTournaments.map((t) => ({
    id: t.id,
    name: t.name,
    category: t.category,
    sportType: t.sportType,
    registrationFee: Number(t.registrationFee),
    status: t.status,
    _count: t._count,
  }))

  return (
    <FinanceDashboard
      paymentData={paymentData}
      financeData={financeData}
      allTournaments={formattedTournaments}
    />
  )
}
