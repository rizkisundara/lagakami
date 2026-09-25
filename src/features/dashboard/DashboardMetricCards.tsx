// src/features/dashboard/DashboardMetricCards.tsx
import Link from 'next/link'
import { Trophy, Users, CreditCard, Calendar, ArrowRight } from 'lucide-react'
import { formatRupiah } from '@/lib/utils'

interface DashboardMetricCardsProps {
  stats: {
    tournaments: {
      total: number
      active: number
      draft: number
      completed: number
    }
    clubs: {
      total: number
    }
    teams: {
      total: number
      registeredCount: number
    }
    finances: {
      totalPaidAmount: number
      pendingCount: number
      paidCount: number
      unpaidCount: number
    }
    matches: {
      total: number
      live: number
      completed: number
      scheduled: number
    }
  }
}

export function DashboardMetricCards({ stats }: DashboardMetricCardsProps) {
  const cards = [
    {
      label: 'TOTAL TURNAMEN',
      value: stats.tournaments.total,
      breakdown: `${stats.tournaments.active} Aktif · ${stats.tournaments.completed} Selesai · ${stats.tournaments.draft} Draft`,
      color: '#FEF08A',
      icon: Trophy,
      href: '/admin/tournaments',
      actionText: 'Kelola Turnamen',
    },
    {
      label: 'MASTER DATA TIM',
      value: stats.teams.total,
      breakdown: `${stats.clubs.total} Klub Induk · ${stats.teams.registeredCount} Partisipasi`,
      color: '#B8F5E6',
      icon: Users,
      href: '/admin/clubs',
      actionText: 'Lihat Tim & Klub',
    },
    {
      label: 'KAS PENDAFTARAN',
      value: formatRupiah(stats.finances.totalPaidAmount),
      breakdown:
        stats.finances.pendingCount > 0
          ? `⚠️ ${stats.finances.pendingCount} Menunggu Verifikasi`
          : `${stats.finances.paidCount} Tim Lunas Terverifikasi`,
      breakdownHighlight: stats.finances.pendingCount > 0,
      color: '#FFD6CC',
      icon: CreditCard,
      href: '/admin/payments',
      actionText: 'Verifikasi Pembayaran',
    },
    {
      label: 'TOTAL PERTANDINGAN',
      value: stats.matches.total,
      breakdown: `${stats.matches.live > 0 ? `🔴 ${stats.matches.live} Live · ` : ''}${stats.matches.completed} Selesai · ${stats.matches.scheduled} Jadwal`,
      breakdownHighlight: stats.matches.live > 0,
      color: '#E8D5FF',
      icon: Calendar,
      href: '/admin/matches',
      actionText: 'Jadwal & Skor Live',
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <Link
            key={card.label}
            href={card.href}
            className="group relative border-3 border-black p-5 sm:p-6 shadow-[4px_4px_0px_0px_#000] hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_#000] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[2px_2px_0px_0px_#000] transition-all flex flex-col justify-between"
            style={{ backgroundColor: card.color }}
          >
            {/* Top Row: Label & Icon */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-heading text-xs font-black uppercase tracking-wider text-black/70">
                  {card.label}
                </span>
                <div className="w-8 h-8 rounded-none border-2 border-black bg-white flex items-center justify-center shadow-[2px_2px_0px_0px_#000] group-hover:rotate-6 transition-transform">
                  <Icon size={16} strokeWidth={2.5} className="text-black" />
                </div>
              </div>

              {/* Big Stat Value */}
              <div className="mt-3">
                <span className="font-heading text-3xl sm:text-4xl font-black text-black tracking-tight">
                  {card.value}
                </span>
              </div>
            </div>

            {/* Bottom Row: Breakdown info & Arrow Link */}
            <div className="mt-4 pt-3 border-t-2 border-black/15 flex items-center justify-between gap-2">
              <span
                className={`font-body text-xs font-bold ${
                  card.breakdownHighlight ? 'text-red-700 bg-red-100 px-1.5 py-0.5 border border-red-400' : 'text-black/80'
                }`}
              >
                {card.breakdown}
              </span>
              <span className="text-xs font-black text-black inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform shrink-0">
                <ArrowRight size={14} strokeWidth={3} />
              </span>
            </div>
          </Link>
        )
      })}
    </div>
  )
}
