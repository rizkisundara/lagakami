// src/app/(admin)/admin/tournaments/page.tsx
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Plus, MapPin, Calendar, Users, Trophy } from 'lucide-react'

import { getTournaments } from '@/services/tournament.service'
import { TOURNAMENT_STATUS_LABEL, TOURNAMENT_STATUS_COLOR } from '@/constants/tournament'
import type { TournamentStatus } from '@/types/tournament'
import { formatDate } from '@/lib/utils'
import { createClient } from '@/lib/supabase/server'
import { getOrCreateDbUser } from '@/services/user.service'
import { DeleteTournamentButton } from '@/features/tournaments/DeleteTournamentButton'

interface PageProps {
  searchParams: Promise<{ status?: string; search?: string }>
}

export default async function TournamentsPage({ searchParams }: PageProps) {
  const { status, search } = await searchParams

  const supabase = await createClient()
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser()
  const dbUser = authUser ? await getOrCreateDbUser(authUser) : null

  if (dbUser?.role === 'OPERATOR') {
    redirect('/admin/matches')
  }

  const isSuperAdmin = dbUser?.role === 'SUPER_ADMIN'

  const tournaments = await getTournaments({
    status: status ? (status as TournamentStatus) : undefined,
    search,
    userId: dbUser?.id,
    isSuperAdmin,
  })

  const statusFilters = [
    { label: 'Semua', value: '' },
    { label: 'Aktif', value: 'ACTIVE' },
    { label: 'Draft', value: 'DRAFT' },
    { label: 'Selesai', value: 'COMPLETED' },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-black text-black">
            DAFTAR TURNAMEN
          </h1>
          <p className="font-body text-xs sm:text-sm text-gray-600">
            Kelola turnamen, pendaftaran tim, dan publikasi bagan
          </p>
        </div>
        <Link
          href="/admin/tournaments/new"
          className="inline-flex min-h-[48px] items-center justify-center gap-2 border-2 border-black bg-black px-5 py-2.5 font-body text-sm font-bold uppercase tracking-wider text-white shadow-[4px_4px_0px_0px_#000] transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
        >
          <Plus size={18} /> Buat Turnamen Baru
        </Link>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap gap-2 border-2 border-black bg-white p-3 nb-shadow-sm">
        {statusFilters.map((f) => {
          const isActive = (status || '') === f.value
          return (
            <Link
              key={f.value}
              href={f.value ? `/admin/tournaments?status=${f.value}` : '/admin/tournaments'}
              className={`border-2 border-black px-4 py-1.5 font-body text-xs font-bold uppercase tracking-wider transition-all ${
                isActive
                  ? 'bg-black text-white'
                  : 'bg-white text-black hover:bg-[#FFF3B0]'
              }`}
            >
              {f.label}
            </Link>
          )
        })}
      </div>

      {/* Grid of Tournaments */}
      {tournaments.length === 0 ? (
        <div className="border-2 border-dashed border-black bg-white p-12 text-center">
          <Trophy size={48} className="mx-auto mb-3 text-gray-400" />
          <h3 className="font-body text-base font-bold text-black">Belum Ada Turnamen</h3>
          <p className="font-body mt-1 text-sm text-gray-500">
            Mulai dengan membuat turnamen baru untuk mengelola tim dan bagan pertandingan.
          </p>
          <Link
            href="/admin/tournaments/new"
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 border-2 border-black bg-[#FFF3B0] px-5 py-2 font-body text-xs font-bold uppercase tracking-wider text-black shadow-[3px_3px_0px_0px_#000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
          >
            <Plus size={16} /> Buat Sekarang
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {tournaments.map((t) => {
            const statusBg = TOURNAMENT_STATUS_COLOR[t.status] || '#F5F5F5'
            const statusLabel = TOURNAMENT_STATUS_LABEL[t.status] || t.status

            return (
              <div
                key={t.id}
                className="flex flex-col justify-between border-2 border-black bg-white p-5 nb-shadow transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
              >
                <div>
                  {/* Status & Cabor Badge */}
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span
                      className="border-2 border-black px-2.5 py-0.5 font-body text-xs font-black uppercase tracking-wider"
                      style={{ backgroundColor: statusBg }}
                    >
                      {statusLabel}
                    </span>
                    <span className="border border-black bg-[#E8D5FF] px-2 py-0.5 font-body text-[11px] font-bold uppercase">
                      {t.sportType} • {t.category}
                    </span>
                  </div>

                  {/* Title & Logo */}
                  <div className="flex items-start gap-3">
                    {t.logoUrl && (
                      <div className="relative h-12 w-12 shrink-0 border-2 border-black bg-white overflow-hidden shadow-[2px_2px_0px_0px_#000]">
                        <img
                          src={t.logoUrl}
                          alt={t.name}
                          className="h-full w-full object-contain p-0.5"
                        />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <Link href={`/admin/tournaments/${t.id}`}>
                        <h2 className="font-heading text-lg font-black text-black hover:underline leading-snug">
                          {t.name}
                        </h2>
                      </Link>
                    </div>
                  </div>

                  {/* Info details */}
                  <div className="mt-4 space-y-1.5 font-body text-xs text-black/80">
                    {t.venueName && (
                      <p className="flex items-center gap-2">
                        <MapPin size={14} className="flex-shrink-0 text-black" />
                        <span className="truncate">{t.venueName}{t.location ? `, ${t.location}` : ''}</span>
                      </p>
                    )}
                    {t.startDate && (
                      <p className="flex items-center gap-2">
                        <Calendar size={14} className="flex-shrink-0 text-black" />
                        <span>{formatDate(t.startDate)}</span>
                      </p>
                    )}
                    <p className="flex items-center gap-2 font-bold">
                      <Users size={14} className="flex-shrink-0 text-black" />
                      <span>{t._count.tournamentTeams} Tim Terdaftar</span>
                    </p>
                  </div>
                </div>

                {/* Bottom actions */}
                <div className="mt-5 border-t-2 border-black pt-4 flex items-center justify-between gap-2">
                  <Link
                    href={`/admin/tournaments/${t.id}`}
                    className="flex-1 text-center border-2 border-black bg-[#FFF3B0] py-2 font-body text-xs font-bold uppercase tracking-wider text-black shadow-[2px_2px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
                  >
                    Kelola Turnamen →
                  </Link>
                  <Link
                    href={`/admin/tournaments/${t.id}/edit`}
                    className="border-2 border-black bg-white px-3 py-2 font-body text-xs font-bold uppercase tracking-wider text-black hover:bg-gray-100"
                  >
                    Edit
                  </Link>
                  <DeleteTournamentButton
                    tournamentId={t.id}
                    tournamentName={t.name}
                    variant="icon"
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
