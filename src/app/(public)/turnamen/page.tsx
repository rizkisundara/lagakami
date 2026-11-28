import type { Metadata } from 'next'
import type { Prisma } from '@prisma/client'
import Link from 'next/link'
import { ArrowUpRight, CalendarDays, MapPin, Search, Trophy, Users, Volleyball } from 'lucide-react'

import { prisma } from '@/lib/prisma'
import { formatDate, formatRupiah } from '@/lib/utils'
import { DirectoryHeader } from './directory-header'
import { getPublicSiteUrl } from '@/lib/public-site-url'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Turnamen Bola Voli',
  description: 'Temukan turnamen bola voli, cek jadwal dan biaya, lalu daftarkan timmu.',
  alternates: getPublicSiteUrl() ? { canonical: new URL('/turnamen', getPublicSiteUrl()!) } : undefined,
}

const categories = { PUTRA: 'Putra', PUTRI: 'Putri', CAMPURAN: 'Campuran' }
const sports = {
  VOLLEYBALL: 'Voli',
  BADMINTON: 'Bulu tangkis',
  FUTSAL: 'Futsal',
  BASKETBALL: 'Bola basket',
  TABLE_TENNIS: 'Tenis meja',
  CUSTOM: 'Olahraga',
}

const statusFilters = [
  { value: '', label: 'Semua' },
  { value: 'buka', label: 'Pendaftaran dibuka' },
  { value: 'berlangsung', label: 'Berlangsung' },
  { value: 'selesai', label: 'Selesai' },
]

const statusLabels = {
  buka: 'Pendaftaran dibuka',
  berlangsung: 'Berlangsung',
  selesai: 'Selesai',
  tutup: 'Pendaftaran ditutup',
}

type DirectoryTournament = Prisma.TournamentGetPayload<{
  include: { _count: { select: { tournamentTeams: true } } }
}>

function getStatus(tournament: DirectoryTournament) {
  if (tournament.status === 'COMPLETED' || tournament.status === 'ARCHIVED') return 'selesai'
  if (tournament.isRegistrationOpen) return 'buka'
  return tournament.status === 'ACTIVE' ? 'berlangsung' : 'tutup'
}

function TournamentCard({ tournament }: { tournament: DirectoryTournament }) {
  const { category, description, endDate, location, logoUrl, name, slug, sportType, startDate, venueName } = tournament
  const status = getStatus(tournament)
  const SportIcon = sportType === 'VOLLEYBALL' ? Volleyball : Trophy
  const venue = venueName || location
  const fee = Number(tournament.registrationFee)
  const start = startDate && formatDate(startDate)
  const end = endDate && formatDate(endDate)

  return (
    <article className="rally-card rally-directory-card">
      <div className="rally-directory-poster" data-category={category} aria-hidden="true">
        <span><SportIcon size={15} />{sports[sportType]} / {categories[category]}</span>
        <SportIcon className="rally-directory-art" strokeWidth={0.35} />
        {logoUrl && (
          // Tournament logos may use arbitrary organizer-provided URLs.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoUrl} alt="" width={50} height={50} loading="lazy" />
        )}
        <strong>{name}</strong>
      </div>
      <div className="rally-directory-card-body">
        <div className="rally-directory-meta">
          <span className="rally-directory-status" data-status={status}>{statusLabels[status]}</span>
          <span>{categories[category]}</span>
        </div>
        <h2>{name}</h2>
        {description && <p className="rally-directory-description">{description}</p>}
        <ul className="rally-directory-details">
          {start && <li><CalendarDays size={16} aria-hidden="true" />{start}{end && start !== end ? ' – ' + end : ''}</li>}
          {venue && <li><MapPin size={16} aria-hidden="true" />{venue}</li>}
          <li><Users size={16} aria-hidden="true" />{tournament._count.tournamentTeams} tim terdaftar</li>
        </ul>
      </div>
      <div className="rally-directory-card-footer">
        <span>{fee > 0 ? formatRupiah(fee) + ' / tim' : 'Gratis'}</span>
        <Link href={'/turnamen/' + slug} aria-label={'Lihat turnamen ' + name}>
          {status === 'buka' ? 'Lihat & daftar' : 'Lihat turnamen'} <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}

export default async function TournamentListPage({ searchParams }: PageProps<'/turnamen'>) {
  const params = await searchParams
  const query = typeof params.q === 'string' ? params.q.trim() : ''
  const category = typeof params.kategori === 'string' && Object.hasOwn(categories, params.kategori) ? params.kategori : ''
  const status = statusFilters.find(filter => filter.value === params.status)?.value ?? ''
  const hasFilters = Boolean(query || category || status)
  const sort = params.urutkan === 'nama' || params.urutkan === 'tanggal' ? params.urutkan : 'terbaru'
  const requestedPage = Number(params.halaman)
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1
  const pageSize = 12
  const where: Prisma.TournamentWhereInput = { deletedAt: null, isPublished: true }
  if (category) where.category = category as keyof typeof categories
  if (status === 'selesai') where.status = { in: ['COMPLETED', 'ARCHIVED'] }
  if (status === 'berlangsung') { where.status = 'ACTIVE'; where.isRegistrationOpen = false }
  if (status === 'buka') { where.status = { notIn: ['COMPLETED', 'ARCHIVED'] }; where.isRegistrationOpen = true }
  if (query) {
    const needle = query.toLocaleLowerCase('id-ID')
    const searchConditions: Prisma.TournamentWhereInput[] = [
      { name: { contains: query, mode: 'insensitive' } },
      { location: { contains: query, mode: 'insensitive' } },
      { venueName: { contains: query, mode: 'insensitive' } },
    ]
    const matchingCategories = Object.entries(categories).filter(([, label]) => label.toLocaleLowerCase('id-ID').includes(needle)).map(([value]) => value)
    const matchingSports = Object.entries(sports).filter(([, label]) => label.toLocaleLowerCase('id-ID').includes(needle)).map(([value]) => value)
    if (matchingCategories.length) searchConditions.push({ category: { in: matchingCategories as Array<keyof typeof categories> } })
    if (matchingSports.length) searchConditions.push({ sportType: { in: matchingSports as Array<keyof typeof sports> } })
    where.OR = searchConditions
  }
  const orderBy: Prisma.TournamentOrderByWithRelationInput[] = sort === 'nama'
    ? [{ name: 'asc' }, { id: 'asc' }]
    : sort === 'tanggal'
      ? [{ startDate: { sort: 'asc', nulls: 'last' } }, { createdAt: 'desc' }, { id: 'asc' }]
      : [{ createdAt: 'desc' }, { id: 'desc' }]
  const total = await prisma.tournament.count({ where })
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const currentPage = Math.min(page, pageCount)
  const tournaments = await prisma.tournament.findMany({
    where, orderBy, skip: (currentPage - 1) * pageSize, take: pageSize,
    include: { _count: { select: { tournamentTeams: true } } },
  })
  const pageHref = (nextPage: number) => {
    const next = new URLSearchParams()
    if (query) next.set('q', query)
    if (category) next.set('kategori', category)
    if (status) next.set('status', status)
    if (sort !== 'terbaru') next.set('urutkan', sort)
    if (nextPage > 1) next.set('halaman', String(nextPage))
    return '/turnamen' + (next.size ? '?' + next.toString() : '')
  }

  return (
    <div className="rally-directory">
      <DirectoryHeader />
      <div className="rally-wrap rally-directory-content">
        <form className="rally-directory-search" action="/turnamen">
          {status && <input type="hidden" name="status" value={status} />}
          <label>
            <Search size={18} aria-hidden="true" />
            <span className="sr-only">Cari turnamen</span>
            <input key={query} name="q" type="search" placeholder="Cari nama, kota, atau kategori" defaultValue={query} />
          </label>
          <select key={category} name="kategori" aria-label="Kategori turnamen" defaultValue={category}>
            <option value="">Semua kategori</option>
            {Object.entries(categories).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <select name="urutkan" aria-label="Urutkan turnamen" defaultValue={sort}>
            <option value="terbaru">Terbaru</option>
            <option value="tanggal">Tanggal terdekat</option>
            <option value="nama">Nama A–Z</option>
          </select>
          <button className="rally-button rally-primary" type="submit">Cari</button>
        </form>
        <div className="rally-directory-controls">
          <nav aria-label="Status turnamen">
            {statusFilters.map(filter => {
              const next = new URLSearchParams()
              if (query) next.set('q', query)
              if (category) next.set('kategori', category)
              if (filter.value) next.set('status', filter.value)
              if (sort !== 'terbaru') next.set('urutkan', sort)
              return (
                <Link key={filter.value} href={next.size ? '/turnamen?' + next : '/turnamen'} aria-current={status === filter.value ? 'true' : undefined}>
                  {filter.label}
                </Link>
              )
            })}
          </nav>
          <p>{total ? `Menampilkan ${(currentPage - 1) * pageSize + 1}–${Math.min(currentPage * pageSize, total)} dari ${total} turnamen` : '0 turnamen'}</p>
        </div>
        {tournaments.length > 0 ? (
          <div className="rally-directory-grid">
            {tournaments.map(tournament => <TournamentCard key={tournament.id} tournament={tournament} />)}
          </div>
        ) : (
          <div className="rally-card rally-directory-empty">
            <Trophy size={26} aria-hidden="true" />
            <h2>{total ? 'Tidak ada turnamen pada halaman ini' : hasFilters ? 'Tidak ada turnamen yang cocok' : 'Belum ada turnamen publik'}</h2>
            {total === 0 && hasFilters && <Link href="/turnamen">Lihat semua turnamen <ArrowUpRight size={15} aria-hidden="true" /></Link>}
          </div>
        )}
        {pageCount > 1 && <nav className="rally-directory-pagination" aria-label="Halaman daftar turnamen">
          {currentPage > 1 ? <Link rel="prev" href={pageHref(currentPage - 1)}>Sebelumnya</Link> : <span aria-disabled="true">Sebelumnya</span>}
          <span aria-current="page">Halaman {currentPage} dari {pageCount}</span>
          {currentPage < pageCount ? <Link rel="next" href={pageHref(currentPage + 1)}>Berikutnya</Link> : <span aria-disabled="true">Berikutnya</span>}
        </nav>}
      </div>
    </div>
  )
}
