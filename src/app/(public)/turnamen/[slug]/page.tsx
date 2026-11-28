import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { unstable_cache } from 'next/cache'
import { cache } from 'react'
import { ArrowLeft, ArrowRight, CalendarDays, CircleCheck, GitFork, LockKeyhole, MapPin, Phone, Trophy, Users } from 'lucide-react'

import { CACHE_TAGS } from '@/constants/cache-tags'
import { toCalendarDate } from '@/lib/calendar-date'
import { prisma } from '@/lib/prisma'
import { buildWhatsAppUrl, formatDate, formatRupiah, normalizeWhatsApp } from '@/lib/utils'
import { getPublishedBracketByTournamentId } from '@/services/bracket.service'
import type { BracketRoundDisplay } from '@/components/bracket/BracketView'
import { PublicTournamentTabs } from '@/components/tournaments/PublicTournamentTabs'
import type { PublicMatch } from '@/components/tournaments/match-center-data'
import { getPublicSiteUrl } from '@/lib/public-site-url'
import './match-center.css'
import './rally-bracket.css'

type DetailProps = { params: Promise<{ slug: string }> }

const getPublicTournament = cache(async (slug: string) => unstable_cache(
  async () => prisma.tournament.findFirst({
    where: { slug, deletedAt: null, isPublished: true },
    include: {
      tournamentTeams: {
        select: { id: true, team: { select: { name: true, region: true, logoUrl: true } } },
        orderBy: { registeredAt: 'asc' },
      },
    },
  }),
  ['getPublicTournamentMatchCenter', slug],
  { tags: [CACHE_TAGS.TOURNAMENTS, CACHE_TAGS.TOURNAMENT_PUBLIC_SLUG(slug)], revalidate: 60 },
)())

export async function generateMetadata({ params }: DetailProps): Promise<Metadata> {
  const tournament = await getPublicTournament((await params).slug)
  if (!tournament) notFound()
  const title = tournament.name + ' — Bagan & Jadwal Pertandingan Resmi'
  const description = tournament.description || 'Pantau bagan, jadwal pertandingan, skor per set, dan daftar peserta ' + tournament.name + '.'
  const siteUrl = getPublicSiteUrl()
  const url = siteUrl ? new URL('/turnamen/' + encodeURIComponent(tournament.slug), siteUrl) : undefined
  const images = tournament.logoUrl ? [tournament.logoUrl]
    : siteUrl ? [new URL('/lagakami/ivory-rally-hero.webp', siteUrl).href] : []
  return {
    title,
    description,
    alternates: url ? { canonical: url } : undefined,
    openGraph: { title, description, url, siteName: 'LAGAKAMI', locale: 'id_ID', type: 'website', images },
    twitter: { card: images.length ? 'summary_large_image' : 'summary', title, description, images },
  }
}

const sports = { VOLLEYBALL: 'Voli', BADMINTON: 'Bulu tangkis', FUTSAL: 'Futsal', BASKETBALL: 'Bola basket', TABLE_TENNIS: 'Tenis meja', CUSTOM: 'Olahraga' }
const categories = { PUTRA: 'Putra', PUTRI: 'Putri', CAMPURAN: 'Campuran' }
const eventDate = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

type PublicBracket = NonNullable<Awaited<ReturnType<typeof getPublishedBracketByTournamentId>>>

function buildRounds(matches: PublicBracket['matches']): BracketRoundDisplay[] {
  const roundNumbers = [...new Set(matches.map(match => match.round))].sort((a, b) => a - b)
  const competitionRounds = roundNumbers.filter(round => matches.some(match => match.round === round && !match.isThirdPlaceMatch))
  const labels = ['Final', 'Semifinal', 'Perempat final', 'Babak 16 besar']
  return roundNumbers.map(roundNumber => {
    const index = competitionRounds.indexOf(roundNumber)
    const roundName = index < 0 ? 'Perebutan tempat ketiga'
      : labels[competitionRounds.length - index - 1] ?? 'Babak ' + roundNumber
    return {
      roundNumber,
      roundName,
      matches: matches.filter(match => match.round === roundNumber).map(match => ({
        id: match.id, matchNumber: match.matchNumber, round: match.round,
        roundName: match.isThirdPlaceMatch ? 'Perebutan tempat ketiga' : roundName,
        position: match.position, homeTeamName: match.homeTeam?.team.name ?? null, awayTeamName: match.awayTeam?.team.name ?? null,
        homeTeamRegion: match.homeTeam?.team.region, awayTeamRegion: match.awayTeam?.team.region,
        homeSetsWon: match.homeSetsWon, awaySetsWon: match.awaySetsWon, isBye: match.isBye,
        winnerName: match.winnerTeam?.team.name,
        isWinnerHome: Boolean(match.winnerTeamId && match.winnerTeamId === match.homeTeamId),
        isWinnerAway: Boolean(match.winnerTeamId && match.winnerTeamId === match.awayTeamId),
        status: match.status, courtNumber: match.courtNumber,
        scheduledDate: toCalendarDate(match.scheduledDate), scheduledTime: match.scheduledTime,
        nextMatchId: match.nextMatchId, loserNextMatchId: match.loserNextMatchId,
      })),
    }
  })
}

export default async function PublicTournamentOverviewPage({ params }: DetailProps) {
  const tournament = await getPublicTournament((await params).slug)
  if (!tournament) notFound()

  const bracket = await getPublishedBracketByTournamentId(tournament.id)
  const bracketUpdatedAt = bracket && new Date(Math.max(new Date(bracket.updatedAt).getTime(),
    ...bracket.matches.flatMap(match => [new Date(match.updatedAt).getTime(), ...match.scores.map(score => new Date(score.updatedAt).getTime())]),
  )).toISOString()
  const rounds = buildRounds(bracket?.matches ?? [])
  const roundLabels = new Map(rounds.flatMap(round => round.matches.map(match => [match.id, match.roundName])))
  const matches: PublicMatch[] = (bracket?.matches ?? []).filter(match => !match.isBye).map(match => ({
    id: match.id, number: match.matchNumber, round: roundLabels.get(match.id) ?? 'Babak ' + match.round,
    home: match.homeTeam?.team.name ?? null, away: match.awayTeam?.team.name ?? null,
    winner: !match.winnerTeamId ? null : match.winnerTeamId === match.homeTeamId ? 'home' : match.winnerTeamId === match.awayTeamId ? 'away' : null,
    homeSets: match.homeSetsWon, awaySets: match.awaySetsWon,
    scores: match.scores.map(({ setNumber, homeScore, awayScore, isCompleted }) => ({ setNumber, homeScore, awayScore, isCompleted })),
    status: match.status, date: toCalendarDate(match.scheduledDate), time: match.scheduledTime, court: match.courtNumber,
    updatedAt: new Date(match.updatedAt).toISOString(),
  }))
  const teams = tournament.tournamentTeams.map(({ id, team: { name, region, logoUrl } }) => ({ id, name, region, logoUrl }))
  const completed = matches.filter(match => match.status === 'COMPLETED').length
  const isClosed = !tournament.isRegistrationOpen || tournament.status === 'COMPLETED' || tournament.status === 'ARCHIVED'
  const slug = encodeURIComponent(tournament.slug)
  const publicSiteUrl = getPublicSiteUrl()
  const tournamentUrl = publicSiteUrl ? new URL('/turnamen/' + slug, publicSiteUrl).href : undefined
  const registrationHref = '/turnamen/' + slug + '/daftar'
  const fee = Number(tournament.registrationFee)
  const feeLabel = fee > 0 ? formatRupiah(fee) + ' / tim' : 'Gratis'
  const sport = sports[tournament.sportType]
  const firstDate = toCalendarDate(tournament.startDate)
  const lastDate = toCalendarDate(tournament.endDate)
  const dateLabel = firstDate && lastDate && firstDate < lastDate
    ? eventDate.formatRange(new Date(firstDate), new Date(lastDate))
    : firstDate || lastDate ? formatDate(firstDate || lastDate, { month: 'short', timeZone: 'UTC' }) : ''
  const location = [...new Set([tournament.venueName, tournament.location].filter(Boolean))].join(', ')
  const contact = tournament.organizerContact
  const whatsapp = contact && /^\+?[\d ()-]+$/.test(contact) && /^[1-9]\d{7,14}$/.test(normalizeWhatsApp(contact))
    ? buildWhatsAppUrl(contact, 'Halo panitia ' + tournament.name + ', saya ingin bertanya mengenai turnamen ini.')
    : null
  const eventStatus = { DRAFT: 'Belum dimulai', ACTIVE: 'Sedang berlangsung', COMPLETED: 'Selesai', ARCHIVED: 'Diarsipkan' }[tournament.status]
  const titleYear = tournament.name.match(/^(.+?)\s+(\d{4})\.?$/)

  const information = {
    description: tournament.description,
    facts: [
      { label: 'Penyelenggara', value: tournament.organizerName },
      { label: 'Jadwal turnamen', value: dateLabel },
      { label: 'Lokasi', value: location },
      { label: 'Kontak resmi', value: contact, href: whatsapp ?? undefined },
      { label: 'Biaya pendaftaran', value: feeLabel },
    ],
    rules: [
      { label: 'Kategori', value: categories[tournament.category] ?? 'Umum' },
      { label: 'Format pertandingan', value: `Maksimal ${tournament.bestOf} set · menang ${Math.ceil(tournament.bestOf / 2)} set` },
      { label: 'Poin per set', value: tournament.pointsPerSet },
      { label: 'Poin set penentu', value: tournament.pointsFinalSet },
      { label: 'Deuce', value: tournament.deuceEnabled ? 'Berlaku' : 'Tidak berlaku' },
      { label: 'Jumlah lapangan', value: tournament.courtCount },
    ],
  }
  const eventStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'SportsEvent',
    name: tournament.name,
    description: tournament.description || undefined,
    startDate: firstDate || undefined,
    endDate: lastDate || undefined,
    eventStatus: tournament.status === 'COMPLETED' || tournament.status === 'ARCHIVED'
      ? 'https://schema.org/EventCompleted' : 'https://schema.org/EventScheduled',
    sport: 'Volleyball',
    url: tournamentUrl,
    image: tournament.logoUrl || undefined,
    location: location ? { '@type': 'Place', name: location } : undefined,
    organizer: tournament.organizerName ? { '@type': 'Organization', name: tournament.organizerName } : undefined,
  }

  return (
    <div className="mc">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(eventStructuredData).replace(/</g, '\\u003c') }} />
      <header className="mc-hero">
        <Image src="/lagakami/ivory-rally-hero.webp" className="mc-hero-photo" fill preload sizes="(max-width: 760px) 100vw, 65vw" alt="" />
        <div className="mc-wrap mc-hero-copy">
          <Link className="mc-back" href="/turnamen"><ArrowLeft size={16} aria-hidden /> Semua turnamen</Link>
          <p className="rally-eyebrow">Kompetisi {sport} · {tournament.category}</p>
          <div className="mc-title">
            {tournament.logoUrl && (
              // Uploaded logos can use origins outside the image optimizer allowlist.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={tournament.logoUrl} alt="" width={58} height={58} />
            )}
            <h1>{titleYear ? <>{titleYear[1]} <span className="mc-title-year">{titleYear[2]}{tournament.name.endsWith('.') ? '.' : ''}</span></> : tournament.name}
              {!tournament.name.endsWith('.') && <span aria-hidden="true">.</span>}
            </h1>
          </div>
          {tournament.description ? <p className="mc-hero-description">{tournament.description}</p>
            : tournament.organizerName && <p>Diselenggarakan oleh {tournament.organizerName}</p>}
          <div className="mc-hero-meta">
            <span className="mc-event-status" data-active={tournament.status === 'ACTIVE'}>{eventStatus}</span>
            {dateLabel && <span><CalendarDays size={16} aria-hidden />{dateLabel}</span>}
            {location && <span><MapPin size={16} aria-hidden />{location}</span>}
          </div>
          <div className="mc-actions">
            {!isClosed && <Link className="rally-button rally-primary" href={registrationHref}>Daftarkan tim <ArrowRight size={16} aria-hidden /></Link>}
            <a className={'rally-button ' + (isClosed ? 'rally-primary' : 'rally-secondary')} href="#jadwal-hasil">Jadwal &amp; hasil <ArrowRight size={16} aria-hidden /></a>
            {rounds.length > 0 && <a className="rally-button rally-secondary" href="#bagan"><GitFork size={16} aria-hidden /> Lihat bagan</a>}
            {!isClosed && whatsapp && <a className="rally-button rally-secondary" href={whatsapp} target="_blank" rel="noopener noreferrer"><Phone size={16} aria-hidden /> Hubungi panitia</a>}
          </div>
        </div>
      </header>
      <div className="mc-stat-band">
        <dl className="mc-wrap mc-stats">
          <div><Users size={21} aria-hidden /><dt>Peserta turnamen</dt><dd>{teams.length} tim</dd></div>
          <div><Trophy size={21} aria-hidden /><dt>{rounds.length ? 'Format kompetisi' : 'Format laga'}</dt><dd>{rounds.length ? 'Sistem gugur' : `Maksimal ${tournament.bestOf} set`}</dd></div>
          <div><CircleCheck size={21} aria-hidden /><dt>Pertandingan selesai</dt><dd>{completed} dari {matches.length}</dd></div>
          <div><LockKeyhole size={21} aria-hidden /><dt>Pendaftaran</dt><dd>{isClosed ? 'Ditutup' : 'Dibuka'}</dd></div>
        </dl>
      </div>
      <PublicTournamentTabs
        key={slug}
        tournamentName={tournament.name} tournamentSlug={slug} sportType={sport} category={tournament.category}
        logoUrl={tournament.logoUrl} rounds={rounds} totalByes={bracket?.totalByes}
        totalTeams={bracket?.totalTeams} bracketLocked={bracket?.status === 'LOCKED' || bracket?.status === 'PUBLISHED'}
        bracketUpdatedAt={bracketUpdatedAt ?? undefined}
        matches={matches} teams={teams} information={information}
        registrationHref={isClosed ? null : registrationHref} feeLabel={feeLabel}
        refresh={tournament.status !== 'COMPLETED' && tournament.status !== 'ARCHIVED'}
      />
    </div>
  )
}
