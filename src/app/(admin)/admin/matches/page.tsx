// src/app/(admin)/admin/matches/page.tsx
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Trophy, Shuffle, Calendar, ExternalLink, ArrowRight } from 'lucide-react'

import { createClient } from '@/lib/supabase/server'
import { getOrCreateDbUser } from '@/services/user.service'
import { getTournaments } from '@/services/tournament.service'
import { getTournamentMatches } from '@/services/match.service'
import { TournamentSwitcher } from '@/features/bracket/TournamentSwitcher'
import { MatchListPanel } from '@/features/matches/MatchListPanel'

interface PageProps {
  searchParams: Promise<{ tournamentId?: string }>
}

export default async function AdminMatchesPage({ searchParams }: PageProps) {
  const { tournamentId } = await searchParams

  const supabase = await createClient()
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser()

  if (!authUser) {
    redirect('/login')
  }

  const dbUser = await getOrCreateDbUser(authUser)
  if (!dbUser) {
    redirect('/login')
  }

  const isSuperAdmin = dbUser.role === 'SUPER_ADMIN'
  const isOperator = dbUser.role === 'OPERATOR'
  const isOperatorOfAdmin = isOperator && Boolean(dbUser.createdById) && dbUser.createdBy?.role === 'ADMIN'

  // Ambil daftar turnamen yang dapat dikelola oleh user ini:
  // - Super Admin: semua turnamen
  // - Admin: turnamen yang dibuat oleh dirinya sendiri (dbUser.id)
  // - Operator Admin: turnamen yang dibuat oleh admin pembuat akun operator (dbUser.createdById)
  // - Operator Global (dibuat Super Admin / seed): semua turnamen
  const tournaments = await getTournaments({
    userId: isSuperAdmin ? undefined : dbUser.id,
    isSuperAdmin: isSuperAdmin || (isOperator && !isOperatorOfAdmin),
    userRole: dbUser.role,
    operatorAdminId: isOperatorOfAdmin ? (dbUser.createdById || undefined) : undefined,
  })

  if (tournaments.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="font-heading text-2xl sm:text-3xl font-black text-black">
          MANAJEMEN PERTANDINGAN
        </h1>
        <div className="rounded-base border-3 border-black bg-white p-8 text-center shadow-[4px_4px_0px_0px_#000]">
          <Trophy size={40} className="mx-auto text-gray-400 mb-3" />
          <h2 className="font-heading text-lg font-black text-black">
            BELUM ADA TURNAMEN
          </h2>
          <p className="font-body text-xs sm:text-sm text-gray-600 mt-1 max-w-md mx-auto">
            Anda belum memiliki turnamen yang dibuat. Silakan buat turnamen terlebih dahulu sebelum mengatur jadwal dan skor pertandingan.
          </p>
          <div className="mt-5">
            <Link
              href="/admin/tournaments/new"
              className="inline-flex items-center gap-2 rounded-base border-2 border-black bg-[#FEF08A] px-5 py-2.5 font-heading text-xs font-black uppercase tracking-wider text-black shadow-[3px_3px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_#000] transition-all"
            >
              + Buat Turnamen Baru
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // Pilih turnamen aktif (berdasarkan query parameter URL atau turnamen pertama)
  const selectedTournamentId = tournamentId || tournaments[0].id
  const currentTournament = tournaments.find((t) => t.id === selectedTournamentId) || tournaments[0]

  // Ambil daftar pertandingan untuk turnamen terpilih
  const matches = await getTournamentMatches(currentTournament.id)

  // Metrik ringkas
  const totalMatches = matches.length
  const liveMatches = matches.filter((m) => m.status === 'IN_PROGRESS').length
  const completedMatches = matches.filter((m) => m.status === 'COMPLETED').length
  const scheduledMatches = matches.filter(
    (m) => m.status === 'SCHEDULED' && (m.scheduledTime || m.courtNumber)
  ).length

  return (
    <div className="space-y-6">
      {/* TOP BANNER: KONTROL TURNAMEN & NAVIGASI CEPAT */}
      <div className="rounded-base border-3 border-black bg-[#C8E6FF] p-4 sm:p-5 shadow-[4px_4px_0px_0px_#000] space-y-3">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b-2 border-black/20 pb-3">
          <div className="flex items-center gap-3">
            <div className="size-11 rounded-base border-2 border-black bg-white flex items-center justify-center font-heading text-xl font-black shadow-[2px_2px_0px_0px_#000]">
              ⏱️
            </div>
            <div>
              <span className="font-heading text-[10px] font-black uppercase text-black/70 tracking-wider">
                PORTAL JADWAL & SKOR PERTANDINGAN
              </span>
              <h1 className="font-heading text-xl sm:text-2xl font-black text-black tracking-tight leading-tight">
                {currentTournament.name}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-base border-2 border-black bg-white px-3 py-1 font-heading text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000]">
              Cabang: {currentTournament.sportType}
            </span>
            <span className="rounded-base border-2 border-black bg-white px-3 py-1 font-heading text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000]">
              Best of {currentTournament.bestOf}
            </span>
            <span className="rounded-base border-2 border-black bg-black px-3 py-1 font-heading text-xs font-black uppercase text-white">
              Status: {currentTournament.status}
            </span>
          </div>
        </div>

        {/* Action Toolbar & Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/admin/draw?tournamentId=${currentTournament.id}`}
              className="inline-flex items-center gap-1.5 rounded-base border-2 border-black bg-[#E8D5FF] px-3.5 py-1.5 font-heading text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#DBC0FD] transition-all"
            >
              <Shuffle size={14} /> Bagan Pohon
            </Link>
            <Link
              href={`/admin/tournaments/${currentTournament.id}`}
              className="inline-flex items-center gap-1.5 rounded-base border-2 border-black bg-white px-3.5 py-1.5 font-heading text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-gray-100 transition-all"
            >
              Detail Turnamen
            </Link>
            {currentTournament.isPublished && (
              <Link
                href={`/turnamen/${currentTournament.slug}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 rounded-base border-2 border-black bg-white px-3.5 py-1.5 font-heading text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-gray-100 transition-all"
              >
                Halaman Publik <ExternalLink size={12} />
              </Link>
            )}
          </div>

          {/* Pemilih Turnamen jika memiliki lebih dari 1 turnamen */}
          {tournaments.length > 1 && (
            <TournamentSwitcher
              basePath="/admin/matches"
              tournaments={tournaments.map((t) => ({
                id: t.id,
                name: t.name,
                sportType: t.sportType,
              }))}
              currentTournamentId={currentTournament.id}
            />
          )}
        </div>
      </div>

      {/* Konten Utama */}
      {matches.length === 0 ? (
        <div className="rounded-base border-3 border-black bg-white p-8 text-center shadow-[4px_4px_0px_0px_#000] space-y-3">
          <Trophy size={44} className="mx-auto text-gray-400" />
          <h2 className="font-heading text-lg font-black text-black">
            BAGAN BELUM DIUNDI
          </h2>
          <p className="font-body text-xs sm:text-sm text-gray-600 max-w-md mx-auto">
            Pertandingan belum tersedia karena bagan sistem gugur untuk turnamen ini belum dibuat atau belum dikunci.
          </p>
          <div className="pt-2">
            <Link
              href={`/admin/draw?tournamentId=${currentTournament.id}`}
              className="inline-flex items-center gap-2 rounded-base border-2 border-black bg-[#FEF08A] px-5 py-2.5 font-heading text-xs font-black uppercase tracking-wider text-black shadow-[3px_3px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#000] transition-all"
            >
              <Shuffle size={15} /> Buat & Kunci Bagan Sekarang →
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Metrik Ringkas Neo-Brutalist */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-base border-2 border-black bg-white p-3.5 shadow-[2px_2px_0px_0px_#000]">
              <p className="font-heading text-[10px] font-black uppercase text-gray-500">
                Total Pertandingan
              </p>
              <p className="font-heading text-2xl font-black text-black mt-1">
                {totalMatches}
              </p>
            </div>

            <div className="rounded-base border-2 border-black bg-[#C8E6FF] p-3.5 shadow-[2px_2px_0px_0px_#000]">
              <p className="font-heading text-[10px] font-black uppercase text-gray-700">
                Sudah Terjadwal
              </p>
              <p className="font-heading text-2xl font-black text-black mt-1">
                {scheduledMatches}
              </p>
            </div>

            <div className="rounded-base border-2 border-black bg-[#FFD6CC] p-3.5 shadow-[2px_2px_0px_0px_#000]">
              <div className="flex items-center justify-between">
                <p className="font-heading text-[10px] font-black uppercase text-gray-700">
                  Live Match
                </p>
                {liveMatches > 0 && (
                  <span className="size-2 rounded-full bg-red-600 animate-pulse" />
                )}
              </div>
              <p className="font-heading text-2xl font-black text-black mt-1">
                {liveMatches}
              </p>
            </div>

            <div className="rounded-base border-2 border-black bg-[#D4F5C4] p-3.5 shadow-[2px_2px_0px_0px_#000]">
              <p className="font-heading text-[10px] font-black uppercase text-gray-700">
                Selesai (Final)
              </p>
              <p className="font-heading text-2xl font-black text-black mt-1">
                {completedMatches}
              </p>
            </div>
          </div>

          {/* Panel Daftar Pertandingan */}
          <MatchListPanel
            tournamentId={currentTournament.id}
            tournamentName={currentTournament.name}
            sportType={currentTournament.sportType}
            sportConfig={{
              bestOf: currentTournament.bestOf,
              pointsPerSet: currentTournament.pointsPerSet,
              pointsFinalSet: currentTournament.pointsFinalSet,
              deuceEnabled: currentTournament.deuceEnabled,
            }}
            matches={matches}
          />
        </>
      )}
    </div>
  )
}
