// src/app/(public)/turnamen/[slug]/page.tsx
import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import {
  Calendar,
  MapPin,
  Building,
  ArrowLeft,
  Users,
  ArrowRight,
  Trophy,
  Phone,
  Clock,
  CheckCircle2,
} from 'lucide-react'

import { cache } from 'react'
import { prisma } from '@/lib/prisma'
import { formatDate, formatRupiah, buildWhatsAppUrl } from '@/lib/utils'
import { getBracketByTournamentId, type BracketWithDetails } from '@/services/bracket.service'
import { BracketView, BracketRoundDisplay } from '@/components/bracket/BracketView'
import { PublicTournamentTabs } from '@/components/tournaments/PublicTournamentTabs'
import { unstable_cache } from 'next/cache'
import { CACHE_TAGS } from '@/constants/cache-tags'

interface PageProps {
  params: Promise<{ slug: string }>
}

const getPublicTournament = cache(async (slug: string) => {
  return unstable_cache(
    async (s: string) => {
      return prisma.tournament.findUnique({
        where: { slug: s, deletedAt: null },
        include: {
          createdBy: {
            select: { fullName: true, email: true },
          },
          tournamentTeams: {
            include: {
              team: true,
            },
            orderBy: { registeredAt: 'asc' },
          },
        },
      })
    },
    ['getPublicTournament', slug],
    {
      tags: [CACHE_TAGS.TOURNAMENTS, CACHE_TAGS.TOURNAMENT_PUBLIC_SLUG(slug)],
      revalidate: 60,
    }
  )(slug)
})

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const tournament = await getPublicTournament(slug)

  if (!tournament) {
    return { title: 'Turnamen Tidak Ditemukan' }
  }

  const title = `${tournament.name} — Bagan & Jadwal Pertandingan Resmi`
  const description =
    tournament.description ||
    `Pantau bagan sistem gugur resmi, jadwal pertandingan, skor langsung per set, dan daftar tim peserta turnamen ${tournament.name}.`
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://turnament.id'
  const pageUrl = `${siteUrl}/turnamen/${tournament.slug}`

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: pageUrl,
      siteName: 'Turnament ID',
      locale: 'id_ID',
      type: 'website',
      images: tournament.logoUrl
        ? [
            {
              url: tournament.logoUrl,
              width: 800,
              height: 800,
              alt: tournament.name,
            },
          ]
        : [],
    },
    twitter: {
      card: tournament.logoUrl ? 'summary_large_image' : 'summary',
      title,
      description,
      images: tournament.logoUrl ? [tournament.logoUrl] : [],
    },
  }
}

export default async function PublicTournamentOverviewPage({ params }: PageProps) {
  const { slug } = await params
  const tournament = await getPublicTournament(slug)

  if (!tournament) {
    notFound()
  }

  const isClosed = tournament.isRegistrationOpen === false || tournament.status === 'COMPLETED' || tournament.status === 'ARCHIVED'
  const bracket = await getBracketByTournamentId(tournament.id)

  const bracketRounds: BracketRoundDisplay[] = bracket
    ? buildPublicRounds(bracket.matches)
    : []

  return (
    <div className="py-8 sm:py-12">
      <div className="mx-auto max-w-4xl px-4 space-y-6">
        <div>
          <Link
            href="/turnamen"
            className="inline-flex items-center gap-1.5 font-heading text-xs font-bold uppercase tracking-wider text-black hover:underline"
          >
            <ArrowLeft size={15} /> Semua Turnamen
          </Link>
        </div>

        {/* Hero Card */}
        <div className="rounded-base border-3 border-black bg-white p-6 sm:p-8 shadow-[4px_4px_0px_0px_#000] space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-base border-2 border-black bg-[#E8D5FF] px-3 py-1 font-heading text-xs font-black uppercase tracking-wider text-black shadow-[1px_1px_0px_0px_#000]">
              {tournament.sportType} • KATEGORI {tournament.category}
            </span>
            <span className="rounded-base border-2 border-black bg-[#FEF08A] px-3 py-1 font-heading text-xs font-black uppercase text-black shadow-[1px_1px_0px_0px_#000]">
              👥 {tournament.tournamentTeams.length} Tim Terdaftar
            </span>
            {!isClosed ? (
              <span className="rounded-base border-2 border-black bg-[#D4F5C4] px-3 py-1 font-heading text-xs font-black uppercase text-black shadow-[1px_1px_0px_0px_#000]">
                Pendaftaran Terbuka
              </span>
            ) : (
              <span className="rounded-base border-2 border-black bg-[#FFD6E0] px-3 py-1 font-heading text-xs font-black uppercase text-black shadow-[1px_1px_0px_0px_#000]">
                Pendaftaran Ditutup
              </span>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            {tournament.logoUrl && (
              <div className="relative h-20 w-20 sm:h-24 sm:w-24 shrink-0 rounded-base border-3 border-black bg-white overflow-hidden shadow-[3px_3px_0px_0px_#000]">
                <img
                  src={tournament.logoUrl}
                  alt={tournament.name}
                  className="h-full w-full object-contain p-1"
                />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h1 className="font-heading text-3xl sm:text-5xl font-black text-black leading-tight tracking-tight">
                {tournament.name}
              </h1>
              {tournament.organizerName && (
                <p className="mt-1.5 font-body text-xs sm:text-sm font-bold text-gray-700">
                  Diselenggarakan oleh: <span className="text-black font-extrabold">{tournament.organizerName}</span>
                </p>
              )}
              {tournament.description && (
                <p className="mt-3 font-body text-base text-gray-700 leading-relaxed max-w-2xl font-medium">
                  {tournament.description}
                </p>
              )}
            </div>
          </div>

          {/* Quick Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 border-t-2 border-black pt-4 font-body text-xs text-black">
            {tournament.startDate && (
              <div className="flex items-center gap-2.5 bg-gray-50 rounded-base border-2 border-black p-3 shadow-[2px_2px_0px_0px_#000]">
                <Calendar size={18} className="text-black shrink-0" />
                <div>
                  <span className="block text-[10px] text-gray-500 font-bold uppercase">Jadwal Turnamen:</span>
                  <span className="font-bold">
                    {formatDate(tournament.startDate)}
                    {tournament.endDate ? ` - ${formatDate(tournament.endDate)}` : ''}
                  </span>
                </div>
              </div>
            )}

            {tournament.venueName && (
              <div className="flex items-center gap-2.5 bg-gray-50 rounded-base border-2 border-black p-3 shadow-[2px_2px_0px_0px_#000]">
                <MapPin size={18} className="text-black shrink-0" />
                <div>
                  <span className="block text-[10px] text-gray-500 font-bold uppercase">Lokasi Pertandingan:</span>
                  <span className="font-bold">{tournament.venueName}{tournament.location ? `, ${tournament.location}` : ''}</span>
                </div>
              </div>
            )}

            <div className="flex items-center gap-2.5 bg-[#D4F5C4]/50 rounded-base border-2 border-black p-3 shadow-[2px_2px_0px_0px_#000]">
              <Building size={18} className="text-black shrink-0" />
              <div>
                <span className="block text-[10px] text-gray-500 font-bold uppercase">Biaya Pendaftaran:</span>
                <span className="font-bold">
                  {Number(tournament.registrationFee) > 0
                    ? `${formatRupiah(Number(tournament.registrationFee))} / tim`
                    : 'GRATIS'}
                </span>
              </div>
            </div>

            {tournament.organizerContact && (
              <div className="flex items-center gap-2.5 bg-[#FEF08A]/50 rounded-base border-2 border-black p-3 shadow-[2px_2px_0px_0px_#000]">
                <Phone size={18} className="text-black shrink-0" />
                <div className="min-w-0 flex-1">
                  <span className="block text-[10px] text-gray-500 font-bold uppercase">
                    Kontak:
                  </span>
                  <a
                    href={buildWhatsAppUrl(
                      tournament.organizerContact,
                      `Halo panitia ${tournament.name}, saya ingin bertanya mengenai turnamen ini.`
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
            )}
          </div>

          {/* Action CTA */}
          {!isClosed && (
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                href={`/turnamen/${tournament.slug}/daftar`}
                className="inline-flex min-h-[50px] w-full sm:w-auto items-center justify-center gap-2 rounded-base border-2 border-black bg-[#FEF08A] px-8 py-3 font-heading text-sm font-black uppercase tracking-wider text-black shadow-[3px_3px_0px_0px_#000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[1px_1px_0px_0px_#000] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all"
              >
                Daftarkan Tim Anda Sekarang <ArrowRight size={18} />
              </Link>
              {tournament.organizerContact && (
                <a
                  href={buildWhatsAppUrl(
                    tournament.organizerContact,
                    `Halo panitia ${tournament.name}, saya ingin bertanya seputar turnamen ini.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[50px] w-full sm:w-auto items-center justify-center gap-2 rounded-base border-2 border-black bg-white px-5 py-3 font-heading text-xs font-black uppercase tracking-wider text-black shadow-[3px_3px_0px_0px_#000] hover:bg-gray-50 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[1px_1px_0px_0px_#000] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all"
                >
                  <Phone size={15} /> Hubungi Panitia (WhatsApp)
                </a>
              )}
            </div>
          )}
        </div>

        {/* Tab Navigasi, Bagan, Jadwal & Skor, serta QR Code Resmi */}
        <PublicTournamentTabs
          tournamentName={tournament.name}
          tournamentSlug={tournament.slug}
          sportType={tournament.sportType}
          category={tournament.category}
          logoUrl={tournament.logoUrl}
          hasBracket={Boolean(bracket && bracket.matches.length > 0)}
          matchesCount={bracket ? bracket.matches.filter((m) => !m.isBye).length : 0}
          teamsCount={tournament.tournamentTeams.length}
          bracketSection={
            bracket && bracket.matches.length > 0 ? (
              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-2">
                  <Trophy size={20} className="text-black" />
                  <h2 className="font-heading text-xl font-black text-black tracking-tight">
                    BAGAN PERTANDINGAN RESMI
                  </h2>
                </div>
                <BracketView
                  tournamentName={tournament.name}
                  tournamentLogoUrl={tournament.logoUrl}
                  sportType={tournament.sportType}
                  category={tournament.category}
                  rounds={bracketRounds}
                  totalTeams={bracket.totalTeams}
                  totalByes={bracket.totalByes}
                  isLocked={true}
                />
              </div>
            ) : null
          }
          matchesSection={
            bracket && bracket.matches.length > 0 ? (
              <div className="rounded-base border-3 border-black bg-white p-6 shadow-[4px_4px_0px_0px_#000] space-y-4">
                <div className="flex items-center justify-between border-b-2 border-black pb-3">
                  <div className="flex items-center gap-2">
                    <Calendar size={20} className="text-black" />
                    <h2 className="font-heading text-xl font-black text-black">
                      JADWAL & HASIL PERTANDINGAN
                    </h2>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {bracket.matches
                    .filter((m) => !m.isBye)
                    .map((m) => {
                      const homeName = m.homeTeam?.team?.name || null
                      const awayName = m.awayTeam?.team?.name || null
                      const formattedDate = m.scheduledDate
                        ? new Date(m.scheduledDate).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })
                        : null

                      return (
                        <div
                          key={m.id}
                          className="rounded-base border-2 border-black bg-gray-50/70 p-3 shadow-[2px_2px_0px_0px_#000] space-y-2.5"
                        >
                          {/* Match Header Tag */}
                          <div className="flex items-center justify-between border-b border-black/20 pb-1.5 text-xs font-bold text-gray-600">
                            <div className="flex items-center gap-1.5">
                              <span className="font-heading text-xs font-black uppercase text-black">
                                Match #{m.matchNumber}
                              </span>
                              <span>• Babak {m.round}</span>
                            </div>

                            {m.status === 'COMPLETED' ? (
                              <span className="rounded-sm border border-black bg-[#D4F5C4] px-1.5 py-0.2 font-heading text-[9px] font-black uppercase text-black">
                                Selesai
                              </span>
                            ) : m.status === 'IN_PROGRESS' ? (
                              <span className="rounded-sm border border-black bg-[#FFD6CC] px-1.5 py-0.2 font-heading text-[9px] font-black uppercase text-black animate-pulse flex items-center gap-1">
                                <span className="size-1.5 rounded-full bg-red-600" /> Live
                              </span>
                            ) : (
                              <span className="rounded-sm border border-black bg-[#C8E6FF] px-1.5 py-0.2 font-heading text-[9px] font-black uppercase text-black">
                                Terjadwal
                              </span>
                            )}
                          </div>

                          {/* Info Jadwal */}
                          <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-bold text-gray-600">
                            <span className="flex items-center gap-1">
                              <MapPin size={11} className="text-black" />
                              {m.courtNumber ? `Lap. ${m.courtNumber}` : 'Venue Belum Ditentukan'}
                            </span>
                            {(formattedDate || m.scheduledTime) && (
                              <span className="flex items-center gap-1">
                                <Clock size={11} className="text-black" />
                                {formattedDate} {m.scheduledTime ? `(${m.scheduledTime} WIB)` : ''}
                              </span>
                            )}
                          </div>

                          {/* Teams & Scores */}
                          <div className="space-y-1">
                            <div
                              className={`flex items-center justify-between rounded-sm border border-black p-1.5 ${
                                m.winnerTeamId && m.winnerTeamId === m.homeTeamId
                                  ? 'bg-[#D4F5C4] font-black'
                                  : 'bg-white font-semibold'
                              }`}
                            >
                              <div className="flex items-center gap-1.5 min-w-0 pr-2">
                                {m.winnerTeamId && m.winnerTeamId === m.homeTeamId && (
                                  <CheckCircle2 size={13} className="text-green-700 shrink-0" />
                                )}
                                <span className="font-heading text-xs font-black truncate">
                                  {homeName || '—'}
                                </span>
                              </div>
                              <span className="rounded-xs border border-black bg-black px-1.5 py-0.2 font-heading text-[11px] font-black text-white shrink-0">
                                {m.homeSetsWon}
                              </span>
                            </div>

                            <div
                              className={`flex items-center justify-between rounded-sm border border-black p-1.5 ${
                                m.winnerTeamId && m.winnerTeamId === m.awayTeamId
                                  ? 'bg-[#D4F5C4] font-black'
                                  : 'bg-white font-semibold'
                              }`}
                            >
                              <div className="flex items-center gap-1.5 min-w-0 pr-2">
                                {m.winnerTeamId && m.winnerTeamId === m.awayTeamId && (
                                  <CheckCircle2 size={13} className="text-green-700 shrink-0" />
                                )}
                                <span className="font-heading text-xs font-black truncate">
                                  {awayName || '—'}
                                </span>
                              </div>
                              <span className="rounded-xs border border-black bg-black px-1.5 py-0.2 font-heading text-[11px] font-black text-white shrink-0">
                                {m.awaySetsWon}
                              </span>
                            </div>
                          </div>

                          {/* Rincian Set */}
                          {m.scores && m.scores.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono font-bold text-gray-600 pt-0.5">
                              {m.scores.map((sc) => (
                                <span
                                  key={sc.setNumber}
                                  className="rounded-xs border border-black/30 bg-white px-1 py-0.2"
                                >
                                  S{sc.setNumber}: {sc.homeScore}-{sc.awayScore}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      )
                    })}
                </div>
              </div>
            ) : null
          }
          teamsSection={
            <div className="rounded-base border-3 border-black bg-white p-6 shadow-[4px_4px_0px_0px_#000] space-y-4">
              <div className="flex items-center justify-between border-b-2 border-black pb-3">
                <div className="flex items-center gap-2">
                  <Users size={20} className="text-black" />
                  <h2 className="font-heading text-xl font-black text-black">
                    DAFTAR TIM PESERTA ({tournament.tournamentTeams.length})
                  </h2>
                </div>
              </div>

              {tournament.tournamentTeams.length === 0 ? (
                <div className="rounded-base border-2 border-dashed border-black p-8 text-center text-sm text-gray-500 font-body">
                  Belum ada tim yang mendaftar. Jadilah tim pertama yang mendaftar di turnamen ini!
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {tournament.tournamentTeams.map((item, idx) => (
                    <div
                      key={item.id}
                      className="rounded-base border-2 border-black bg-gray-50/70 p-3 shadow-[2px_2px_0px_0px_#000] flex items-center gap-3"
                    >
                      <span className="font-body text-xs font-bold text-gray-400">#{idx + 1}</span>
                      {item.team.logoUrl ? (
                        <img
                          src={item.team.logoUrl}
                          alt={item.team.name}
                          className="size-9 rounded-base border border-black object-cover shrink-0"
                        />
                      ) : (
                        <div className="size-9 rounded-base border border-black bg-[#FEF08A] flex items-center justify-center font-heading text-xs font-black shrink-0">
                          {item.team.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <h3 className="font-heading text-sm font-black text-black truncate">
                          {item.team.name}
                        </h3>
                        <p className="font-body text-[11px] text-gray-500 truncate">
                          {item.team.region || 'Wilayah tidak dicantumkan'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          }
        />
      </div>
    </div>
  )
}

function buildPublicRounds(
  matches: BracketWithDetails['matches']
): BracketRoundDisplay[] {
  const roundMap = new Map<number, BracketWithDetails['matches']>()

  for (const m of matches) {
    if (!roundMap.has(m.round)) {
      roundMap.set(m.round, [])
    }
    roundMap.get(m.round)!.push(m)
  }

  const sortedRounds = Array.from(roundMap.keys()).sort((a, b) => a - b)
  const totalRounds = sortedRounds.length

  return sortedRounds.map((rNum) => {
    const roundMatches = roundMap.get(rNum)!
    const distanceToFinal = totalRounds - rNum
    let roundName = `Babak ${rNum}`
    if (distanceToFinal === 0) roundName = 'Final'
    else if (distanceToFinal === 1) roundName = 'Semifinal'
    else if (distanceToFinal === 2) roundName = 'Perempat Final'
    else if (distanceToFinal === 3) roundName = 'Babak 16 Besar'

    return {
      roundNumber: rNum,
      roundName,
      matches: roundMatches.map((m) => ({
        id: m.id,
        matchNumber: m.matchNumber,
        round: m.round,
        roundName,
        position: m.position,
        homeTeamName: m.homeTeam?.team?.name || null,
        awayTeamName: m.awayTeam?.team?.name || null,
        homeTeamRegion: m.homeTeam?.team?.region || null,
        awayTeamRegion: m.awayTeam?.team?.region || null,
        homeSetsWon: m.homeSetsWon,
        awaySetsWon: m.awaySetsWon,
        isBye: m.isBye,
        winnerName: m.winnerTeam?.team?.name || null,
        isWinnerHome: Boolean(m.winnerTeamId && m.winnerTeamId === m.homeTeamId),
        isWinnerAway: Boolean(m.winnerTeamId && m.winnerTeamId === m.awayTeamId),
        status: m.status,
        courtNumber: m.courtNumber,
        scheduledDate: m.scheduledDate,
        scheduledTime: m.scheduledTime,
      })),
    }
  })
}
