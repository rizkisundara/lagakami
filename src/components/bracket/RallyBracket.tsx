'use client'

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Check, Download, Maximize2, Minimize2, Minus, Plus, Scan, Trophy } from 'lucide-react'
import { bracketColors, bracketSchedule, bracketStatus, filterBracket, getBracketRoute, type BracketCard, type BracketModel, type BracketPool } from '@/lib/rally-bracket'
import type { BracketEdition, RallyBracketDocument } from '@/lib/export-rally-bracket'
import { AnimatedScore } from '@/components/tournaments/MatchCenterScores'
import { MatchCenterDialog } from '@/components/tournaments/MatchCenterDialog'

const tones = {
  '--rb-ink': bracketColors.ink,
  '--rb-lime': bracketColors.lime,
  '--rb-ivory': bracketColors.ivory,
  '--rb-line': bracketColors.line,
  '--rb-muted': bracketColors.muted,
  '--rb-winner': bracketColors.winner,
  '--rb-winner-paper': bracketColors.winnerPaper,
} as CSSProperties

interface BoardGeometry {
  width: number
  height: number
  cards: Map<string, { left: number; right: number; centerY: number }>
}

function TeamRow({ name, score, winner }: { name: string; score: number | null; winner: boolean }) {
  if (!name) return <span className="rb-team" />

  return (
    <span className="rb-team" data-winner={winner || undefined}>
      <span className="rb-team-mark" aria-hidden>{winner ? <Check size={13} /> : name === 'BYE' ? '—' : name.slice(0, 2).toLocaleUpperCase('id-ID')}</span>
      <span className="rb-team-name">{name}{winner && <span className="sr-only">, pemenang</span>}</span>
      <span className="rb-team-score">{score != null ? <AnimatedScore value={score} /> : '—'}</span>
    </span>
  )
}

function MatchCard({ card, selected, choose, round }: {
  card: BracketCard
  selected: boolean
  choose: (id: string) => void
  round: string
}) {
  const schedule = bracketSchedule(card)
  return (
    <button type="button" className="rb-match" data-bracket-card={card.id} aria-pressed={selected} onClick={() => choose(card.id)}>
      <span className="rb-match-head"><strong>Laga #{card.number}</strong><span className="rb-status" data-status={card.status}>{bracketStatus[card.status]}</span></span>
      {card.label !== round && <span className="rb-subround">{card.label}</span>}
      <TeamRow name={card.home} score={card.homeScore} winner={card.winner === 'home'} />
      <TeamRow name={card.away} score={card.awayScore} winner={card.winner === 'away'} />
      {schedule && <span className="rb-schedule">{schedule}</span>}
    </button>
  )
}

function BracketBoard({ model, zoom, selected, onSelect, boardRef }: {
  model: BracketModel
  zoom: number
  selected?: string
  onSelect: (id: string) => void
  boardRef: React.RefObject<HTMLDivElement | null>
}) {
  const [geometry, setGeometry] = useState<BoardGeometry>()
  const route = getBracketRoute(model.edges, selected)

  useEffect(() => {
    const board = boardRef.current
    if (!board) return
    const cards = Array.from(board.querySelectorAll<HTMLElement>('[data-bracket-card]'))
    let frame = 0
    function measure() {
      if (!board) return
      const box = board.getBoundingClientRect()
      const scale = Number(getComputedStyle(board).zoom) || 1
      setGeometry({
        width: board.offsetWidth,
        height: board.offsetHeight,
        cards: new Map(cards.map(element => {
          const coords = element.getBoundingClientRect()
          return [element.dataset.bracketCard!, {
            left: (coords.left - box.left) / scale,
            right: (coords.right - box.left) / scale,
            centerY: (coords.top + coords.height / 2 - box.top) / scale,
          }]
        })),
      })
    }
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
    }
    const observer = new ResizeObserver(schedule)
    observer.observe(board)
    cards.forEach(card => observer.observe(card))
    schedule()
    return () => { observer.disconnect(); cancelAnimationFrame(frame) }
  }, [boardRef, model, zoom])

  return (
    <div className="rb-board" style={{ zoom }} ref={boardRef}>
      {geometry && <svg aria-hidden="true" className="rb-connectors" width={geometry.width} height={geometry.height}>
        {model.edges.map(edge => {
          const from = geometry.cards.get(edge.from)
          const to = geometry.cards.get(edge.to)
          if (!from || !to) return null
          const mid = (from.right + to.left) / 2
          const d = 'M ' + from.right + ' ' + from.centerY + ' H ' + mid + ' V ' + to.centerY + ' H ' + to.left
          return <path key={edge.from + '-' + edge.to + '-' + edge.kind} d={d} pathLength="1"
            data-outcome={edge.advanced ? 'advanced' : edge.kind}
            data-highlighted={route.has(edge) || undefined} />
        })}
      </svg>}
      {model.rounds.map(round => (
        <section className="rb-round" key={round.id} aria-label={round.label}>
          <header><h3>{round.label}</h3><span>{round.cards.length} laga</span></header>
          <div className="rb-round-matches">
            {round.cards.map(card => <MatchCard key={card.id} card={card} round={round.label}
              selected={card.id === selected} choose={onSelect} />)}
          </div>
        </section>
      ))}
    </div>
  )
}

export function RallyBracket({ documentData, selected, onSelect, locked, children }: {
  documentData: RallyBracketDocument
  selected?: string
  onSelect: (id: string) => void
  locked: boolean
  children?: ReactNode
}) {
  const [pool, setPool] = useState<BracketPool>('all')
  const [zoom, setZoom] = useState(1)
  const [fitMode, setFitMode] = useState(false)
  const [mode, setMode] = useState<'native' | 'overlay' | null>(null)
  const [download, setDownload] = useState(false)
  const [busy, setBusy] = useState<BracketEdition | null>(null)
  const [notice, setNotice] = useState('')
  const shell = useRef<HTMLDivElement>(null)
  const board = useRef<HTMLDivElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const fullscreenToggle = useRef<HTMLButtonElement>(null)
  const filtered = useMemo(() => filterBracket(documentData.model, pool), [documentData.model, pool])
  const final = documentData.model.rounds.flatMap(round => round.cards)
    .find(card => card.label === 'Final' && card.status === 'COMPLETED' && card.winner)

  useEffect(() => {
    function syncFullscreen() {
      if (document.fullscreenElement === shell.current) setMode('native')
      else setMode(current => current === 'native' ? null : current)
    }
    document.addEventListener('fullscreenchange', syncFullscreen)
    return () => document.removeEventListener('fullscreenchange', syncFullscreen)
  }, [])

  useEffect(() => {
    if (!mode) return
    const restore = document.body.style.overflow
    const toggle = fullscreenToggle.current
    if (mode === 'overlay') document.body.style.overflow = 'hidden'
    toggle?.focus()
    return () => {
      document.body.style.overflow = restore
      toggle?.focus()
    }
  }, [mode])

  async function toggleFullscreen() {
    if (mode === 'native' && document.fullscreenElement) {
      await document.exitFullscreen()
    } else if (mode === 'overlay') {
      setMode(null)
    } else if (shell.current) {
      try {
        await shell.current.requestFullscreen()
      } catch {
        setMode('overlay')
      }
    }
  }

  function fit() {
    if (!viewport.current || !board.current) return
    const horizontal = (viewport.current.clientWidth - 36) / board.current.offsetWidth
    const vertical = (viewport.current.clientHeight - 36) / board.current.offsetHeight
    setZoom(Math.max(.35, Math.min(1, horizontal, vertical)))
    setFitMode(true)
    viewport.current.scrollTo({ top: 0, left: 0 })
  }

  function resize(delta: number) {
    setFitMode(false)
    setZoom(value => Math.min(1.6, Math.max(.08, Math.round((value + delta) * 100) / 100)))
  }

  async function handleDownload(edition: BracketEdition) {
    setBusy(edition)
    setNotice('')
    try {
      const { downloadRallyBracket } = await import('@/lib/export-rally-bracket')
      await downloadRallyBracket(documentData, edition)
      setNotice('PDF ' + (edition === 'digital' ? 'edisi digital' : 'edisi cetak') + ' diunduh.')
    } catch {
      setNotice('Bagan gagal diunduh. Silakan coba lagi.')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div ref={shell} className="rb-shell" data-fullscreen={mode || undefined} style={tones}
      role={mode === 'overlay' ? 'dialog' : undefined}
      aria-modal={mode === 'overlay' || undefined}
      aria-label={mode === 'overlay' ? 'Bagan layar penuh' : undefined}
      onKeyDown={event => {
        if (mode !== 'overlay' || shell.current?.querySelector('dialog[open]')) return
        if (event.key === 'Escape') { event.preventDefault(); setMode(null) }
        if (event.key === 'Tab') {
          const elements = Array.from(shell.current?.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], [tabindex="0"]') ?? [])
            .filter(element => element.getClientRects().length)
          const first = elements[0]
          const last = elements.at(-1)
          if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
          if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
        }
      }}>
      <div className="rb-heading">
        <div className="rb-heading-icon"><Trophy size={22} aria-hidden /></div>
        <div>
          <h3>{documentData.format}</h3>
          <p>{[documentData.totalTeams == null ? null : documentData.totalTeams + ' tim', documentData.model.rounds.length + ' babak',
            documentData.totalByes ? documentData.totalByes + ' BYE' : null, locked ? 'Bagan dikunci' : 'Bagan belum dikunci'].filter(Boolean).join(' · ')}</p>
        </div>
        <button type="button" className="rally-button rally-primary" onClick={() => { setNotice(''); setDownload(true) }}><Download size={17} aria-hidden /> Unduh bagan</button>
      </div>
      <div className="rb-toolbar">
        {documentData.model.hasPools && <div className="rb-pool" aria-label="Pilih pool">
          {([['all', 'Semua'], ['a', 'Pool A'], ['b', 'Pool B']] as const).map(([id, label]) =>
            <button key={id} type="button" aria-pressed={pool === id} onClick={() => { setPool(id); viewport.current?.scrollTo(0, 0) }}>{label}</button>)}
        </div>}
        <div className="rb-tools" aria-label="Kontrol bagan">
          <button type="button" aria-label="Perkecil bagan" title="Perkecil bagan" onClick={() => resize(-.1)} disabled={zoom <= .08}><Minus size={17} aria-hidden /></button>
          <output aria-label="Skala bagan">{Math.round(zoom * 100)}%</output>
          <button type="button" aria-label="Perbesar bagan" title="Perbesar bagan" onClick={() => resize(.1)} disabled={zoom >= 1.6}><Plus size={17} aria-hidden /></button>
          <button type="button" aria-label="Tampilkan ikhtisar bagan" title="Tampilkan ikhtisar bagan" onClick={fit}><Scan size={17} aria-hidden /></button>
          <button type="button" className="rb-reset" onClick={() => { setFitMode(false); setZoom(1); viewport.current?.scrollTo(0, 0) }}>Reset</button>
          <button type="button" ref={fullscreenToggle} aria-label={mode ? 'Keluar layar penuh' : 'Layar penuh'} title={mode ? 'Keluar layar penuh' : 'Layar penuh'} onClick={toggleFullscreen}>
            {mode ? <Minimize2 size={17} aria-hidden /> : <Maximize2 size={17} aria-hidden />}
          </button>
        </div>
      </div>
      {fitMode && <p className="rb-fit-note" role="status">Ikhtisar bagan. Pilih laga untuk membaca detailnya dengan jelas.</p>}
      {final && <p className="rb-champion"><Trophy size={16} aria-hidden /><strong>Juara turnamen</strong><span>{final.winner === 'home' ? final.home : final.away}</span></p>}
      <div className="rb-grid">
        <div ref={viewport} className="rb-viewport" role="region" aria-label="Bagan pertandingan yang dapat digeser" tabIndex={0}>
          <BracketBoard model={filtered} selected={selected} onSelect={onSelect} boardRef={board} zoom={zoom} />
        </div>
        {children}
      </div>
      <p className="rb-legend"><span><i /> Jalur pemenang</span><span><i /> Jalur perebutan tempat ketiga</span><span>Geser bagan atau pilih laga untuk melihat detail.</span></p>
      {download && <MatchCenterDialog title="Unduh bagan pertandingan" onClose={() => { if (!busy) setDownload(false) }}>
        <p className="mc-muted">PDF berisi seluruh babak dan peserta, termasuk ketika layar hanya menampilkan satu pool.</p>
        <div className="rb-editions">
          <button type="button" className="rb-edition rb-edition-digital" onClick={() => handleDownload('digital')} disabled={Boolean(busy)}>
            <Download size={21} aria-hidden /><strong>Edisi digital</strong><span>Gelap dengan aksen lime</span>
          </button>
          <button type="button" className="rb-edition rb-edition-print" onClick={() => handleDownload('print')} disabled={Boolean(busy)}>
            <Download size={21} aria-hidden /><strong>Edisi cetak</strong><span>Putih, hemat tinta</span>
          </button>
        </div>
        <p className="mc-muted rb-download-notice" role="status">{busy ? 'Menyiapkan PDF…' : notice}</p>
      </MatchCenterDialog>}
    </div>
  )
}
