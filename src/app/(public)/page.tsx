import Image from 'next/image'
import Link from 'next/link'
import { Suspense } from 'react'
import { ArrowDownUp, ArrowRight, ArrowUpRight, CalendarDays, GitFork, Users } from 'lucide-react'
import { prisma } from '@/lib/prisma'
import { formatDate } from '@/lib/utils'
import { RallyMotion } from '@/components/layout/RallyMotion'
import type { Metadata } from 'next'
import { PublicDataFreshness } from '@/components/tournaments/PublicDataFreshness'
import { getPublicSiteUrl } from '@/lib/public-site-url'

export const metadata: Metadata = {
  title: 'Turnamen Bola Voli LAGAKAMI',
  description: 'Temukan turnamen voli, daftar tim, dan pantau skor, jadwal, hasil, serta bagan pertandingan.',
  alternates: getPublicSiteUrl() ? { canonical: getPublicSiteUrl()! } : undefined,
}

export const dynamic = 'force-dynamic'

const shortcuts = [
  { label: 'Cari turnamen', icon: Users, href: '/turnamen' },
  { label: 'Live score', icon: ArrowDownUp, href: '#pertandingan' },
  { label: 'Jadwal & hasil', icon: CalendarDays, href: '#pertandingan' },
  { label: 'Tentang LAGAKAMI', icon: GitFork, href: '#tentang' },
]

const categoryLabels: Record<string, string> = { PUTRA: 'Putra', PUTRI: 'Putri', CAMPURAN: 'Campuran' }

async function loadHome() {
  return Promise.all([
    prisma.tournament.findMany({
      where: { deletedAt: null, isPublished: true, sportType: 'VOLLEYBALL' },
      orderBy: { createdAt: 'desc' },
      take: 3,
    }),
    prisma.bracketMatch.findMany({
      where: {
        status: 'IN_PROGRESS',
        isBye: false,
        bracket: { status: 'PUBLISHED', tournament: { deletedAt: null, isPublished: true, sportType: 'VOLLEYBALL' } },
      },
      orderBy: { updatedAt: 'desc' },
      take: 4,
      include: {
        bracket: { include: { tournament: { select: { name: true, slug: true } } } },
        homeTeam: { include: { team: true } },
        awayTeam: { include: { team: true } },
        scores: { orderBy: { setNumber: 'desc' }, take: 1 },
      },
    }),
  ]).then(([tournaments, matches]) => ({ tournaments, matches, updatedAt: new Date().toISOString() })).catch(error => {
    console.error('Gagal memuat data beranda LAGAKAMI', error)
    return null
  })
}

type HomeData = ReturnType<typeof loadHome>
type LiveMatch = NonNullable<Awaited<HomeData>>['matches'][number]

function MatchCard({ match }: { match: LiveMatch }) {
  const { tournament } = match.bracket
  const score = match.scores[0]

  return (
    <Link className="rally-match rally-card" href={`/turnamen/${tournament.slug}`}>
      <div><strong>● LIVE</strong><span>{tournament.name}</span></div>
      <div className="rally-score">
        <span>{match.homeTeam?.team.name ?? 'Tim belum ditentukan'}</span>
        <b>{score ? `${score.homeScore} : ${score.awayScore}` : '–'}</b>
        <span>{match.awayTeam?.team.name ?? 'Tim belum ditentukan'}</span>
      </div>
      <div><span>{score && `Set ${score.setNumber} · `}Set dimenangkan {match.homeSetsWon}–{match.awaySetsWon}</span><span>Lihat pertandingan →</span></div>
    </Link>
  )
}

function CardSkeleton({ label }: { label: string }) {
  return (
    <div className="rally-card rally-skeleton" role="status">
      <span className="sr-only">{label}</span>
      <div className="rally-skeleton-bars" aria-hidden="true"><span /><span /></div>
    </div>
  )
}

async function HomeMatches({ data, featured = false }: { data: HomeData; featured?: boolean }) {
  const result = await data
  const matches = result?.matches ?? []
  const message = result ? 'Belum ada pertandingan berlangsung' : 'Pertandingan belum dapat dimuat'

  if (featured) {
    return matches[0] ? <MatchCard match={matches[0]} /> : (
      <Link href="#pertandingan" className="rally-match rally-card">{message} <span>Lihat jadwal →</span></Link>
    )
  }

  return matches.length ? (
    <div className="rally-grid">{matches.map(match => <MatchCard key={match.id} match={match} />)}</div>
  ) : (
    <p className="rally-card rally-empty">{message}. <Link href="/turnamen">Pilih turnamen untuk melihat jadwal dan hasil.</Link></p>
  )
}

async function HomeTournaments({ data }: { data: HomeData }) {
  const result = await data
  const tournaments = result?.tournaments ?? []

  return tournaments.length ? (
    <div className="rally-grid">
      {tournaments.map(tournament => (
        <Link className="rally-card rally-event" key={tournament.id} href={`/turnamen/${tournament.slug}`}>
          <span>{categoryLabels[tournament.category] ?? 'Voli'}</span>
          <h3>{tournament.name}</h3>
          {tournament.startDate && <span>{formatDate(tournament.startDate)}</span>}
          {tournament.location && <span>{tournament.location}</span>}
          <strong>Lihat turnamen →</strong>
        </Link>
      ))}
    </div>
  ) : (
    <p className="rally-card rally-empty">{result ? 'Belum ada turnamen voli yang dipublikasikan.' : 'Daftar turnamen belum dapat dimuat.'}</p>
  )
}

async function HomeLiveFreshness({ data }: { data: HomeData }) {
  const result = await data
  return <PublicDataFreshness updatedAt={result?.updatedAt} enabled failed={!result} timestampLabel="Halaman dimuat" />
}

export default function PublicHome() {
  const data = loadHome()

  return (
    <div className="rally-home">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        '@context': 'https://schema.org', '@type': 'WebSite', name: 'LAGAKAMI',
        description: 'Platform turnamen bola voli. Satu Arena. Semua Laga.', url: process.env.NEXT_PUBLIC_SITE_URL,
      }).replace(/</g, '\\u003c') }} />
      <RallyMotion />
      <section className="rally-hero" aria-labelledby="rally-title">
        <Image className="rally-photo" src="/lagakami/ivory-rally-hero-jersey.webp" width={1672} height={941} preload sizes="(max-width: 760px) 535px, 1226px" alt="" />
        <div className="rally-wrap rally-hero-inner">
          <div className="rally-hero-copy">
            <p className="rally-eyebrow">Platform turnamen bola voli</p>
            <h1 id="rally-title">
              <span><span className="rally-desktop">Satu arena</span><span className="rally-mobile">Satu Arena</span></span>
              <span><span className="rally-desktop">Semua laga</span><span className="rally-mobile">Semua Laga</span></span>
            </h1>
            <p className="rally-lead">Kelola turnamen voli. Daftarkan tim, pantau laga hingga final.</p>
            <div className="rally-actions">
              <Link className="rally-button rally-primary" href="/turnamen">Temukan turnamen <ArrowRight size={16} /></Link>
              <Link className="rally-button rally-secondary" href="/login">Portal panitia <ArrowUpRight size={16} /></Link>
            </div>
            <p className="rally-note">Untuk panitia, tim, dan pencinta bola voli.</p>
            <div className="rally-hero-match">
              <Suspense fallback={<CardSkeleton label="Memuat sorotan pertandingan" />}>
                <HomeMatches data={data} featured />
              </Suspense>
            </div>
          </div>
        </div>
      </section>
      <section className="rally-quick" aria-label="Akses cepat">
        <div className="rally-wrap">
          <strong>Akses cepat</strong>
          {shortcuts.map(({ label, href, icon: Icon }) => <Link key={label} className="rally-card" href={href}><Icon size={19} aria-hidden />{label}<ArrowRight size={13} aria-hidden /></Link>)}
        </div>
      </section>
      <section id="pertandingan" className="rally-wrap rally-section">
        <p className="rally-eyebrow">Pusat pertandingan</p>
        <div className="rally-section-title"><h2>Voli hari ini.</h2><Link href="/turnamen">Semua pertandingan <ArrowRight size={17} /></Link></div>
        <Suspense fallback={<CardSkeleton label="Memeriksa koneksi pertandingan" />}><HomeLiveFreshness data={data} /></Suspense>
        <Suspense fallback={<CardSkeleton label="Memuat pertandingan" />}>
          <HomeMatches data={data} />
        </Suspense>
      </section>
      <section id="turnamen" className="rally-wrap rally-section">
        <p className="rally-eyebrow">Turnamen</p>
        <div className="rally-section-title"><h2>Temukan lagamu.</h2><Link href="/turnamen">Semua turnamen <ArrowRight size={17} /></Link></div>
        <p>Cari turnamen voli yang sesuai dengan timmu. Lihat jadwal, kuota, dan batas pendaftaran dalam satu tempat.</p>
        <Suspense fallback={<CardSkeleton label="Memuat turnamen" />}>
          <HomeTournaments data={data} />
        </Suspense>
      </section>
      <section id="tentang" className="rally-wrap rally-section">
        <h2>Fokus pada laga. Kami bantu kelola turnamennya.</h2>
        <div className="rally-grid">
          {['Dari pengundian hingga final.', 'Jangan lewatkan setiap poin.', 'Daftarkan tim lebih mudah.'].map((title, index) => <Link href={index === 1 ? '#pertandingan' : '/turnamen'} className="rally-card rally-event" key={title}><h3>{title}</h3><ArrowRight size={18} /></Link>)}
        </div>
      </section>
      <section className="rally-cta"><div className="rally-wrap"><h2>Siap menggelar laga berikutnya?</h2><Link className="rally-button rally-primary" href="/login">Masuk sebagai panitia <ArrowRight size={16} /></Link></div></section>
    </div>
  )
}
