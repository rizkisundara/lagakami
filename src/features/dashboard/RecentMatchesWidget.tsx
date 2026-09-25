// src/features/dashboard/RecentMatchesWidget.tsx
import Link from 'next/link'
import { Calendar, ArrowRight, Radio, CheckCircle2, Clock } from 'lucide-react'
import { MatchStatus } from '@prisma/client'
import { formatDate } from '@/lib/utils'

interface RecentMatchesWidgetProps {
  matches: Array<{
    id: string
    matchNumber: number
    round: number
    courtNumber: number | null
    scheduledDate: Date | null
    scheduledTime: string | null
    status: MatchStatus
    homeSetsWon: number
    awaySetsWon: number
    homeTeamName: string
    homeTeamLogo: string | null
    awayTeamName: string
    awayTeamLogo: string | null
    winnerTeamName: string | null
    tournamentId: string
    tournamentName: string
    tournamentSlug: string
    scores: Array<{
      setNumber: number
      homeScore: number
      awayScore: number
    }>
  }>
}

export function RecentMatchesWidget({ matches }: RecentMatchesWidgetProps) {
  return (
    <div className="border-3 border-black bg-white p-5 sm:p-6 shadow-[4px_4px_0px_0px_#000]">
      {/* Widget Header */}
      <div className="flex items-center justify-between pb-4 mb-5 border-b-3 border-black gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-none border-2 border-black bg-[#E8D5FF] flex items-center justify-center shadow-[2px_2px_0px_0px_#000]">
            <Calendar size={16} strokeWidth={2.5} className="text-black" />
          </div>
          <div>
            <h2 className="font-heading text-lg sm:text-xl font-black text-black">
              PERTANDINGAN & SKOR
            </h2>
            <p className="font-body text-xs text-gray-600">
              Pertandingan berlangsung, jadwal mendatang & hasil terbaru
            </p>
          </div>
        </div>

        <Link
          href="/admin/matches"
          className="inline-flex items-center gap-1 font-heading text-xs font-black uppercase text-black hover:underline group shrink-0"
        >
          <span>Semua Match</span>
          <ArrowRight size={14} strokeWidth={3} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* Content */}
      {matches.length === 0 ? (
        <div className="border-2 border-dashed border-black p-8 text-center bg-[#F9FAFB]">
          <Calendar size={36} className="mx-auto text-gray-400 mb-2" />
          <p className="font-heading text-base font-black text-black">
            Belum Ada Pertandingan
          </p>
          <p className="font-body text-xs text-gray-600 mt-1 max-w-sm mx-auto">
            Pertandingan akan otomatis terbentuk ketika bagan turnamen diundi dan diterbitkan.
          </p>
          <Link
            href="/admin/draw"
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-[#E8D5FF] text-black font-heading text-xs font-black uppercase border-2 border-black shadow-[2px_2px_0px_0px_#000] hover:-translate-y-0.5 transition-all"
          >
            <span>Buka Pengundian Bagan</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {matches.map((m) => {
            const isLive = m.status === MatchStatus.IN_PROGRESS
            const isCompleted = m.status === MatchStatus.COMPLETED

            const setsScoreSummary = m.scores
              .map((s) => `${s.homeScore}-${s.awayScore}`)
              .join(', ')

            return (
              <div
                key={m.id}
                className={`border-2 border-black p-3.5 transition-all ${
                  isLive
                    ? 'bg-[#D4F5C4]/40 border-black shadow-[3px_3px_0px_0px_#000]'
                    : 'bg-white shadow-[2px_2px_0px_0px_#000] hover:bg-[#F9FAFB]'
                }`}
              >
                {/* Match Header Info */}
                <div className="flex items-center justify-between text-xs font-bold pb-2 border-b border-black/10 gap-2">
                  <div className="flex items-center gap-2 truncate">
                    <span className="text-black/60 truncate font-semibold">
                      {m.tournamentName}
                    </span>
                    <span className="text-black/30">•</span>
                    <span className="text-black font-mono">
                      Match #{m.matchNumber} (R{m.round})
                    </span>
                  </div>

                  {/* Status Badge */}
                  <div>
                    {isLive ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-600 text-white font-heading text-[10px] font-black uppercase tracking-wider border border-black shadow-[1px_1px_0px_0px_#000]">
                        <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                        LIVE
                      </span>
                    ) : isCompleted ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-black text-white font-body text-[10px] font-bold uppercase tracking-wider">
                        <CheckCircle2 size={10} />
                        SELESAI
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-100 text-gray-700 font-body text-[10px] font-bold uppercase tracking-wider border border-gray-300">
                        <Clock size={10} />
                        TERJADWAL
                      </span>
                    )}
                  </div>
                </div>

                {/* Match Teams & Scores */}
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex-1 space-y-1.5 min-w-0">
                    {/* Home Team */}
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-body text-sm truncate ${
                          m.winnerTeamName === m.homeTeamName
                            ? 'font-black text-black'
                            : 'font-medium text-gray-800'
                        }`}
                      >
                        {m.homeTeamName}
                      </span>
                      <span
                        className={`w-6 h-6 flex items-center justify-center text-xs font-heading font-black border border-black shrink-0 ${
                          m.homeSetsWon > m.awaySetsWon
                            ? 'bg-black text-white'
                            : 'bg-white text-black'
                        }`}
                      >
                        {m.homeSetsWon}
                      </span>
                    </div>

                    {/* Away Team */}
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-body text-sm truncate ${
                          m.winnerTeamName === m.awayTeamName
                            ? 'font-black text-black'
                            : 'font-medium text-gray-800'
                        }`}
                      >
                        {m.awayTeamName}
                      </span>
                      <span
                        className={`w-6 h-6 flex items-center justify-center text-xs font-heading font-black border border-black shrink-0 ${
                          m.awaySetsWon > m.homeSetsWon
                            ? 'bg-black text-white'
                            : 'bg-white text-black'
                        }`}
                      >
                        {m.awaySetsWon}
                      </span>
                    </div>
                  </div>

                  {/* Quick Action Button */}
                  <div className="shrink-0 pl-2 border-l border-black/10">
                    <Link
                      href={`/admin/matches?tournamentId=${m.tournamentId}`}
                      className="px-2.5 py-1.5 bg-[#FEF08A] text-black font-body text-xs font-bold border border-black shadow-[1px_1px_0px_0px_#000] hover:-translate-y-0.5 transition-all block text-center"
                    >
                      {isLive ? 'Skor' : isCompleted ? 'Hasil' : 'Jadwal'}
                    </Link>
                  </div>
                </div>

                {/* Match Footer: Venue & Sets Detail */}
                <div className="pt-2 border-t border-black/10 flex items-center justify-between text-[11px] text-gray-500 font-medium">
                  <div>
                    {m.courtNumber ? `Lap. ${m.courtNumber}` : 'Lapangan belum diatur'}{' '}
                    {m.scheduledTime ? `• ${m.scheduledTime} WIB` : ''}
                    {m.scheduledDate && ` (${formatDate(m.scheduledDate, { day: 'numeric', month: 'short' })})`}
                  </div>
                  {setsScoreSummary && (
                    <div className="font-mono text-black/70">
                      ({setsScoreSummary})
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
