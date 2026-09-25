// src/features/dashboard/RecentTournamentsWidget.tsx
import Link from 'next/link'
import { Trophy, Plus, ArrowRight, MapPin, Users, Calendar, ExternalLink } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import { TournamentStatus, BracketStatus, SportType, TournamentCategory } from '@prisma/client'

interface RecentTournamentsWidgetProps {
  tournaments: Array<{
    id: string
    name: string
    slug: string
    logoUrl: string | null
    sportType: SportType
    category: TournamentCategory
    status: TournamentStatus
    isRegistrationOpen: boolean
    venueName: string | null
    startDate: Date | null
    endDate: Date | null
    createdAt: Date
    teamCount: number
    bracket: {
      id: string
      status: BracketStatus
      bracketSize: number
      totalTeams: number
    } | null
  }>
}

export function RecentTournamentsWidget({ tournaments }: RecentTournamentsWidgetProps) {
  return (
    <div className="border-3 border-black bg-white p-5 sm:p-6 shadow-[4px_4px_0px_0px_#000]">
      {/* Widget Header */}
      <div className="flex items-center justify-between pb-4 mb-5 border-b-3 border-black gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-none border-2 border-black bg-[#FEF08A] flex items-center justify-center shadow-[2px_2px_0px_0px_#000]">
            <Trophy size={16} strokeWidth={2.5} className="text-black" />
          </div>
          <div>
            <h2 className="font-heading text-lg sm:text-xl font-black text-black">
              TURNAMEN TERKINI
            </h2>
            <p className="font-body text-xs text-gray-600">
              Daftar kegiatan turnamen aktif dan terbaru
            </p>
          </div>
        </div>

        <Link
          href="/admin/tournaments"
          className="inline-flex items-center gap-1 font-heading text-xs font-black uppercase text-black hover:underline group shrink-0"
        >
          <span>Semua Turnamen</span>
          <ArrowRight size={14} strokeWidth={3} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* Content */}
      {tournaments.length === 0 ? (
        <div className="border-2 border-dashed border-black p-8 text-center bg-[#F9FAFB]">
          <Trophy size={36} className="mx-auto text-gray-400 mb-2" />
          <p className="font-heading text-base font-black text-black">
            Belum Ada Turnamen yang Dibuat
          </p>
          <p className="font-body text-xs text-gray-600 mt-1 max-w-sm mx-auto">
            Mulai kelola kejuaraan olahraga Anda dengan membuat turnamen pertama.
          </p>
          <Link
            href="/admin/tournaments/new"
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-[#FEF08A] text-black font-heading text-xs font-black uppercase border-2 border-black shadow-[2px_2px_0px_0px_#000] hover:-translate-y-0.5 transition-all"
          >
            <Plus size={14} strokeWidth={3} />
            <span>Buat Turnamen Sekarang</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {tournaments.map((t) => {
            const statusBadgeColor =
              t.status === 'ACTIVE'
                ? 'bg-[#D4F5C4] text-black'
                : t.status === 'COMPLETED'
                ? 'bg-[#C8E6FF] text-black'
                : 'bg-[#F3F4F6] text-gray-700'

            const statusText =
              t.status === 'ACTIVE'
                ? 'AKTIF'
                : t.status === 'COMPLETED'
                ? 'SELESAI'
                : 'DRAFT'

            const bracketStatusText =
              t.bracket?.status === 'PUBLISHED'
                ? '● Bagan Terbit'
                : t.bracket?.status === 'LOCKED'
                ? '🔒 Bagan Terkunci'
                : t.bracket?.status === 'GENERATED'
                ? '🎲 Bagan Diacak'
                : 'Belum Diundi'

            const bracketStatusColor =
              t.bracket?.status === 'PUBLISHED'
                ? 'bg-[#D4F5C4] border-black text-black'
                : t.bracket?.status === 'LOCKED'
                ? 'bg-[#FEF08A] border-black text-black'
                : t.bracket?.status === 'GENERATED'
                ? 'bg-[#E8D5FF] border-black text-black'
                : 'bg-gray-100 border-gray-300 text-gray-600'

            return (
              <div
                key={t.id}
                className="border-2 border-black p-4 bg-[#FFFBEB]/40 hover:bg-[#FFFBEB] shadow-[2px_2px_0px_0px_#000] hover:shadow-[3px_3px_0px_0px_#000] transition-all"
              >
                {/* Top: Logo & Title & Badges */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {/* Logo */}
                    <div className="w-12 h-12 rounded-none border-2 border-black bg-white flex items-center justify-center shrink-0 overflow-hidden shadow-[2px_2px_0px_0px_#000]">
                      {t.logoUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={t.logoUrl}
                          alt={t.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Trophy size={20} className="text-gray-400" />
                      )}
                    </div>

                    {/* Name & Subtitle */}
                    <div>
                      <Link
                        href={`/admin/tournaments/${t.id}`}
                        className="font-heading text-base font-black text-black hover:underline line-clamp-1"
                      >
                        {t.name}
                      </Link>
                      <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                        <span className="font-body text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.2 bg-white border border-black text-black">
                          {t.sportType} • {t.category}
                        </span>
                        <span
                          className={`font-body text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.2 border border-black ${statusBadgeColor}`}
                        >
                          {statusText}
                        </span>
                        <span
                          className={`font-body text-[10px] font-bold px-1.5 py-0.2 border border-black ${
                            t.isRegistrationOpen
                              ? 'bg-[#D4F5C4] text-black'
                              : 'bg-gray-100 text-gray-500'
                          }`}
                        >
                          {t.isRegistrationOpen ? 'Pendaftaran Buka' : 'Pendaftaran Tutup'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right side stats badge */}
                  <div className="flex sm:flex-col items-end justify-between sm:justify-center gap-1 shrink-0">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-black bg-white px-2 py-0.5 border border-black">
                      <Users size={12} />
                      <strong>{t.teamCount}</strong> Tim Peserta
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 border ${bracketStatusColor}`}
                    >
                      {bracketStatusText}
                    </span>
                  </div>
                </div>

                {/* Middle: Details (Venue & Date) */}
                <div className="mt-3 pt-2.5 border-t border-black/10 flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-gray-600 font-medium">
                  {t.venueName && (
                    <span className="flex items-center gap-1">
                      <MapPin size={13} className="text-gray-500" />
                      <span>{t.venueName}</span>
                    </span>
                  )}
                  {t.startDate && (
                    <span className="flex items-center gap-1">
                      <Calendar size={13} className="text-gray-500" />
                      <span>
                        {formatDate(t.startDate, { day: 'numeric', month: 'short' })}
                        {t.endDate
                          ? ` - ${formatDate(t.endDate, { day: 'numeric', month: 'short', year: 'numeric' })}`
                          : ''}
                      </span>
                    </span>
                  )}
                </div>

                {/* Bottom: Fast Action Buttons */}
                <div className="mt-3 pt-2.5 border-t border-black/10 flex flex-wrap items-center gap-1.5">
                  <Link
                    href={`/admin/tournaments/${t.id}`}
                    className="px-2.5 py-1 bg-white text-black font-body text-xs font-bold border border-black shadow-[1px_1px_0px_0px_#000] hover:bg-[#FEF08A] transition-all"
                  >
                    Detail
                  </Link>
                  <Link
                    href={`/admin/tournaments/${t.id}/teams`}
                    className="px-2.5 py-1 bg-white text-black font-body text-xs font-bold border border-black shadow-[1px_1px_0px_0px_#000] hover:bg-[#B8F5E6] transition-all"
                  >
                    Tim ({t.teamCount})
                  </Link>
                  <Link
                    href={`/admin/tournaments/${t.id}/bracket`}
                    className="px-2.5 py-1 bg-white text-black font-body text-xs font-bold border border-black shadow-[1px_1px_0px_0px_#000] hover:bg-[#E8D5FF] transition-all"
                  >
                    Bagan
                  </Link>
                  <Link
                    href={`/admin/matches?tournamentId=${t.id}`}
                    className="px-2.5 py-1 bg-white text-black font-body text-xs font-bold border border-black shadow-[1px_1px_0px_0px_#000] hover:bg-[#FFE5B4] transition-all"
                  >
                    Pertandingan
                  </Link>
                  <Link
                    href={`/admin/payments?tournamentId=${t.id}`}
                    className="px-2.5 py-1 bg-white text-black font-body text-xs font-bold border border-black shadow-[1px_1px_0px_0px_#000] hover:bg-[#FFD6CC] transition-all"
                  >
                    Kas
                  </Link>
                  <Link
                    href={`/turnamen/${t.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1 bg-[#F3F4F6] text-black font-body text-xs font-bold border border-black shadow-[1px_1px_0px_0px_#000] hover:bg-black hover:text-white transition-all ml-auto inline-flex items-center gap-1"
                  >
                    <span>Portal Publik</span>
                    <ExternalLink size={11} />
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
