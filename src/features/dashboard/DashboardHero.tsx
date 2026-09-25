// src/features/dashboard/DashboardHero.tsx
import Link from 'next/link'
import {
  Trophy,
  Users,
  CreditCard,
  Calendar,
  Shuffle,
  Globe,
  Plus,
  Shield,
  Award,
  Sparkles,
} from 'lucide-react'
import { formatDate } from '@/lib/utils'

interface DashboardHeroProps {
  user: {
    fullName: string
    email: string
    role: string
  }
}

export function DashboardHero({ user }: DashboardHeroProps) {
  const today = formatDate(new Date(), {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  const roleLabel =
    user.role === 'SUPER_ADMIN'
      ? 'Super Admin (Akses Penuh)'
      : user.role === 'ADMIN'
      ? 'Administrator Turnamen'
      : 'Operator Lapangan'

  const roleColor =
    user.role === 'SUPER_ADMIN'
      ? 'bg-[#E8D5FF] text-black border-black'
      : user.role === 'ADMIN'
      ? 'bg-[#FEF08A] text-black border-black'
      : 'bg-[#D4F5C4] text-black border-black'

  return (
    <div className="border-3 border-black bg-[#FFFBEB] p-6 lg:p-8 shadow-[4px_4px_0px_0px_#000] relative overflow-hidden">
      {/* Background Accent Element */}
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#FEF08A]/40 rounded-full blur-2xl pointer-events-none" />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        {/* User Greeting & Date */}
        <div>
          <div className="flex flex-wrap items-center gap-2.5 mb-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold uppercase tracking-wider border-2 ${roleColor} shadow-[2px_2px_0px_0px_#000]`}
            >
              {user.role === 'SUPER_ADMIN' ? (
                <Shield size={13} strokeWidth={2.5} />
              ) : (
                <Award size={13} strokeWidth={2.5} />
              )}
              {roleLabel}
            </span>
            <span className="text-xs font-semibold text-gray-500 bg-white px-2.5 py-1 border border-black/20">
              📅 {today}
            </span>
          </div>

          <h1 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-black text-black tracking-tight">
            Halo, {user.fullName || 'Admin'} 👋
          </h1>
          <p className="font-body text-sm sm:text-base text-gray-700 mt-1 max-w-2xl font-medium">
            Pusat kendali dan ringkasan operasional seluruh turnamen, peserta tim, jadwal pertandingan, dan keuangan Anda.
          </p>
        </div>

        {/* Primary CTA */}
        <div className="flex-shrink-0 flex items-center gap-3">
          <Link
            href="/admin/tournaments/new"
            className="inline-flex items-center gap-2 px-5 py-3 bg-[#FEF08A] text-black font-heading font-black text-sm uppercase tracking-wider border-2 border-black shadow-[3px_3px_0px_0px_#000] hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
          >
            <Plus size={18} strokeWidth={3} />
            <span>Buat Turnamen Baru</span>
          </Link>
        </div>
      </div>

      {/* Quick Action Navigation Buttons */}
      <div className="mt-6 pt-5 border-t-2 border-black/10 flex flex-wrap items-center gap-2 sm:gap-3">
        <span className="text-xs font-bold uppercase tracking-wider text-black/60 mr-1 flex items-center gap-1">
          <Sparkles size={13} />
          Pintasan Cepat:
        </span>

        <Link
          href="/admin/tournaments"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-black font-body text-xs font-bold border-2 border-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#FEF08A] hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 transition-all"
        >
          <Trophy size={14} />
          <span>Kelola Turnamen</span>
        </Link>

        <Link
          href="/admin/clubs"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-black font-body text-xs font-bold border-2 border-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#B8F5E6] hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 transition-all"
        >
          <Users size={14} />
          <span>Master Tim</span>
        </Link>

        <Link
          href="/admin/payments"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-black font-body text-xs font-bold border-2 border-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#FFD6CC] hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 transition-all"
        >
          <CreditCard size={14} />
          <span>Pembayaran</span>
        </Link>

        <Link
          href="/admin/matches"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-black font-body text-xs font-bold border-2 border-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#E8D5FF] hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 transition-all"
        >
          <Calendar size={14} />
          <span>Pertandingan & Skor</span>
        </Link>

        <Link
          href="/admin/draw"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-black font-body text-xs font-bold border-2 border-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#C8E6FF] hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 transition-all"
        >
          <Shuffle size={14} />
          <span>Kocok Bagan</span>
        </Link>

        <Link
          href="/turnamen"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F3F4F6] text-black font-body text-xs font-bold border-2 border-black shadow-[2px_2px_0px_0px_#000] hover:bg-black hover:text-white hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 transition-all ml-auto"
        >
          <Globe size={14} />
          <span>Portal Publik ↗</span>
        </Link>
      </div>
    </div>
  )
}
