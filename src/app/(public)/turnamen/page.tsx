// src/app/(public)/turnamen/page.tsx
import type { Metadata } from 'next'
import Link from 'next/link'
import { Trophy, Calendar, MapPin, ArrowRight } from 'lucide-react'

import { prisma } from '@/lib/prisma'
import { formatDate } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Daftar Turnamen Olahraga',
  description: 'Jelajahi dan daftarkan tim Anda ke turnamen olahraga yang sedang berlangsung.',
}

export default async function TournamentListPage() {
  const tournaments = await prisma.tournament.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: { tournamentTeams: true },
      },
    },
  })

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      {/* Header */}
      <div className="rounded-base border-3 border-black bg-white p-6 sm:p-8 shadow-[4px_4px_0px_0px_#000] space-y-2">
        <span className="inline-block rounded-base border-2 border-black bg-[#E8D5FF] px-2.5 py-0.5 font-heading text-[11px] font-black uppercase text-black shadow-[1px_1px_0px_0px_#000]">
          Eksplorasi Turnamen
        </span>
        <h1 className="font-heading text-3xl sm:text-5xl font-black uppercase text-black tracking-tight">
          TURNAMEN OLAHRAGA
        </h1>
        <p className="font-body text-xs sm:text-sm text-gray-700 max-w-2xl font-medium">
          Temukan turnamen aktif, pantau bagan pertandingan, dan daftarkan tim Anda secara online.
        </p>
      </div>

      {tournaments.length === 0 ? (
        <div className="rounded-base border-3 border-dashed border-black bg-white p-12 text-center space-y-3 shadow-[4px_4px_0px_0px_#000]">
          <div className="mx-auto flex size-14 items-center justify-center rounded-base border-2 border-black bg-[#FEF08A] shadow-[2px_2px_0px_0px_#000]">
            <Trophy size={28} className="text-black" />
          </div>
          <h3 className="font-heading text-lg font-black uppercase text-black">
            Belum Ada Turnamen Aktif
          </h3>
          <p className="font-body text-xs text-gray-600 max-w-md mx-auto font-medium">
            Penyelenggara belum mempublikasikan turnamen baru. Silakan periksa kembali beberapa saat lagi.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {tournaments.map((t) => {
            const isClosed = t.status === 'COMPLETED' || t.status === 'ARCHIVED'

            return (
              <div
                key={t.id}
                className="rounded-base border-3 border-black bg-white p-6 shadow-[4px_4px_0px_0px_#000] flex flex-col justify-between transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000]"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-base border-2 border-black bg-[#E8D5FF] px-2 py-0.5 font-heading text-[10px] font-black uppercase text-black shadow-[1px_1px_0px_0px_#000]">
                      {t.sportType} • {t.category}
                    </span>
                    {!isClosed ? (
                      <span className="rounded-base border-2 border-black bg-[#D4F5C4] px-2 py-0.5 font-heading text-[10px] font-black uppercase text-black shadow-[1px_1px_0px_0px_#000]">
                        Buka Pendaftaran
                      </span>
                    ) : (
                      <span className="rounded-base border-2 border-black bg-gray-100 px-2 py-0.5 font-heading text-[10px] font-black uppercase text-gray-600">
                        Selesai
                      </span>
                    )}
                  </div>

                  <div className="flex items-start gap-3">
                    {t.logoUrl && (
                      <div className="relative h-12 w-12 shrink-0 rounded-base border-2 border-black bg-white overflow-hidden shadow-[2px_2px_0px_0px_#000]">
                        <img
                          src={t.logoUrl}
                          alt={t.name}
                          className="h-full w-full object-contain p-0.5"
                        />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-heading text-xl font-black text-black leading-snug">
                        {t.name}
                      </h3>
                    </div>
                  </div>

                  {t.description && (
                    <p className="font-body text-xs text-gray-700 line-clamp-2 leading-relaxed font-medium">
                      {t.description}
                    </p>
                  )}

                  <div className="pt-2 space-y-1.5 font-body text-xs text-gray-700 border-t-2 border-black/10">
                    {t.venueName && (
                      <p className="flex items-center gap-1.5 truncate font-medium">
                        <MapPin size={14} className="shrink-0 text-black" />
                        <span className="truncate">{t.venueName}</span>
                      </p>
                    )}
                    {t.startDate && (
                      <p className="flex items-center gap-1.5 font-medium">
                        <Calendar size={14} className="shrink-0 text-black" />
                        <span>{formatDate(t.startDate)}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t-2 border-black pt-4">
                  <span className="font-body text-xs font-bold text-black">
                    👥 {t._count.tournamentTeams} Tim Terdaftar
                  </span>

                  <Link
                    href={`/turnamen/${t.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-base border-2 border-black bg-[#FEF08A] hover:bg-[#FDE047] px-3.5 py-1.5 font-heading text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all"
                  >
                    Buka Turnamen <ArrowRight size={13} />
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
