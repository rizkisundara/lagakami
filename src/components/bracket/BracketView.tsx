// src/components/bracket/BracketView.tsx
'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { Trophy, Download, Loader2, AlertTriangle, X } from 'lucide-react'
import { exportBracketToPdf } from '@/lib/export-bracket-pdf'

export interface BracketMatchDisplay {
  id?: string
  matchNumber: number
  round: number
  roundName: string
  position: number
  homeTeamName: string | null
  awayTeamName: string | null
  homeTeamRegion?: string | null
  awayTeamRegion?: string | null
  homeSetsWon?: number
  awaySetsWon?: number
  isBye: boolean
  winnerName?: string | null
  isWinnerHome?: boolean
  isWinnerAway?: boolean
  status?: string
  courtNumber?: number | null
  scheduledDate?: Date | string | null
  scheduledTime?: string | null
  nextMatchId?: string | null
  loserNextMatchId?: string | null
}

export interface BracketRoundDisplay {
  roundNumber: number
  roundName: string
  matches: BracketMatchDisplay[]
}

interface BracketViewProps {
  tournamentName?: string
  tournamentLogoUrl?: string | null
  sportType?: string | null
  category?: string | null
  rounds: BracketRoundDisplay[]
  totalTeams?: number
  totalByes?: number
  isLocked?: boolean
  tone?: 'rally'
  selectedMatchId?: string | null
  interactive?: boolean
  onMatchClick?: (match: BracketMatchDisplay) => void
}

interface ConnectorPathData {
  id: string
  basePath: string
  winnerPath?: string
  junction?: {
    x: number
    y: number
  }
  hasWinner: boolean
  isSelected?: boolean
  isThirdPlace?: boolean
}

export function BracketView({
  tournamentName,
  tournamentLogoUrl,
  sportType,
  category,
  rounds,
  totalTeams,
  totalByes,
  isLocked = true,
  onMatchClick,
  tone,
  selectedMatchId,
}: BracketViewProps) {
  const [activePool, setActivePool] = useState<'ALL' | 'POOL_A' | 'POOL_B'>('ALL')
  const [zoom, setZoom] = useState(1)
  const [connectorLines, setConnectorLines] = useState<ConnectorPathData[]>([])
  const [canvasSize, setCanvasSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  })
  const [isExportingPdf, setIsExportingPdf] = useState(false)
  const [pdfErrorMessage, setPdfErrorMessage] = useState<string | null>(null)

  const containerRef = useRef<HTMLDivElement>(null)

  // Handler untuk mengunduh bagan sebagai file PDF
  const handleDownloadPdf = async () => {
    if (!containerRef.current || isExportingPdf) return
    const canvas = containerRef.current
    const originalZoom = canvas.style.zoom
    setIsExportingPdf(true)
    setPdfErrorMessage(null)
    try {
      if (tone) canvas.style.zoom = '1'
      // Pastikan scroll container direset ke 0 dan jalur konektor disinkronkan sebelum capture
      const parentScrollEl = containerRef.current.parentElement
      if (parentScrollEl) {
        parentScrollEl.scrollLeft = 0
        parentScrollEl.scrollTop = 0
      }
      updateConnectors()
      await new Promise((resolve) => setTimeout(resolve, 120))

      await exportBracketToPdf({
        element: containerRef.current,
        tournamentName: tournamentName || 'Turnamen',
        tournamentLogoUrl,
        sportType,
        category,
        totalTeams,
        totalRounds: rounds?.length || 0,
        totalByes,
      })
    } catch (err) {
      console.error('Gagal mendownload PDF bagan:', err)
      const message =
        err instanceof Error ? err.message : 'Terjadi kesalahan saat memproses dokumen.'
      setPdfErrorMessage(message)
    } finally {
      if (tone) {
        canvas.style.zoom = originalZoom
        updateConnectors()
      }
      setIsExportingPdf(false)
    }
  }

  // Perhitungan dimensi kanvas dan koordinat jalur garis konektor SVG antar-babak
  const updateConnectors = useCallback(() => {
    if (!containerRef.current || !rounds || rounds.length <= 1) {
      setConnectorLines([])
      setCanvasSize({ width: 0, height: 0 })
      return
    }

    const container = containerRef.current
    const containerRect = container.getBoundingClientRect()
    const scale = tone ? Number(getComputedStyle(container).zoom) || 1 : 1

    // 1. Hitung dimensi kanvas SVG yang sesungguhnya berdasarkan kolom in-flow
    // Tanpa selector :scope (aman di semua browser mobile / WebView)
    const childNodes = Array.from(container.children)
    let maxRight = 0
    let maxBottom = 0

    childNodes.forEach((child) => {
      if (child instanceof HTMLElement && child.tagName.toLowerCase() !== 'svg') {
        const r = child.getBoundingClientRect()
        const right = Math.round((r.right - containerRect.left) / scale)
        const bottom = Math.round((r.bottom - containerRect.top) / scale)
        if (right > maxRight) maxRight = right
        if (bottom > maxBottom) maxBottom = bottom
      }
    })

    const totalWidth = Math.max(
      maxRight + 40,
      container.scrollWidth,
      container.offsetWidth,
      320
    )
    const totalHeight = Math.max(
      maxBottom + 40,
      container.scrollHeight,
      container.offsetHeight,
      200
    )

    setCanvasSize({ width: totalWidth, height: totalHeight })

    // 2. Query semua elemen kartu pertandingan di DOM berdasarkan data-match-number
    const matchCards = container.querySelectorAll<HTMLElement>('[data-match-number]')
    const elementMap = new Map<number, HTMLElement>()
    matchCards.forEach((el) => {
      const num = Number(el.getAttribute('data-match-number'))
      if (!isNaN(num)) {
        elementMap.set(num, el)
      }
    })

    const newConnectors: ConnectorPathData[] = []

    if (tone === 'rally') {
      const matches = rounds.flatMap(round => round.matches)
      const byId = new Map(matches.map(match => [match.id, match]))
      const selectedPath = new Set<string>()
      let cursor = selectedMatchId
      while (cursor && !selectedPath.has(cursor)) {
        selectedPath.add(cursor)
        cursor = byId.get(cursor)?.nextMatchId
      }
      for (const match of matches) {
        const source = elementMap.get(match.matchNumber)
        if (!source) continue
        for (const [targetId, thirdPlace] of [[match.nextMatchId, false], [match.loserNextMatchId, true]] as const) {
          const target = targetId ? byId.get(targetId) : undefined
          const destination = target ? elementMap.get(target.matchNumber) : undefined
          if (!destination || !targetId) continue
          const from = source.getBoundingClientRect()
          const to = destination.getBoundingClientRect()
          const x1 = (from.right - containerRect.left) / scale
          const y1 = (from.top + from.height / 2 - containerRect.top) / scale
          const x2 = (to.left - containerRect.left) / scale
          const y2 = (to.top + to.height / 2 - containerRect.top) / scale
          const mid = (x1 + x2) / 2
          const path = `M ${x1} ${y1} H ${mid} V ${y2} H ${x2}`
          const won = !thirdPlace && Boolean(match.winnerName) && (match.status === 'COMPLETED' || match.isBye)
          newConnectors.push({
            id: match.matchNumber + '-' + targetId,
            basePath: path,
            winnerPath: won ? path : undefined,
            hasWinner: won,
            isThirdPlace: thirdPlace,
            isSelected: targetId === selectedMatchId || Boolean(!thirdPlace && match.id && selectedPath.has(match.id)),
          })
        }
      }
      setConnectorLines(newConnectors)
      return
    }

    // Hubungkan setiap babak r dengan babak r + 1
    for (let r = 0; r < rounds.length - 1; r++) {
      const currentRound = rounds[r]
      const nextRound = rounds[r + 1]

      // Filter matches berdasarkan pool aktif
      let currentMatches = currentRound.matches
      if (activePool === 'POOL_A' && currentRound.matches.length >= 2) {
        currentMatches = currentRound.matches.slice(0, Math.ceil(currentRound.matches.length / 2))
      } else if (activePool === 'POOL_B' && currentRound.matches.length >= 2) {
        currentMatches = currentRound.matches.slice(Math.floor(currentRound.matches.length / 2))
      }

      let nextMatches = nextRound.matches
      if (activePool === 'POOL_A' && nextRound.matches.length >= 2) {
        nextMatches = nextRound.matches.slice(0, Math.ceil(nextRound.matches.length / 2))
      } else if (activePool === 'POOL_B' && nextRound.matches.length >= 2) {
        nextMatches = nextRound.matches.slice(Math.floor(nextRound.matches.length / 2))
      }

      for (const targetMatch of nextMatches) {
        const targetEl = elementMap.get(targetMatch.matchNumber)
        if (!targetEl) continue

        const targetRect = targetEl.getBoundingClientRect()
        const toX = Math.round(targetRect.left - containerRect.left)
        const toY = Math.round(targetRect.top + targetRect.height / 2 - containerRect.top)

        // Feeder 1 (posisi ganjil / atas): targetMatch.position * 2 - 1
        // Feeder 2 (posisi genap / bawah): targetMatch.position * 2
        const feeder1 = currentMatches.find((m) => m.position === targetMatch.position * 2 - 1)
        const feeder2 = currentMatches.find((m) => m.position === targetMatch.position * 2)

        const f1El = feeder1 ? elementMap.get(feeder1.matchNumber) : null
        const f2El = feeder2 ? elementMap.get(feeder2.matchNumber) : null

        if (!f1El && !f2El) continue

        const isF1Winner = Boolean(
          feeder1?.winnerName &&
            (feeder1.status === 'COMPLETED' || feeder1.isBye) &&
            (!targetMatch.homeTeamName ||
              targetMatch.homeTeamName === feeder1.winnerName ||
              targetMatch.awayTeamName === feeder1.winnerName)
        )

        const isF2Winner = Boolean(
          feeder2?.winnerName &&
            (feeder2.status === 'COMPLETED' || feeder2.isBye) &&
            (!targetMatch.homeTeamName ||
              targetMatch.homeTeamName === feeder2.winnerName ||
              targetMatch.awayTeamName === feeder2.winnerName)
        )

        if (f1El && f2El) {
          // Garpu Cabang Penuh: Kedua feeder terlihat
          const f1Rect = f1El.getBoundingClientRect()
          const f2Rect = f2El.getBoundingClientRect()

          const f1Right = Math.round(f1Rect.right - containerRect.left)
          const f1CenterY = Math.round(f1Rect.top + f1Rect.height / 2 - containerRect.top)

          const f2Right = Math.round(f2Rect.right - containerRect.left)
          const f2CenterY = Math.round(f2Rect.top + f2Rect.height / 2 - containerRect.top)

          const startX = Math.max(f1Right, f2Right)
          const midX = Math.round(startX + (toX - startX) / 2)

          // Jalur lengkap cabang bagan Neo-Brutalism (overlap 4px agar mulus menyatu tanpa celah ke dalam kotak)
          const basePath = `M ${f1Right - 4} ${f1CenterY} H ${midX} V ${f2CenterY} H ${f2Right - 4} M ${midX} ${toY} H ${toX + 4}`

          // Jalur pemenang yang lolos ke babak berikutnya
          let winnerPath: string | undefined
          if (isF1Winner) {
            winnerPath = `M ${f1Right - 4} ${f1CenterY} H ${midX} V ${toY} H ${toX + 4}`
          } else if (isF2Winner) {
            winnerPath = `M ${f2Right - 4} ${f2CenterY} H ${midX} V ${toY} H ${toX + 4}`
          }

          newConnectors.push({
            id: `fork-${r}-${targetMatch.matchNumber}`,
            basePath,
            winnerPath,
            junction: { x: midX, y: toY },
            hasWinner: isF1Winner || isF2Winner,
          })
        } else if (f1El) {
          // Cabang Tunggal: Hanya feeder 1 (misal filter pool)
          const f1Rect = f1El.getBoundingClientRect()
          const f1Right = Math.round(f1Rect.right - containerRect.left)
          const f1CenterY = Math.round(f1Rect.top + f1Rect.height / 2 - containerRect.top)

          const midX = Math.round(f1Right + (toX - f1Right) / 2)
          const basePath = `M ${f1Right - 4} ${f1CenterY} H ${midX} V ${toY} H ${toX + 4}`

          newConnectors.push({
            id: `single-f1-${r}-${targetMatch.matchNumber}`,
            basePath,
            winnerPath: isF1Winner ? basePath : undefined,
            junction: { x: midX, y: toY },
            hasWinner: isF1Winner,
          })
        } else if (f2El) {
          // Cabang Tunggal: Hanya feeder 2
          const f2Rect = f2El.getBoundingClientRect()
          const f2Right = Math.round(f2Rect.right - containerRect.left)
          const f2CenterY = Math.round(f2Rect.top + f2Rect.height / 2 - containerRect.top)

          const midX = Math.round(f2Right + (toX - f2Right) / 2)
          const basePath = `M ${f2Right - 4} ${f2CenterY} H ${midX} V ${toY} H ${toX + 4}`

          newConnectors.push({
            id: `single-f2-${r}-${targetMatch.matchNumber}`,
            basePath,
            winnerPath: isF2Winner ? basePath : undefined,
            junction: { x: midX, y: toY },
            hasWinner: isF2Winner,
          })
        }
      }
    }

    setConnectorLines(newConnectors)
  }, [rounds, activePool, tone, selectedMatchId])

  // Sinkronisasi otomatis saat komponen render, resize window, perubahan font, rotasi layar hp, atau scroll
  useEffect(() => {
    // 1. Eksekusi segera di frame berikutnya setelah render DOM
    const rafId = requestAnimationFrame(() => {
      updateConnectors()
    })

    // 2. Timer bertahap untuk memastikan font, style, dan layout shift selesai (terutama di hp)
    const t1 = setTimeout(updateConnectors, 50)
    const t2 = setTimeout(updateConnectors, 150)
    const t3 = setTimeout(updateConnectors, 350)
    const t4 = setTimeout(updateConnectors, 700)
    const t5 = setTimeout(updateConnectors, 1200)

    // 3. ResizeObserver untuk container dan kolom-kolom babak (tanpa :scope)
    let observer: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined' && containerRef.current) {
      observer = new ResizeObserver(() => {
        updateConnectors()
      })
      observer.observe(containerRef.current)
      const childCols = Array.from(containerRef.current.children)
      childCols.forEach((col) => {
        if (col instanceof HTMLElement && col.tagName.toLowerCase() !== 'svg') {
          observer?.observe(col)
        }
      })
    }

    // 4. Deteksi load font web
    if (typeof document !== 'undefined' && 'fonts' in document) {
      document.fonts.ready
        .then(() => {
          updateConnectors()
        })
        .catch(() => {})
    }

    // 5. Listener scroll pada scrollable container (agar layout tetap sinkron di touch screen)
    const scrollParent = containerRef.current?.parentElement
    const handleScroll = () => {
      requestAnimationFrame(updateConnectors)
    }
    if (scrollParent) {
      scrollParent.addEventListener('scroll', handleScroll, { passive: true })
    }

    // 6. Event listeners: resize window, rotasi layar hp (orientationchange), dan visibilitas tab
    window.addEventListener('resize', updateConnectors)
    window.addEventListener('orientationchange', updateConnectors)
    document.addEventListener('visibilitychange', updateConnectors)

    return () => {
      cancelAnimationFrame(rafId)
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
      clearTimeout(t4)
      clearTimeout(t5)
      if (observer) observer.disconnect()
      if (scrollParent) {
        scrollParent.removeEventListener('scroll', handleScroll)
      }
      window.removeEventListener('resize', updateConnectors)
      window.removeEventListener('orientationchange', updateConnectors)
      document.removeEventListener('visibilitychange', updateConnectors)
    }
  }, [updateConnectors])

  useEffect(() => {
    if (tone) {
      const frame = requestAnimationFrame(updateConnectors)
      return () => cancelAnimationFrame(frame)
    }
  }, [tone, zoom, updateConnectors])

  if (!rounds || rounds.length === 0) {
    return (
      <div className="rounded-base border-3 border-black bg-white p-8 text-center shadow-[4px_4px_0px_0px_#000]">
        <Trophy size={40} className="mx-auto text-gray-400 mb-3" />
        <h3 className="font-heading text-lg font-black text-black">
          BAGAN BELUM TERSEDIA
        </h3>
        <p className="font-body text-xs sm:text-sm text-gray-600 mt-1">
          Panitia pelaksana belum melakukan pengundian dan penguncian bagan pertandingan untuk turnamen ini.
        </p>
      </div>
    )
  }

  const finalRound = rounds[rounds.length - 1]
  const finalMatch = tone === 'rally'
    ? rounds.flatMap(round => round.matches).find(match => match.roundName === 'Final' && !match.isBye)
    : finalRound?.matches[0]

  return (
    <div className={tone === 'rally' ? 'space-y-4 mc-bracket' : 'space-y-4'}>
      {/* Header Info Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mc-bracket-toolbar rounded-base border-2 border-black bg-white p-3 sm:p-3.5 shadow-[3px_3px_0px_0px_#000]">
        <div className="flex items-center gap-2.5">
          <div className="size-8 rounded-base border-2 border-black bg-[#E8D5FF] flex items-center justify-center font-heading text-xs font-black shadow-[1px_1px_0px_0px_#000] shrink-0">
            🏐
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <h4 className="font-heading text-xs sm:text-sm font-black text-black uppercase tracking-tight truncate">
                {tournamentName ? `Bagan: ${tournamentName}` : 'Pohon Bagan Sistem Gugur'}
              </h4>
              <span
                className={`rounded-sm border border-black px-1.5 py-0.2 font-heading text-[9px] font-black uppercase shrink-0 ${
                  isLocked ? 'bg-[#D4F5C4] text-black' : 'bg-[#FFF3B0] text-black'
                }`}
              >
                {isLocked ? 'Terkunci' : tone ? 'Belum dikunci' : 'Pratinjau'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 font-body text-[11px] text-gray-600 font-medium">
              {totalTeams && <span>{totalTeams} Tim Peserta</span>}
              {totalByes !== undefined && totalByes > 0 && (
                <span>• {totalByes} BYE Otomatis</span>
              )}
              <span>• {rounds.length} Babak</span>
            </div>
          </div>
        </div>

        {/* Controls & Actions: Filter Pool Tabs & Download Bagan PDF */}
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {/* Filter Pool Tabs (Hanya terlihat jika round 1 punya >= 4 pertandingan) */}
          {rounds[0]?.matches.length >= 4 && (
            <div className="flex items-center gap-1 rounded-base border border-black bg-gray-100 p-1 w-full sm:w-auto justify-between sm:justify-start">
              <button
                onClick={() => setActivePool('ALL')}
                className={`flex-1 sm:flex-initial rounded-sm px-2.5 py-1 font-heading text-[10px] font-black uppercase transition-all cursor-pointer ${
                  activePool === 'ALL'
                    ? 'bg-black text-white shadow-[1px_1px_0px_0px_#000]'
                    : 'text-black hover:bg-gray-200'
                }`}
              >
                Semua
              </button>
              <button
                onClick={() => setActivePool('POOL_A')}
                className={`flex-1 sm:flex-initial rounded-sm px-2.5 py-1 font-heading text-[10px] font-black uppercase transition-all cursor-pointer ${
                  activePool === 'POOL_A'
                    ? 'bg-[#FEF08A] text-black border border-black shadow-[1px_1px_0px_0px_#000]'
                    : 'text-black hover:bg-gray-200'
                }`}
              >
                Pool A
              </button>
              <button
                onClick={() => setActivePool('POOL_B')}
                className={`flex-1 sm:flex-initial rounded-sm px-2.5 py-1 font-heading text-[10px] font-black uppercase transition-all cursor-pointer ${
                  activePool === 'POOL_B'
                    ? 'bg-[#BAE6FD] text-black border border-black shadow-[1px_1px_0px_0px_#000]'
                    : 'text-black hover:bg-gray-200'
                }`}
              >
                Pool B
              </button>
            </div>
          )}

          {tone && <div className="mc-bracket-zoom" role="group" aria-label="Skala bagan">
            <button type="button" aria-label="Perkecil bagan" disabled={zoom <= .6 || isExportingPdf}
              onClick={() => setZoom(value => Math.max(.6, Math.round((value - .1) * 10) / 10))}>−</button>
            <output>{Math.round(zoom * 100)}%</output>
            <button type="button" aria-label="Perbesar bagan" disabled={zoom >= 1.4 || isExportingPdf}
              onClick={() => setZoom(value => Math.min(1.4, Math.round((value + .1) * 10) / 10))}>+</button>
            <button type="button" disabled={isExportingPdf} onClick={() => setZoom(1)}>Reset</button>
          </div>}
          {/* Button Download Bagan PDF */}
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={isExportingPdf}
            className="mc-bracket-download w-full sm:w-auto justify-center inline-flex items-center gap-1.5 rounded-base border-2 border-black bg-[#FEF08A] px-3 py-1.5 font-heading text-[10px] sm:text-[11px] font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#FDE047] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed shrink-0"
            title="Download bagan pertandingan resmi sebagai file PDF"
          >
            {isExportingPdf ? (
              <>
                <Loader2 size={13} className="animate-spin text-black" />
                <span>Menyiapkan PDF...</span>
              </>
            ) : (
              <>
                <Download size={13} className="text-black" />
                <span>Unduh PDF Bagan</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* PDF Export Error Banner */}
      {pdfErrorMessage && (
        <div className="flex items-center justify-between gap-2 rounded-base border-2 border-black bg-[#FFD6E0] p-3 text-xs font-bold text-black shadow-[3px_3px_0px_0px_#000] animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <AlertTriangle size={16} className="text-red-600 shrink-0" />
            <span>Gagal mengunduh berkas PDF: {pdfErrorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setPdfErrorMessage(null)}
            className="border border-black bg-white p-1 hover:bg-gray-100 shadow-[1px_1px_0px_0px_#000] cursor-pointer"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {/* Champion Banner jika turnamen selesai dan ada juara */}
      {finalMatch && finalMatch.winnerName && (
        <div className="mc-bracket-winner flex items-center justify-between rounded-base border-3 border-black bg-[#D4F5C4] p-4 shadow-[4px_4px_0px_0px_#000]">
          <div className="flex items-center gap-3">
            <Trophy size={28} className="text-black shrink-0" />
            <div>
              <span className="font-heading text-xs font-black uppercase tracking-widest text-black/70">
                JUARA TURNAMEN
              </span>
              <h3 className="font-heading text-lg sm:text-2xl font-black text-black">
                🎉 {finalMatch.winnerName}
              </h3>
            </div>
          </div>
          <span className="rounded-base border-2 border-black bg-white px-3 py-1 font-heading text-xs font-black uppercase shadow-[2px_2px_0px_0px_#000] shrink-0">
            Pemenang Final
          </span>
        </div>
      )}

      {/* Petunjuk Geser Horizontal Khusus Mobile */}
      <div className="mc-bracket-hint sm:hidden flex items-center justify-between rounded-base border-2 border-black bg-[#FEF08A] px-3 py-1.5 shadow-[2px_2px_0px_0px_#000]">
        <span className="font-heading text-[10px] font-black uppercase text-black flex items-center gap-1">
          <span>👉</span> Geser ke samping untuk melihat babak lain
        </span>
        <span className="rounded-sm border border-black bg-white px-1.5 py-0.2 font-heading text-[9px] font-black text-black">
          {rounds.length} Babak
        </span>
      </div>

      {/* Bracket Tree Canvas */}
      <div role={tone ? 'region' : undefined} aria-label={tone ? 'Bagan yang dapat digeser' : undefined} tabIndex={tone ? 0 : undefined} className="mc-bracket-scroll rounded-base border-3 border-black bg-white p-3 sm:p-6 shadow-[4px_4px_0px_0px_#000] sm:shadow-[5px_5px_0px_0px_#000] overflow-x-auto bg-grid-pattern relative touch-pan-x overscroll-x-contain">
        <div
          ref={containerRef}
          style={tone ? { zoom } : undefined}
          className="relative flex items-stretch gap-12 w-max shrink-0 pb-4 pt-1"
        >
          {/* SVG Connector Layer (Garis Bagan Sistem Gugur) - Selalu Aktif */}
          {connectorLines.length > 0 && (
            <svg
              width={canvasSize.width > 0 ? canvasSize.width : undefined}
              height={canvasSize.height > 0 ? canvasSize.height : undefined}
              className="absolute top-0 left-0 pointer-events-none"
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: canvasSize.width > 0 ? `${canvasSize.width}px` : '100%',
                height: canvasSize.height > 0 ? `${canvasSize.height}px` : '100%',
                minWidth: canvasSize.width > 0 ? `${canvasSize.width}px` : '100%',
                minHeight: canvasSize.height > 0 ? `${canvasSize.height}px` : '100%',
                zIndex: 0,
                overflow: 'visible',
              }}
            >
              {connectorLines.map((line) => (
                <g key={line.id} data-selected={line.isSelected} data-third-place={line.isThirdPlace}>
                  {/* Garis Dasar Hitam Cabang Bagan */}
                  <path
                    d={line.basePath} className="mc-connector" pathLength={tone ? 1 : undefined}
                    fill="none"
                    stroke="#000000"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    shapeRendering="geometricPrecision"
                  />

                  {/* Highlight Jalur Hijau untuk Pemenang yang Lolos */}
                  {line.winnerPath && (
                    <path
                      d={line.winnerPath} className="mc-connector-winner" pathLength={tone ? 1 : undefined}
                      fill="none"
                      stroke="#16a34a"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      shapeRendering="geometricPrecision"
                    />
                  )}

                  {/* Simpul Titik Pertemuan Cabang (Junction Dot) */}
                  {line.junction && (
                    <circle
                      cx={line.junction.x}
                      cy={line.junction.y}
                      r={line.hasWinner ? 4.5 : 4}
                      shapeRendering="geometricPrecision"
                      className={
                        line.hasWinner
                          ? 'fill-[#86EFAC] stroke-black stroke-[2]'
                          : 'fill-[#FEF08A] stroke-black stroke-[2]'
                      }
                    />
                  )}
                </g>
              ))}
            </svg>
          )}

          {/* Kolom Babak Pertandingan */}
          {rounds.map((round) => {
            // Filter pool jika user memilih Pool A atau Pool B di round 1 & 2
            let displayMatches = round.matches
            if (activePool === 'POOL_A' && round.matches.length >= 2) {
              displayMatches = round.matches.slice(0, Math.ceil(round.matches.length / 2))
            } else if (activePool === 'POOL_B' && round.matches.length >= 2) {
              displayMatches = round.matches.slice(Math.floor(round.matches.length / 2))
            }

            // Pastikan urutan pertandingan teratur berdasarkan posisi
            displayMatches = displayMatches.slice().sort((a, b) => a.position - b.position)

            return (
              <div
                key={round.roundNumber}
                className="w-[240px] min-w-[240px] max-w-[240px] shrink-0 flex flex-col relative z-10"
              >
                {tone && <p className="mc-bracket-round">{round.roundName}</p>}
                <div className="flex-1 flex flex-col justify-around gap-6 py-2">
                  {displayMatches.map((match) => (
                    <MatchCard
                      key={match.matchNumber}
                      match={match}
                      onMatchClick={onMatchClick}
                      tone={tone}
                      selected={Boolean(selectedMatchId && match.id === selectedMatchId)}
                    />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/**
 * Komponen Kartu Pertandingan Individual (Match Node)
 */
function MatchCard({
  match,
  onMatchClick,
  tone,
  selected,
}: {
  tone?: 'rally'
  selected?: boolean
  match: BracketMatchDisplay
  onMatchClick?: (match: BracketMatchDisplay) => void
}) {
  const isFinal = match.roundName === 'Final'
  const isByeMatch = match.isBye
  const isClickable = Boolean(onMatchClick && !isByeMatch)

  // Susun label jadwal jika sudah ditentukan oleh panitia (misal: "Lap. 1 • 14:00 WIB" atau "14:00 WIB")
  let scheduleLabel: string | null = null
  if (match.courtNumber || match.scheduledTime) {
    const parts: string[] = []
    if (match.courtNumber) {
      parts.push(`Lap. ${match.courtNumber}`)
    }
    if (match.scheduledTime) {
      parts.push(`${match.scheduledTime} WIB`)
    }
    if (parts.length > 0) {
      scheduleLabel = parts.join(' • ')
    }
  }

  // Deteksi apakah pertandingan ini sudah memiliki skor (selesai, live, atau ada skor set)
  const hasScoresRecorded =
    !isByeMatch &&
    (match.status === 'COMPLETED' ||
      match.status === 'IN_PROGRESS' ||
      (match.homeSetsWon !== undefined && match.homeSetsWon > 0) ||
      (match.awaySetsWon !== undefined && match.awaySetsWon > 0) ||
      Boolean(match.winnerName) ||
      Boolean(match.isWinnerHome || match.isWinnerAway))

  return (
    <div
      data-match-number={match.matchNumber}
      data-selected={selected || undefined}
      data-round={match.round}
      data-position={match.position}
      onClick={isClickable && !tone ? () => onMatchClick?.(match) : undefined}
      title={isClickable && !tone ? `Klik untuk kelola jadwal / skor Match #${match.matchNumber}` : undefined}
      className={`relative w-full rounded-base border-2 border-black bg-white transition-all shadow-[3px_3px_0px_0px_#000] hover:shadow-[4px_4px_0px_0px_#000] ${
        isFinal ? 'ring-2 ring-black' : ''
      } ${
        isClickable
          ? tone ? 'cursor-pointer' : 'cursor-pointer hover:border-black hover:ring-2 hover:ring-black hover:scale-[1.01]'
          : ''
      }`}
    >
      {/* Match Header Tag */}
      <div className="mc-bracket-match-head flex h-[26px] items-center justify-between border-b-2 border-black bg-[#E8D5FF]/60 px-2.5">
        <span className="font-heading text-[10px] font-black uppercase text-black">
          {tone ? 'Laga #' : 'Match #'}{match.matchNumber}
        </span>
        {isByeMatch ? (
          <span className="rounded-sm border border-black bg-[#FFF3B0] px-1.5 py-0.2 font-heading text-[9px] font-black uppercase text-black">
            Lolos BYE
          </span>
        ) : match.status === 'COMPLETED' ? (
          <span className="rounded-sm border border-black bg-[#D4F5C4] px-1.5 py-0.2 font-heading text-[9px] font-black uppercase text-black">
            Selesai
          </span>
        ) : match.status === 'IN_PROGRESS' ? (
          <span className="rounded-sm border border-black bg-[#FFD6CC] px-1.5 py-0.2 font-heading text-[9px] font-black uppercase text-black animate-pulse">
            Live
          </span>
        ) : scheduleLabel ? (
          <span className="font-heading text-[9px] font-bold text-gray-700 uppercase truncate max-w-[120px]">
            {scheduleLabel}
          </span>
        ) : null}
      </div>

      {tone && isClickable && <button type="button" className="mc-bracket-match-button"
        aria-label={'Detail laga ' + match.matchNumber + ': ' + (match.homeTeamName ?? 'Tim belum ditentukan') + ' vs ' + (match.awayTeamName ?? 'Tim belum ditentukan')}
        aria-pressed={selected}
        onClick={() => onMatchClick?.(match)} />}
      {/* Home Team Row */}
      <TeamSlotRow
        teamName={match.homeTeamName}
        isWinner={match.isWinnerHome}
        setsWon={match.homeSetsWon}
        showScore={hasScoresRecorded}
        isBye={match.isBye && !match.homeTeamName}
      />

      <div className="border-t border-black/20" />

      {/* Away Team Row */}
      <TeamSlotRow
        teamName={match.awayTeamName}
        isWinner={match.isWinnerAway}
        setsWon={match.awaySetsWon}
        showScore={hasScoresRecorded}
        isBye={match.isBye && !match.awayTeamName}
      />
    </div>
  )
}

/**
 * Baris Peserta di dalam Match Card
 */
function TeamSlotRow({
  teamName,
  isWinner,
  setsWon,
  showScore,
  isBye,
}: {
  teamName: string | null
  region?: string | null
  isWinner?: boolean
  setsWon?: number
  showScore?: boolean
  isBye?: boolean
}) {
  if (isBye) {
    return (
      <div className="mc-bracket-team-row flex h-8 items-center justify-between px-2.5 bg-gray-50/70 text-gray-400">
        <span className="font-heading text-xs font-bold italic tracking-wide">
          — BYE (Lolos Langsung) —
        </span>
      </div>
    )
  }

  if (!teamName) {
    return (
      <div className="flex h-8 items-center px-2.5 bg-gray-50/40 select-none" />
    )
  }

  return (
    <div
      className={`mc-bracket-team-row flex h-8 items-center justify-between px-2.5 transition-colors ${
        isWinner
          ? 'bg-[#D4F5C4]/60 font-black text-black'
          : 'bg-white text-black font-semibold'
      }`}
    >
      <div className="min-w-0 pr-2">
        <p className="mc-bracket-team-name font-heading text-xs font-black truncate leading-tight">
          {teamName}
        </p>
      </div>

      {/* Sets Won Badge (Menampilkan skor menang maupun kalah, termasuk 0) */}
      {showScore && (
        <span
          className={`rounded-sm border-2 border-black px-1.5 py-0.5 font-heading text-[11px] font-black shrink-0 transition-all shadow-[1px_1px_0px_0px_#000] ${
            isWinner
              ? 'bg-black text-white'
              : 'bg-white text-black'
          }`}
        >
          {setsWon ?? 0}
        </span>
      )}
    </div>
  )
}
