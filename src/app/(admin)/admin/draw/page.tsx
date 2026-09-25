// src/app/(admin)/admin/draw/page.tsx
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Trophy } from 'lucide-react'

import { createClient } from '@/lib/supabase/server'
import { getOrCreateDbUser } from '@/services/user.service'
import { getTournaments } from '@/services/tournament.service'
import { getTournamentTeams } from '@/services/tournament-team.service'
import { getBracketByTournamentId } from '@/services/bracket.service'
import { groupParticipants } from '@/core/bracket/draw-engine'
import { DrawManagementPanel } from '@/features/bracket/DrawManagementPanel'
import { TournamentSwitcher } from '@/features/bracket/TournamentSwitcher'

interface PageProps {
  searchParams: Promise<{ tournamentId?: string }>
}

export default async function AdminDrawPage({ searchParams }: PageProps) {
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

  if (dbUser.role === 'OPERATOR') {
    redirect('/admin/matches')
  }

  const isSuperAdmin = dbUser.role === 'SUPER_ADMIN'

  // Ambil daftar turnamen yang dapat dikelola admin ini
  const tournaments = await getTournaments({
    userId: isSuperAdmin ? undefined : dbUser.id,
    isSuperAdmin,
  })

  if (tournaments.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="font-heading text-2xl sm:text-3xl font-black text-black">
          PENGUNDIAN BAGAN PERTANDINGAN
        </h1>
        <div className="rounded-base border-3 border-black bg-white p-8 text-center shadow-[4px_4px_0px_0px_#000]">
          <Trophy size={40} className="mx-auto text-gray-400 mb-3" />
          <h2 className="font-heading text-lg font-black text-black">
            BELUM ADA TURNAMEN
          </h2>
          <p className="font-body text-xs sm:text-sm text-gray-600 mt-1 max-w-md mx-auto">
            Anda belum memiliki turnamen yang dibuat. Silakan buat turnamen terlebih dahulu sebelum melakukan pengundian bagan.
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

  // Pilih turnamen aktif (berdasarkan parameter URL atau turnamen pertama)
  const selectedTournamentId = tournamentId || tournaments[0].id
  const currentTournament = tournaments.find((t) => t.id === selectedTournamentId) || tournaments[0]

  // Ambil tim terdaftar & bagan tersimpan
  const registeredTeams = await getTournamentTeams(currentTournament.id)
  const existingBracket = await getBracketByTournamentId(currentTournament.id)

  // Analisis grup yang terdeteksi
  const participants = registeredTeams.map((rt) => ({
    id: rt.id,
    teamId: rt.team.id,
    name: rt.team.name,
    groupName: rt.team.groupName,
    clubId: rt.team.clubId,
    clubName: rt.team.club?.name || null,
    seedNumber: rt.seedNumber,
    logoUrl: rt.team.logoUrl,
    region: rt.team.region,
    captainName: rt.team.captainName,
    paymentStatus: rt.paymentStatus,
  }))

  const detectedGroups = groupParticipants(participants).filter((g) => g.teams.length > 1)

  return (
    <div className="space-y-6">
      {/* TOP BORDER: BANNER TURNAMEN UTAMA */}
      <div className="rounded-base border-3 border-black bg-[#FEF08A] p-4 sm:p-5 shadow-[4px_4px_0px_0px_#000] space-y-3">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b-2 border-black/20 pb-3">
          <div className="flex items-center gap-3">
            <div className="size-11 rounded-base border-2 border-black bg-white flex items-center justify-center font-heading text-xl font-black shadow-[2px_2px_0px_0px_#000]">
              🏐
            </div>
            <div>
              <span className="font-heading text-[10px] font-black uppercase text-black/70 tracking-wider">
                PORTAL PENGUNDIAN & BAGAN PERTANDINGAN
              </span>
              <h1 className="font-heading text-xl sm:text-2xl font-black text-black tracking-tight leading-tight">
                {currentTournament.name}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-base border-2 border-black bg-white px-3 py-1 font-heading text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000]">
              Cabang: {currentTournament.sportType}
            </span>
            <span className="rounded-base border-2 border-black bg-black px-3 py-1 font-heading text-xs font-black uppercase text-white">
              Status: {currentTournament.status}
            </span>
          </div>
        </div>

        {/* Pemilih Turnamen jika memiliki lebih dari 1 turnamen */}
        {tournaments.length > 1 && (
          <div className="rounded-base border-2 border-black bg-white p-3 shadow-[2px_2px_0px_0px_#000] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-heading text-xs font-black uppercase text-black">
                PILIH TURNAMEN:
              </span>
              <span className="font-body text-xs text-gray-500">
                (Total {tournaments.length} Turnamen Dikelola)
              </span>
            </div>
            <TournamentSwitcher
              tournaments={tournaments.map((t) => ({
                id: t.id,
                name: t.name,
                sportType: t.sportType,
              }))}
              currentTournamentId={currentTournament.id}
            />
          </div>
        )}
      </div>

      {/* Main Draw Panel */}
      <DrawManagementPanel
        tournament={{
          id: currentTournament.id,
          name: currentTournament.name,
          slug: currentTournament.slug,
          status: currentTournament.status,
          sportType: currentTournament.sportType,
          category: currentTournament.category,
          logoUrl: currentTournament.logoUrl,
        }}
        registeredTeams={participants}
        registeredTeamsCount={registeredTeams.length}
        existingBracket={existingBracket}
        detectedGroups={detectedGroups}
      />
    </div>
  )
}
