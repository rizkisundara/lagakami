// src/app/(public)/turnamen/[slug]/daftar/page.tsx
import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import {
  Calendar,
  MapPin,
  Building,
  Phone,
  ArrowLeft,
  Users,
} from 'lucide-react'

import { prisma } from '@/lib/prisma'
import { formatDate, formatRupiah, buildWhatsAppUrl } from '@/lib/utils'
import { PublicRegistrationForm } from '@/features/tournaments/PublicRegistrationForm'

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const tournament = await prisma.tournament.findUnique({
    where: { slug, deletedAt: null },
    select: { name: true, organizerName: true },
  })

  if (!tournament) {
    return { title: 'Turnamen Tidak Ditemukan' }
  }

  return {
    title: `Pendaftaran Tim — ${tournament.name}`,
    description: `Formulir pendaftaran tim online untuk turnamen ${tournament.name}. Daftarkan tim Anda sekarang!`,
  }
}

export default async function PublicTournamentRegistrationPage({ params }: PageProps) {
  const { slug } = await params

  const tournament = await prisma.tournament.findUnique({
    where: { slug, deletedAt: null },
    include: {
      createdBy: {
        select: { fullName: true, email: true },
      },
      _count: {
        select: { tournamentTeams: true },
      },
    },
  })

  if (!tournament) {
    notFound()
  }

  const isClosed = tournament.isRegistrationOpen === false || tournament.status === 'COMPLETED' || tournament.status === 'ARCHIVED'

  return (
    <div className="py-8 sm:py-12">
      <div className="mx-auto max-w-4xl px-4 space-y-6">
        {/* Navigation Breadcrumb */}
        <div>
          <Link
            href={`/turnamen/${tournament.slug}`}
            className="inline-flex items-center gap-1.5 font-heading text-xs font-bold uppercase tracking-wider text-black hover:underline"
          >
            <ArrowLeft size={15} /> Kembali ke Info Turnamen
          </Link>
        </div>

        {/* Tournament Info Banner */}
        <div className="rounded-base border-3 border-black bg-white p-6 sm:p-7 shadow-[4px_4px_0px_0px_#000] space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-base border-2 border-black bg-[#E8D5FF] px-2.5 py-0.5 font-heading text-xs font-black uppercase tracking-wider text-black shadow-[1px_1px_0px_0px_#000]">
              {tournament.sportType} • KATEGORI {tournament.category}
            </span>
            <span className="rounded-base border-2 border-black bg-[#FEF08A] px-2.5 py-0.5 font-heading text-xs font-black uppercase text-black shadow-[1px_1px_0px_0px_#000]">
              🏆 {tournament._count.tournamentTeams} Tim Terdaftar
            </span>
            {!isClosed ? (
              <span className="rounded-base border-2 border-black bg-[#D4F5C4] px-2.5 py-0.5 font-heading text-xs font-black uppercase text-black shadow-[1px_1px_0px_0px_#000]">
                Pendaftaran Dibuka
              </span>
            ) : (
              <span className="rounded-base border-2 border-black bg-[#FFD6E0] px-2.5 py-0.5 font-heading text-xs font-black uppercase text-black shadow-[1px_1px_0px_0px_#000]">
                Pendaftaran Ditutup
              </span>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            {tournament.logoUrl && (
              <div className="relative h-16 w-16 sm:h-20 sm:w-20 shrink-0 rounded-base border-3 border-black bg-white overflow-hidden shadow-[3px_3px_0px_0px_#000]">
                <img
                  src={tournament.logoUrl}
                  alt={tournament.name}
                  className="h-full w-full object-contain p-1"
                />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h1 className="font-heading text-3xl sm:text-4xl font-black text-black leading-tight tracking-tight">
                {tournament.name}
              </h1>
              {tournament.organizerName && (
                <p className="mt-1 font-body text-xs font-bold text-gray-700">
                  Diselenggarakan oleh: <span className="text-black font-extrabold">{tournament.organizerName}</span>
                </p>
              )}
              {tournament.description && (
                <p className="mt-2 font-body text-sm text-gray-700 leading-relaxed max-w-2xl font-medium">
                  {tournament.description}
                </p>
              )}
            </div>
          </div>

          {/* Key Facts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 border-t-2 border-black pt-4 font-body text-xs text-black">
            {tournament.startDate && (
              <div className="flex items-start gap-2 bg-gray-50 rounded-base border-2 border-black p-2.5 shadow-[2px_2px_0px_0px_#000]">
                <Calendar size={16} className="text-black shrink-0 mt-0.5" />
                <div>
                  <span className="block text-[10px] text-gray-500 font-bold uppercase">Tanggal:</span>
                  <span className="font-bold">
                    {formatDate(tournament.startDate)}
                    {tournament.endDate ? ` - ${formatDate(tournament.endDate)}` : ''}
                  </span>
                </div>
              </div>
            )}

            {tournament.venueName && (
              <div className="flex items-start gap-2 bg-gray-50 rounded-base border-2 border-black p-2.5 shadow-[2px_2px_0px_0px_#000]">
                <MapPin size={16} className="text-black shrink-0 mt-0.5" />
                <div>
                  <span className="block text-[10px] text-gray-500 font-bold uppercase">Lokasi:</span>
                  <span className="font-bold">{tournament.venueName}</span>
                </div>
              </div>
            )}

            <div className="flex items-start gap-2 bg-[#D4F5C4]/50 rounded-base border-2 border-black p-2.5 shadow-[2px_2px_0px_0px_#000]">
              <Building size={16} className="text-black shrink-0 mt-0.5" />
              <div>
                <span className="block text-[10px] text-gray-500 font-bold uppercase">Biaya Registrasi:</span>
                <span className="font-bold">
                  {Number(tournament.registrationFee) > 0
                    ? `${formatRupiah(Number(tournament.registrationFee))} / tim`
                    : 'GRATIS'}
                </span>
              </div>
            </div>

            {tournament.organizerContact ? (
              <div className="flex items-start gap-2 bg-[#FEF08A]/50 rounded-base border-2 border-black p-2.5 shadow-[2px_2px_0px_0px_#000]">
                <Phone size={16} className="text-black shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <span className="block text-[10px] text-gray-500 font-bold uppercase">Kontak Panitia:</span>
                  <a
                    href={buildWhatsAppUrl(
                      tournament.organizerContact,
                      `Halo panitia ${tournament.name}, saya ingin bertanya mengenai formulir pendaftaran tim ini.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-black hover:underline inline-flex items-center gap-1"
                  >
                    <span className="truncate">{tournament.organizerContact}</span>
                    <span className="text-[9px] font-extrabold bg-[#D4F5C4] px-1 py-0.2 rounded border border-black text-black">
                      WA
                    </span>
                  </a>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* Closed Banner or Form */}
        {isClosed ? (
          <div className="rounded-base border-3 border-black bg-[#FFD6E0] p-8 text-center space-y-3 shadow-[4px_4px_0px_0px_#000]">
            <h3 className="font-heading text-xl font-black text-black">
              PENDAFTARAN TURNAMEN TELAH DITUTUP
            </h3>
            <p className="font-body text-sm text-gray-700 font-medium max-w-lg mx-auto">
              Pendaftaran untuk turnamen ini sedang ditutup oleh panitia penyelenggara. Terima kasih atas antusiasme rekan-rekan peserta!
            </p>
            {tournament.organizerContact && (
              <div className="pt-2">
                <a
                  href={buildWhatsAppUrl(
                    tournament.organizerContact,
                    `Halo panitia ${tournament.name}, saya ingin bertanya perihal pendaftaran turnamen yang saat ini ditutup.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-base border-2 border-black bg-[#25D366] px-5 py-2.5 font-heading text-xs font-black uppercase text-white shadow-[2px_2px_0px_0px_#000] hover:bg-[#20bd5a] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#000] transition-all"
                >
                  <Phone size={14} /> Hubungi Panitia (WhatsApp)
                </a>
              </div>
            )}
          </div>
        ) : (
          <PublicRegistrationForm
            tournamentSlug={tournament.slug}
            tournamentName={tournament.name}
            organizerContact={tournament.organizerContact}
            registrationFee={Number(tournament.registrationFee)}
          />
        )}
      </div>
    </div>
  )
}
