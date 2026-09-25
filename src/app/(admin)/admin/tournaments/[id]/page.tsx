// src/app/(admin)/admin/tournaments/[id]/page.tsx
import { notFound } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  Users,
  CreditCard,
  Shuffle,
  ExternalLink,
  Edit,
  MapPin,
  Calendar,
  Building,
  Phone,
} from 'lucide-react'

import { getTournamentById } from '@/services/tournament.service'
import { TOURNAMENT_STATUS_LABEL, TOURNAMENT_STATUS_COLOR } from '@/constants/tournament'
import { formatDate, formatRupiah } from '@/lib/utils'
import { PublicRegistrationShareBox } from '@/components/tournaments/PublicRegistrationShareBox'
import { DeleteTournamentButton } from '@/features/tournaments/DeleteTournamentButton'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function TournamentDetailPage({ params }: PageProps) {
  const { id } = await params
  const tournament = await getTournamentById(id)

  if (!tournament) {
    notFound()
  }

  const statusBg = TOURNAMENT_STATUS_COLOR[tournament.status] || '#F5F5F5'
  const statusLabel = TOURNAMENT_STATUS_LABEL[tournament.status] || tournament.status

  return (
    <div className="space-y-6">
      {/* Top back & actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/admin/tournaments"
          className="inline-flex items-center gap-2 font-body text-xs font-bold uppercase tracking-wider text-black hover:underline"
        >
          <ArrowLeft size={16} /> Semua Turnamen
        </Link>
        <div className="flex items-center gap-2">
          {tournament.isPublished && (
            <Link
              href={`/turnamen/${tournament.slug}`}
              target="_blank"
              className="inline-flex min-h-[44px] items-center gap-1.5 border-2 border-black bg-white px-4 py-2 font-body text-xs font-bold uppercase tracking-wider text-black shadow-[2px_2px_0px_0px_#000] hover:bg-gray-100"
            >
              <ExternalLink size={14} /> Halaman Publik
            </Link>
          )}
          <Link
            href={`/admin/tournaments/${id}/edit`}
            className="inline-flex min-h-[44px] items-center gap-1.5 border-2 border-black bg-[#FFF3B0] px-4 py-2 font-body text-xs font-bold uppercase tracking-wider text-black shadow-[2px_2px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
          >
            <Edit size={14} /> Edit Data
          </Link>
          <DeleteTournamentButton
            tournamentId={id}
            tournamentName={tournament.name}
            variant="button"
            redirectTo="/admin/tournaments"
          />
        </div>
      </div>

      {/* Hero card turnamen */}
      <div className="border-2 border-black bg-white p-5 sm:p-6 nb-shadow">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span
            className="border-2 border-black px-3 py-1 font-body text-xs font-black uppercase tracking-wider"
            style={{ backgroundColor: statusBg }}
          >
            {statusLabel}
          </span>
          <span className="border border-black bg-[#E8D5FF] px-2.5 py-1 font-body text-xs font-bold uppercase">
            {tournament.sportType} • Kategori {tournament.category}
          </span>
          {tournament.isPublished ? (
            <span className="border border-black bg-[#D4F5C4] px-2.5 py-1 font-body text-xs font-bold uppercase">
              Dipublikasikan
            </span>
          ) : (
            <span className="border border-black bg-[#FFD6E0] px-2.5 py-1 font-body text-xs font-bold uppercase">
              Belum Publik
            </span>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          {tournament.logoUrl && (
            <div className="relative h-16 w-16 sm:h-20 sm:w-20 shrink-0 border-2 border-black bg-white overflow-hidden shadow-[3px_3px_0px_0px_#000]">
              <img
                src={tournament.logoUrl}
                alt={tournament.name}
                className="h-full w-full object-contain p-1"
              />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h1 className="font-heading text-2xl sm:text-4xl font-black text-black">
              {tournament.name}
            </h1>
            {tournament.organizerName && (
              <p className="mt-1 font-body text-xs sm:text-sm font-bold text-gray-700">
                Diselenggarakan oleh: <span className="text-black font-extrabold">{tournament.organizerName}</span>
              </p>
            )}
            {tournament.description && (
              <p className="font-body mt-2 text-sm text-black/80 max-w-3xl">
                {tournament.description}
              </p>
            )}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3 border-t-2 border-black pt-4 font-body text-xs sm:text-sm text-black/80">
          {tournament.venueName && (
            <p className="flex items-center gap-2">
              <MapPin size={16} className="text-black flex-shrink-0" />
              <span>{tournament.venueName}{tournament.location ? `, ${tournament.location}` : ''}</span>
            </p>
          )}
          {tournament.startDate && (
            <p className="flex items-center gap-2">
              <Calendar size={16} className="text-black flex-shrink-0" />
              <span>
                {formatDate(tournament.startDate)}
                {tournament.endDate ? ` - ${formatDate(tournament.endDate)}` : ''}
              </span>
            </p>
          )}
          <p className="flex items-center gap-2 font-bold">
            <Building size={16} className="text-black flex-shrink-0" />
            <span>Biaya: {formatRupiah(Number(tournament.registrationFee))} / tim</span>
          </p>
          {tournament.organizerContact && (
            <p className="flex items-center gap-2">
              <Phone size={16} className="text-black flex-shrink-0" />
              <span>Kontak: {tournament.organizerContact}</span>
            </p>
          )}
        </div>
      </div>

      {/* Shareable Public Registration Box */}
      <PublicRegistrationShareBox
        tournamentSlug={tournament.slug}
        tournamentName={tournament.name}
        isRegistrationOpen={tournament.isRegistrationOpen}
        tournamentId={tournament.id}
        sportType={tournament.sportType}
        category={tournament.category}
        logoUrl={tournament.logoUrl}
      />

      {/* Navigasi Modul Turnamen (Cards) */}
      <h2 className="font-heading text-xl font-black text-black pt-2">
        MODUL MANAJEMEN TURNAMEN
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Modul 1: Tim & Peserta */}
        <Link
          href={`/admin/tournaments/${id}/teams`}
          className="flex flex-col justify-between border-2 border-black bg-[#FFF3B0] p-5 nb-shadow transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
        >
          <div>
            <div className="mb-3 inline-block border-2 border-black bg-white p-2.5">
              <Users size={24} className="text-black" />
            </div>
            <h3 className="font-heading text-lg font-black text-black">
              TIM & PESERTA
            </h3>
            <p className="font-body mt-1 text-xs text-black/70">
              Kelola tim terdaftar, nomor WhatsApp PIC, dan penetapan nomor unggulan (seed).
            </p>
          </div>
          <div className="mt-5 border-t border-black pt-3 flex items-center justify-between">
            <span className="font-body text-xs font-black uppercase">
              {tournament._count.tournamentTeams} Tim Terdaftar
            </span>
            <span className="font-body text-xs font-black underline">Buka →</span>
          </div>
        </Link>

        {/* Modul 2: Pembayaran */}
        <Link
          href={`/admin/payments?tournamentId=${id}`}
          className="flex flex-col justify-between border-2 border-black bg-[#FFD6CC] p-5 nb-shadow transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
        >
          <div>
            <div className="mb-3 inline-block border-2 border-black bg-white p-2.5">
              <CreditCard size={24} className="text-black" />
            </div>
            <h3 className="font-heading text-lg font-black text-black">
              PEMBAYARAN
            </h3>
            <p className="font-body mt-1 text-xs text-black/70">
              Pantau status pelunasan biaya registrasi dan verifikasi bukti transfer tim.
            </p>
          </div>
          <div className="mt-5 border-t border-black pt-3 flex items-center justify-between">
            <span className="font-body text-xs font-black uppercase">
              Administrasi Bayar
            </span>
            <span className="font-body text-xs font-black underline">Buka →</span>
          </div>
        </Link>

        {/* Modul 3: Bagan & Undian */}
        <Link
          href={`/admin/draw?tournamentId=${id}`}
          className="flex flex-col justify-between border-2 border-black bg-[#E8D5FF] p-5 nb-shadow transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
        >
          <div>
            <div className="mb-3 inline-block border-2 border-black bg-white p-2.5">
              <Shuffle size={24} className="text-black" />
            </div>
            <h3 className="font-heading text-lg font-black text-black">
              BAGAN & UNDIAN
            </h3>
            <p className="font-body mt-1 text-xs text-black/70">
              Kocok bagan sistem gugur otomatis dengan aturan pemisahan klub induk yang sama.
            </p>
          </div>
          <div className="mt-5 border-t border-black pt-3 flex items-center justify-between">
            <span className="font-body text-xs font-black uppercase">
              {tournament._count.brackets > 0 ? 'Bagan Ada' : 'Belum Diundi'}
            </span>
            <span className="font-body text-xs font-black underline">Buka →</span>
          </div>
        </Link>

        {/* Modul 4: Jadwal & Skor */}
        <Link
          href={`/admin/matches?tournamentId=${id}`}
          className="flex flex-col justify-between border-2 border-black bg-[#C8E6FF] p-5 nb-shadow transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
        >
          <div>
            <div className="mb-3 inline-block border-2 border-black bg-white p-2.5">
              <Calendar size={24} className="text-black" />
            </div>
            <h3 className="font-heading text-lg font-black text-black">
              JADWAL & SKOR
            </h3>
            <p className="font-body mt-1 text-xs text-black/70">
              Atur jam, tanggal, lapangan, dan input skor set pertandingan secara real-time.
            </p>
          </div>
          <div className="mt-5 border-t border-black pt-3 flex items-center justify-between">
            <span className="font-body text-xs font-black uppercase">
              Manajemen Skor
            </span>
            <span className="font-body text-xs font-black underline">Buka →</span>
          </div>
        </Link>
      </div>

      {/* Detail Aturan Pertandingan */}
      <div className="border-2 border-black bg-white p-5 sm:p-6 nb-shadow">
        <h3 className="font-heading text-lg font-black text-black mb-4">
          KONFIGURASI PERTANDINGAN ({tournament.sportType})
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-body text-xs sm:text-sm">
          <div className="border-2 border-black p-3 bg-[#F5F5F5]">
            <p className="text-gray-500 font-bold uppercase text-[11px]">Format Set</p>
            <p className="font-heading text-lg mt-1">Best of {tournament.bestOf}</p>
          </div>
          <div className="border-2 border-black p-3 bg-[#F5F5F5]">
            <p className="text-gray-500 font-bold uppercase text-[11px]">Target Poin Set</p>
            <p className="font-heading text-lg mt-1">{tournament.pointsPerSet} Poin</p>
          </div>
          <div className="border-2 border-black p-3 bg-[#F5F5F5]">
            <p className="text-gray-500 font-bold uppercase text-[11px]">Set Penentu</p>
            <p className="font-heading text-lg mt-1">{tournament.pointsFinalSet} Poin</p>
          </div>
          <div className="border-2 border-black p-3 bg-[#F5F5F5]">
            <p className="text-gray-500 font-bold uppercase text-[11px]">Aturan Deuce</p>
            <p className="font-heading text-lg mt-1">{tournament.deuceEnabled ? 'Aktif (+2)' : 'Mati'}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
