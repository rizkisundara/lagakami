// src/features/dashboard/DashboardAlerts.tsx
import Link from 'next/link'
import { AlertCircle, Shuffle, Radio, ArrowRight } from 'lucide-react'

interface DashboardAlertsProps {
  alerts: {
    pendingPaymentsCount: number
    readyForDrawTournaments: Array<{
      id: string
      name: string
      slug: string
      teamCount: number
    }>
    liveMatches: Array<{
      id: string
      matchNumber: number
      tournamentId: string
      tournamentName: string
      homeTeamName: string
      awayTeamName: string
      courtNumber: number | null
    }>
  }
}

export function DashboardAlerts({ alerts }: DashboardAlertsProps) {
  const hasAlerts =
    alerts.pendingPaymentsCount > 0 ||
    alerts.readyForDrawTournaments.length > 0 ||
    alerts.liveMatches.length > 0

  if (!hasAlerts) return null

  return (
    <div className="space-y-3">
      {/* 1. Live Match Alert */}
      {alerts.liveMatches.map((match) => (
        <div
          key={match.id}
          className="border-3 border-black bg-[#D4F5C4] p-4 shadow-[4px_4px_0px_0px_#000] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-8 h-8 rounded-none border-2 border-black bg-white shrink-0">
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-600" />
              </span>
              <Radio size={16} strokeWidth={2.5} className="text-red-600" />
            </div>
            <div>
              <p className="font-heading text-sm font-black text-black">
                PERTANDINGAN LIVE SEDANG BERLANGSUNG
              </p>
              <p className="font-body text-xs text-black/80 font-medium">
                <span className="font-bold text-black">{match.homeTeamName}</span> vs{' '}
                <span className="font-bold text-black">{match.awayTeamName}</span> •{' '}
                {match.tournamentName} {match.courtNumber ? `(Lap. ${match.courtNumber})` : ''}
              </p>
            </div>
          </div>
          <Link
            href={`/admin/matches?tournamentId=${match.tournamentId}`}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-black text-white font-heading text-xs font-black uppercase tracking-wider border-2 border-black shadow-[2px_2px_0px_0px_#000] hover:bg-neutral-800 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 transition-all self-start sm:self-auto shrink-0"
          >
            <span>Input Skor Live</span>
            <ArrowRight size={13} strokeWidth={3} />
          </Link>
        </div>
      ))}

      {/* 2. Pending Verification Alert */}
      {alerts.pendingPaymentsCount > 0 && (
        <div className="border-3 border-black bg-[#FFD6CC] p-4 shadow-[4px_4px_0px_0px_#000] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-none border-2 border-black bg-white flex items-center justify-center shrink-0">
              <AlertCircle size={18} strokeWidth={2.5} className="text-amber-700" />
            </div>
            <div>
              <p className="font-heading text-sm font-black text-black">
                VERIFIKASI PEMBAYARAN PENDING
              </p>
              <p className="font-body text-xs text-black/80 font-medium">
                Terdapat <strong className="text-black font-black">{alerts.pendingPaymentsCount} tim</strong> yang telah mengunggah bukti transfer pendaftaran dan menunggu verifikasi panitia.
              </p>
            </div>
          </div>
          <Link
            href="/admin/payments"
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-black text-white font-heading text-xs font-black uppercase tracking-wider border-2 border-black shadow-[2px_2px_0px_0px_#000] hover:bg-neutral-800 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 transition-all self-start sm:self-auto shrink-0"
          >
            <span>Periksa Bukti Bayar</span>
            <ArrowRight size={13} strokeWidth={3} />
          </Link>
        </div>
      )}

      {/* 3. Ready for Draw Alert */}
      {alerts.readyForDrawTournaments.map((t) => (
        <div
          key={t.id}
          className="border-3 border-black bg-[#E8D5FF] p-4 shadow-[4px_4px_0px_0px_#000] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-none border-2 border-black bg-white flex items-center justify-center shrink-0">
              <Shuffle size={18} strokeWidth={2.5} className="text-purple-800" />
            </div>
            <div>
              <p className="font-heading text-sm font-black text-black">
                TURNAMEN SIAP DIUNDI
              </p>
              <p className="font-body text-xs text-black/80 font-medium">
                Turnamen <strong className="text-black font-black">{t.name}</strong> telah memiliki{' '}
                {t.teamCount} tim terdaftar dan bagan belum diundi secara resmi.
              </p>
            </div>
          </div>
          <Link
            href={`/admin/draw?tournamentId=${t.id}`}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-black text-white font-heading text-xs font-black uppercase tracking-wider border-2 border-black shadow-[2px_2px_0px_0px_#000] hover:bg-neutral-800 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 transition-all self-start sm:self-auto shrink-0"
          >
            <span>Kocok Bagan</span>
            <ArrowRight size={13} strokeWidth={3} />
          </Link>
        </div>
      ))}
    </div>
  )
}
