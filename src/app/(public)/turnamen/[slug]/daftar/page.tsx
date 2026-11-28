import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import { ArrowLeft, CalendarDays, LockKeyhole, MapPin, MessageSquare, Users, Wallet } from 'lucide-react'

import { prisma } from '@/lib/prisma'
import { formatDate, formatRupiah, buildWhatsAppUrl, normalizeWhatsApp } from '@/lib/utils'
import { PublicRegistrationForm } from '@/features/tournaments/PublicRegistrationForm'
import '../match-center.css'

interface PageProps { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const tournament = await prisma.tournament.findFirst({
    where: { slug, deletedAt: null, isPublished: true },
    select: { name: true },
  })
  if (!tournament) notFound()
  return {
    title: 'Pendaftaran tim — ' + tournament.name,
    description: 'Formulir pendaftaran tim untuk turnamen ' + tournament.name + '.',
  }
}

export default async function PublicTournamentRegistrationPage({ params }: PageProps) {
  const { slug } = await params
  const tournament = await prisma.tournament.findFirst({
    where: { slug, deletedAt: null, isPublished: true },
    include: { _count: { select: { tournamentTeams: true } } },
  })
  if (!tournament) notFound()

  const isClosed = !tournament.isRegistrationOpen || tournament.status === 'COMPLETED' || tournament.status === 'ARCHIVED'
  const detail = '/turnamen/' + encodeURIComponent(tournament.slug)
  const fee = Number(tournament.registrationFee)
  const contact = tournament.organizerContact
  const whatsapp = contact && /^\+?[\d ()-]+$/.test(contact) && /^[1-9]\d{7,14}$/.test(normalizeWhatsApp(contact))
    ? buildWhatsAppUrl(contact, 'Halo panitia ' + tournament.name + ', saya ingin bertanya mengenai pendaftaran tim.')
    : null
  const venue = [...new Set([tournament.venueName, tournament.location].filter(Boolean))].join(', ')
  const dates = [...new Set([tournament.startDate, tournament.endDate]
    .flatMap(date => date ? [formatDate(date, { timeZone: 'UTC' })] : []))].join(' – ')

  return (
    <div className="mc mc-registration">
      <header className="mc-reg-hero">
        <div className="mc-wrap">
          <Link className="mc-back" href={detail}><ArrowLeft size={16} aria-hidden /> Kembali ke turnamen</Link>
          <p className="rally-eyebrow">Pendaftaran peserta · {tournament.category}</p>
          <div className="mc-reg-title">
            {tournament.logoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={tournament.logoUrl} alt="" width={54} height={54} />
            )}
            <h1>{tournament.name}</h1>
          </div>
          {tournament.organizerName && <p>Diselenggarakan oleh {tournament.organizerName}</p>}
        </div>
      </header>
      <div className="mc-wrap mc-reg-layout">
        {isClosed ? (
          <section className="mc-card mc-reg-confirmation">
            <div className="mc-reg-success-icon" data-closed><LockKeyhole size={26} aria-hidden /></div>
            <h2>Pendaftaran sudah ditutup</h2>
            <p className="mc-muted">Pantau jadwal, hasil, dan bagan dari halaman turnamen.</p>
            <div className="mc-reg-actions">
              <Link className="rally-button rally-primary" href={detail + '#jadwal-hasil'}>Lihat jadwal &amp; hasil</Link>
              {whatsapp && <a className="rally-button mc-reg-secondary" href={whatsapp} target="_blank" rel="noopener noreferrer">
                <MessageSquare size={16} aria-hidden /> Tanya panitia
              </a>}
            </div>
          </section>
        ) : (
          <PublicRegistrationForm tournamentSlug={tournament.slug} tournamentName={tournament.name}
            organizerContact={whatsapp ? contact : null} registrationFee={fee} />
        )}
        <aside className="mc-card mc-reg-info" aria-label="Informasi pendaftaran">
          <h2>Informasi pendaftaran</h2>
          <span className="mc-reg-badge" data-open={!isClosed}>{isClosed ? 'Ditutup' : 'Dibuka'}</span>
          <dl>
            <div><Users size={18} aria-hidden /><dt>Tim terdaftar</dt><dd>{tournament._count.tournamentTeams} tim</dd></div>
            <div><Wallet size={18} aria-hidden /><dt>Biaya pendaftaran</dt><dd>{fee > 0 ? formatRupiah(fee) + ' / tim' : 'Gratis'}</dd></div>
            {dates && <div><CalendarDays size={18} aria-hidden /><dt>Jadwal turnamen</dt><dd>{dates}</dd></div>}
            {venue && <div><MapPin size={18} aria-hidden /><dt>Lokasi</dt><dd>{venue}</dd></div>}
            {contact && <div><MessageSquare size={18} aria-hidden /><dt>Kontak panitia</dt><dd>
              {whatsapp ? <a href={whatsapp} target="_blank" rel="noopener noreferrer">{contact} · WhatsApp</a> : contact}
            </dd></div>}
          </dl>
          {tournament.description && <p className="mc-description">{tournament.description}</p>}
        </aside>
      </div>
    </div>
  )
}
