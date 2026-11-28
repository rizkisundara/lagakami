'use client'

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { ArrowRight, GitFork, QrCode, Search } from 'lucide-react'

import type { BracketRoundDisplay } from '@/components/bracket/BracketView'
import { RallyBracket } from '@/components/bracket/RallyBracket'
import { bracketSchedule, bracketStatus, createBracketModel } from '@/lib/rally-bracket'
import { MatchCenterDialog } from './MatchCenterDialog'
import { MatchContext, MatchListButton, MatchSchedule, MatchScoreboard } from './MatchCenterScores'
import { PublicDataFreshness } from './PublicDataFreshness'
import { getCurrentSet, getMatchHighlights, type PublicMatch, type PublicTeam } from './match-center-data'

const tabs = [
  ['ringkasan', 'Ringkasan'],
  ['jadwal-hasil', 'Jadwal & hasil'],
  ['bagan', 'Bagan'],
  ['peserta', 'Peserta'],
  ['informasi', 'Informasi'],
] as const

const MatchCenterShare = dynamic(
  () => import('./MatchCenterShare').then(module => module.MatchCenterShare),
  { ssr: false, loading: () => <p className="mc-muted" role="status">Menyiapkan fitur bagikan…</p> },
)

const subscribe = (notify: () => void) => {
  window.addEventListener('hashchange', notify)
  return () => window.removeEventListener('hashchange', notify)
}
const getHash = () => window.location.hash.slice(1)
const getInitialHash = () => ''

type InformationRow = { label: string; value: string | number | null; href?: string }

function InformationFacts({ rows }: { rows: InformationRow[] }) {
  return <dl className="mc-facts">
    {rows.filter(row => row.value != null && row.value !== '').map(row => (
      <div key={row.label}>
        <dt>{row.label}</dt>
        <dd>{row.href ? <a href={row.href} target="_blank" rel="noopener noreferrer">{row.value} · WhatsApp</a> : row.value}</dd>
      </div>
    ))}
  </dl>
}

interface Props {
  tournamentName: string
  tournamentSlug: string
  sportType: string
  category: string
  logoUrl: string | null
  rounds: BracketRoundDisplay[]
  matches: PublicMatch[]
  teams: PublicTeam[]
  totalTeams?: number
  totalByes?: number
  bracketLocked: boolean
  bracketUpdatedAt?: string
  information: { description: string | null; facts: InformationRow[]; rules: InformationRow[] }
  registrationHref: string | null
  feeLabel: string
  refresh: boolean
}

export function PublicTournamentTabs(props: Props) {
  const { rounds, matches, teams, registrationHref } = props
  const hash = useSyncExternalStore(subscribe, getHash, getInitialHash)
  const active = tabs.find(([id]) => id === hash)?.[0] ?? 'ringkasan'
  const anchor = useRef<HTMLDivElement>(null)
  const nav = useRef<HTMLElement>(null)
  const [share, setShare] = useState<'tournament' | 'bracket' | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [highlighted, setHighlighted] = useState<string | null>(null)
  const [teamQuery, setTeamQuery] = useState('')
  const selectedMatch = matches.find(match => match.id === selected)
  const showMatch = (match: PublicMatch) => setSelected(match.id)
  const { live, upcoming, results } = getMatchHighlights(matches)
  const bracketModel = useMemo(() => createBracketModel(rounds), [rounds])
  const bracketCardId = highlighted ?? live[0]?.id ?? upcoming[0]?.id ?? results[0]?.id
  const bracketCard = bracketModel.rounds.flatMap(round => round.cards).find(card => card.id === bracketCardId)
    ?? bracketModel.rounds[0]?.cards[0]
  const bracketMatch = matches.find(match => match.id === bracketCard?.id)
  const bracketTeams = [bracketCard?.home, bracketCard?.away].filter(Boolean).join(' vs ')
  const bracketCurrentSet = bracketMatch && getCurrentSet(bracketMatch)
  const filteredTeams = teams.filter(team => [team.name, team.region].some(value =>
    value?.toLocaleLowerCase('id-ID').includes(teamQuery.trim().toLocaleLowerCase('id-ID'))))

  useEffect(() => {
    if (!hash || !tabs.some(([id]) => id === hash)) return
    const navigation = nav.current
    const link = navigation?.querySelector<HTMLElement>('[aria-current]')
    if (link && navigation) {
      const end = link.offsetLeft + link.offsetWidth
      if (link.offsetLeft < navigation.scrollLeft) navigation.scrollLeft = Math.max(0, link.offsetLeft - 12)
      else if (end > navigation.scrollLeft + navigation.clientWidth) navigation.scrollLeft = end - navigation.clientWidth + 12
    }
    anchor.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
  }, [hash])

  return (
    <>
      <div ref={anchor} className="mc-nav-anchor" />
      <div className="mc-sticky">
        <div className="mc-wrap mc-nav-row">
          <nav aria-label="Bagian turnamen" ref={nav}>
            {tabs.map(([id, label]) => (
              <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}>
                {label}{id === 'peserta' ? ' (' + teams.length + ')' : ''}
              </a>
            ))}
          </nav>
          <button type="button" className="mc-share-trigger" onClick={() => setShare('tournament')} aria-label="Bagikan QR">
            <QrCode size={17} aria-hidden /><span>Bagikan QR</span>
          </button>
        </div>
      </div>
      <div className="mc-wrap"><PublicDataFreshness updatedAt={props.bracketUpdatedAt} enabled={props.refresh} /></div>
      <div className="mc-wrap mc-content">
        <div className="mc-panel" key={active} id={active}>
          {active === 'ringkasan' && (
            <section className="mc-stack">
              <div className="mc-section-heading mc-overview-heading">
                <div><h2>Pusat pertandingan</h2><p>Skor, jadwal, dan hasil dalam satu tempat.</p></div>
                <a className="mc-text-link" href="#jadwal-hasil">Semua laga <ArrowRight size={15} aria-hidden /></a>
              </div>
              <div className="mc-overview">
                <div className="mc-stack">
                  {live.length ? live.map(match => <MatchScoreboard key={match.id} match={match} />)
                    : <p className="mc-scoreboard mc-empty">Belum ada pertandingan berlangsung.</p>}
                  <section className="mc-card">
                    <h3>Hasil terakhir</h3>
                    {results.length ? results.slice(0, 3).map(match => <MatchListButton key={match.id} match={match} onSelect={showMatch} />)
                      : <p className="mc-muted">Belum ada hasil pertandingan.</p>}
                  </section>
                  {rounds.length > 0 && <section className="mc-card">
                    <h3>Selangkah menuju juara.</h3>
                    <p className="mc-muted">{rounds.length} babak · {matches.length} pertandingan</p>
                    <a className="mc-text-link" href="#bagan"><GitFork size={16} aria-hidden /> Lihat bagan</a>
                  </section>}
                </div>
                <aside className="mc-stack" aria-label="Jadwal dan pendaftaran">
                  <section className="mc-card">
                    <h3>Laga berikutnya</h3>
                    {upcoming.length ? upcoming.slice(0, 3).map(match => <MatchListButton key={match.id} match={match} onSelect={showMatch} />)
                      : <p className="mc-muted">Belum ada laga berikutnya.</p>}
                    <a className="mc-text-link" href="#jadwal-hasil">Lihat jadwal lengkap <ArrowRight size={15} aria-hidden /></a>
                  </section>
                  <section className="mc-card">
                    <h3>{registrationHref ? 'Pendaftaran dibuka' : 'Pendaftaran sudah ditutup'}</h3>
                    <p className="mc-muted">Biaya pendaftaran · {props.feeLabel}</p>
                    {registrationHref && <Link className="rally-button rally-primary" href={registrationHref}>Daftarkan tim <ArrowRight size={16} aria-hidden /></Link>}
                  </section>
                  <section className="mc-card">
                    <h3>Ajak mereka ke arena.</h3>
                    <button className="mc-text-link" type="button" onClick={() => setShare('tournament')}>Bagikan turnamen <QrCode size={16} aria-hidden /></button>
                  </section>
                </aside>
              </div>
            </section>
          )}
          {active === 'jadwal-hasil' && <MatchSchedule matches={matches} onSelect={showMatch} />}
          {active === 'bagan' && (
            <section className="mc-stack">
              <div className="mc-section-heading"><h2>Bagan pertandingan</h2>
                {rounds.length > 0 && <button className="mc-text-link" type="button" onClick={() => setShare('bracket')}>Bagikan bagan <QrCode size={16} aria-hidden /></button>}
              </div>
              {rounds.length > 0 ? <RallyBracket locked={props.bracketLocked} selected={bracketCard?.id} onSelect={setHighlighted}
                documentData={{
                  model: bracketModel, name: props.tournamentName, sport: props.sportType, category: props.category,
                  format: 'Sistem gugur', tournamentLogo: props.logoUrl, participants: teams.map(team => team.name),
                  totalTeams: props.totalTeams, totalByes: props.totalByes, updatedAt: props.bracketUpdatedAt,
                }}>
                {bracketCard && <aside className="mc-card mc-bracket-detail" aria-label="Laga pilihan">
                  <p className="mc-muted">Laga #{bracketCard.number} · {bracketStatus[bracketCard.status]}</p>
                  {bracketTeams && <h3>{bracketTeams}</h3>}
                  {bracketMatch ? <MatchContext match={bracketMatch} />
                    : <p className="mc-muted">{[bracketCard.label, bracketSchedule(bracketCard)].filter(Boolean).join(' · ')}</p>}
                  {bracketCard.homeScore != null && bracketCard.awayScore != null &&
                    <p><strong>{bracketCard.homeScore}–{bracketCard.awayScore}</strong> skor set</p>}
                  {bracketCard.winner && <p className="mc-muted">Pemenang: {bracketCard.winner === 'home' ? bracketCard.home : bracketCard.away}</p>}
                  {bracketCurrentSet && <p className="mc-muted">Poin set {bracketCurrentSet.setNumber} · {bracketCurrentSet.homeScore}–{bracketCurrentSet.awayScore}</p>}
                  {bracketMatch && <button className="rally-button" type="button" onClick={() => showMatch(bracketMatch)}>Detail laga <ArrowRight size={16} aria-hidden /></button>}
                </aside>}
              </RallyBracket>
                : <p className="mc-card mc-empty">Bagan pertandingan belum tersedia.</p>}
            </section>
          )}
          {active === 'peserta' && (
            <section className="mc-stack">
              <div className="mc-section-heading"><h2>Tim peserta</h2><p>{teams.length} tim terdaftar</p></div>
              {teams.length > 0 && <label className="mc-team-search">
                <Search size={18} aria-hidden /><span className="sr-only">Cari peserta</span>
                <input type="search" value={teamQuery} onChange={event => setTeamQuery(event.target.value)} placeholder="Cari tim atau wilayah" />
              </label>}
              {filteredTeams.length ? <ul className="mc-team-grid">{filteredTeams.map(team => (
                <li key={team.id} className="mc-card">
                  {team.logoUrl ? (
                    // Uploaded logos can use origins outside the image optimizer allowlist.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={team.logoUrl} alt="" width={38} height={38} loading="lazy" />
                  ) : <span className="mc-team-initial" aria-hidden>{team.name.slice(0, 2).toUpperCase()}</span>}
                  <div><strong>{team.name}</strong>{team.region && <p className="mc-muted">{team.region}</p>}</div>
                </li>
              ))}</ul> : <p className="mc-card mc-empty">{teams.length ? 'Tidak ada peserta yang cocok.' : 'Belum ada tim terdaftar.'}</p>}
            </section>
          )}
          {active === 'informasi' && (
            <section className="mc-stack">
              <h2>Informasi turnamen</h2>
              <div className="mc-info-grid">
                <section className="mc-card">
                  <h3>Tentang kompetisi</h3>
                  {props.information.description && <p className="mc-description">{props.information.description}</p>}
                  <InformationFacts rows={props.information.facts} />
                </section>
                <section className="mc-card">
                  <h3>Aturan pertandingan</h3>
                  <InformationFacts rows={props.information.rules} />
                </section>
              </div>
            </section>
          )}
        </div>
      </div>
      {selectedMatch && <MatchCenterDialog title="Detail pertandingan" onClose={() => setSelected(null)}><MatchScoreboard match={selectedMatch} detail /></MatchCenterDialog>}
      {share && <MatchCenterShare {...props} initialTarget={share} onClose={() => setShare(null)} />}
    </>
  )
}
