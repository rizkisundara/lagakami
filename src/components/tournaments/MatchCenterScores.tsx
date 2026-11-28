'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, CalendarDays, MapPin } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import { filterMatches, getCurrentSet, matchStatusLabels, type PublicMatch } from './match-center-data'

const unknownTeam = 'Tim belum ditentukan'

export function AnimatedScore({ value }: { value: number | string }) {
  const element = useRef<HTMLSpanElement>(null)
  const last = useRef(value)

  useEffect(() => {
    if (last.current === value) return
    last.current = value
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const animation = element.current?.animate(
      [{ transform: 'scale(.88)', opacity: .65 }, { transform: 'scale(1)', opacity: 1 }],
      { duration: 280, easing: 'cubic-bezier(.22,1,.36,1)' },
    )
    return () => animation?.cancel()
  }, [value])

  return <span ref={element}>{value}</span>
}

export function MatchContext({ match }: { match: PublicMatch }) {
  return (
    <div className="mc-match-context">
      <span>{match.round} · Laga #{match.number}</span>
      {match.court != null && <span><MapPin size={13} aria-hidden /> Lapangan {match.court}</span>}
      {(match.date || match.time) && <span><CalendarDays size={13} aria-hidden />
        {[match.date && formatDate(match.date, { month: 'short', timeZone: 'UTC' }), match.time && match.time + ' WIB'].filter(Boolean).join(' · ')}
      </span>}
    </div>
  )
}

export function MatchScoreboard({ match, detail = false }: { match: PublicMatch; detail?: boolean }) {
  const current = getCurrentSet(match)
  const live = match.status === 'IN_PROGRESS'
  const home = match.home || unknownTeam
  const away = match.away || unknownTeam

  return (
    <article className="mc-scoreboard" data-live={live}>
      <div className="mc-score-header">
        <span className="mc-badge" data-status={match.status}>{matchStatusLabels[match.status]}</span>
        <MatchContext match={match} />
      </div>
      <div className="mc-score-teams">
        <div data-winner={match.winner === 'home'}>
          <span className="mc-team-initial" aria-hidden>{match.home?.slice(0, 2).toUpperCase() || '—'}</span>
          <strong title={home}>{home}</strong>
          {home.length > 42 && <details className="mc-full-team-name"><summary>Nama lengkap</summary><span>{home}</span></details>}
          {live && <AnimatedScore value={current?.homeScore ?? '—'} />}
          {match.winner === 'home' && <small>Pemenang</small>}
        </div>
        <div className="mc-score-sets">
          <small>{current ? 'Set ' + current.setNumber : live ? 'Antarset' : match.status === 'COMPLETED' ? 'Skor akhir' : 'Skor set'}</small>
          <b><AnimatedScore value={match.homeSets + '–' + match.awaySets} /></b>
          <small>{live ? 'Set dimenangkan' : 'Set'}</small>
        </div>
        <div data-winner={match.winner === 'away'}>
          <span className="mc-team-initial" aria-hidden>{match.away?.slice(0, 2).toUpperCase() || '—'}</span>
          <strong title={away}>{away}</strong>
          {away.length > 42 && <details className="mc-full-team-name"><summary>Nama lengkap</summary><span>{away}</span></details>}
          {live && <AnimatedScore value={current?.awayScore ?? '—'} />}
          {match.winner === 'away' && <small>Pemenang</small>}
        </div>
      </div>
      {match.scores.length > 0 ? (
        <div className="mc-score-table" role="region" aria-label="Rincian skor per set" tabIndex={0}>
          <table>
            <caption className="sr-only">Skor per set dan jumlah set dimenangkan</caption>
            <thead><tr><th scope="col">Tim</th>
              {match.scores.map(score => <th scope="col" key={score.setNumber} data-current={score.setNumber === current?.setNumber}>Set {score.setNumber}</th>)}
              <th scope="col">Menang</th>
            </tr></thead>
            <tbody>{(['home', 'away'] as const).map(side => (
              <tr key={side}><th scope="row" title={side === 'home' ? home : away}>{side === 'home' ? home : away}</th>
                {match.scores.map(score => <td key={score.setNumber} data-current={score.setNumber === current?.setNumber}>{side === 'home' ? score.homeScore : score.awayScore}</td>)}
                <td>{side === 'home' ? match.homeSets : match.awaySets}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      ) : detail ? <p className="mc-score-note">Belum ada skor set yang dicatat.</p> : null}
    </article>
  )
}

export function MatchListButton({ match, onSelect }: { match: PublicMatch; onSelect: (match: PublicMatch) => void }) {
  return (
    <button className="mc-match-row" type="button" onClick={() => onSelect(match)}>
      <div><strong>{match.home || unknownTeam} vs {match.away || unknownTeam}</strong><MatchContext match={match} /></div>
      <span className="mc-match-row-score">
        {match.status === 'COMPLETED' || match.status === 'IN_PROGRESS' ? match.homeSets + '–' + match.awaySets : matchStatusLabels[match.status]}
        <ArrowUpRight size={15} aria-hidden />
      </span>
    </button>
  )
}

export function MatchSchedule({ matches, onSelect }: { matches: PublicMatch[]; onSelect: (match: PublicMatch) => void }) {
  const [status, setStatus] = useState('')
  const [date, setDate] = useState('')
  const dates = [...new Set(matches.map(match => match.date).filter(Boolean))].sort()
  const visible = filterMatches(matches, status, date)

  return (
    <section className="mc-stack">
      <h2>Jadwal &amp; hasil pertandingan</h2>
      {matches.length ? (
        <>
          <div className="mc-filters">
            <label>Status<select aria-label="Status" value={status} onChange={event => setStatus(event.target.value)}>
              <option value="">Semua status</option>
              {Object.entries(matchStatusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select></label>
            {dates.length > 0 && <label>Tanggal<select aria-label="Tanggal" value={date} onChange={event => setDate(event.target.value)}>
              <option value="">Semua tanggal</option>
              {dates.map(value => <option key={value} value={value}>{formatDate(value, { timeZone: 'UTC' })}</option>)}
            </select></label>}
          </div>
          {visible.length ? <div className="mc-card">{visible.map(match => <MatchListButton key={match.id} match={match} onSelect={onSelect} />)}</div>
            : <p className="mc-card mc-empty">Tidak ada pertandingan yang cocok dengan filter.</p>}
        </>
      ) : <p className="mc-card mc-empty">Jadwal pertandingan belum tersedia.</p>}
    </section>
  )
}
