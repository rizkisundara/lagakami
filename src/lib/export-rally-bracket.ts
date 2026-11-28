import { jsPDF } from 'jspdf'
import { bracketColors as colors, bracketSchedule, bracketStatus, type BracketCard, type BracketModel } from './rally-bracket'
import { generateSlug } from './utils'

export type BracketEdition = 'digital' | 'print'

export interface RallyBracketDocument {
  name: string
  sport: string
  category: string
  format: string
  participants: string[]
  totalTeams?: number
  totalByes?: number
  updatedAt?: string
  tournamentLogo?: string | null
  model: BracketModel
}

type Logo = { data: string; width: number; height: number }
type TextStyle = 'normal' | 'bold'
const pad = 32
const cardWidth = 222
const columnGap = 38
const cardGap = 14
const footerCredit = 'LAGAKAMI • A Product By Rizki Sundara'
const fonts = [
  ['Sora-Medium.ttf', 'normal'],
  ['Sora-ExtraBold.ttf', 'bold'],
] as const

async function loadFonts(pdf: jsPDF) {
  const files = await Promise.all(fonts.map(async ([file, weight]) => {
    const response = await fetch('/lagakami/fonts/' + file)
    if (!response.ok) throw new Error('Font bagan tidak dapat dimuat.')
    return { file, weight, data: new Uint8Array(await response.arrayBuffer()) }
  }))
  for (const { file, weight, data } of files) {
    let binary = ''
    for (let start = 0; start < data.length; start += 8192) {
      binary += String.fromCharCode(...data.subarray(start, start + 8192))
    }
    pdf.addFileToVFS(file, btoa(binary))
    pdf.addFont(file, 'Sora', weight)
  }
}

async function loadLogo(url: string): Promise<Logo> {
  const response = await fetch(url, { signal: AbortSignal.timeout(4500) })
  if (!response.ok) throw new Error('Logo tidak dapat dimuat.')
  const src = URL.createObjectURL(await response.blob())
  try {
    const image = new Image()
    image.src = src
    await image.decode()
    const canvas = document.createElement('canvas')
    const scale = 820 / Math.max(image.naturalWidth, image.naturalHeight)
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Logo tidak dapat dirender.')
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    return { data: canvas.toDataURL('image/png'), width: canvas.width, height: canvas.height }
  } finally {
    URL.revokeObjectURL(src)
  }
}

function timestamp(date: Date) {
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' }).format(date) + ' WIB'
}

export async function downloadRallyBracket(data: RallyBracketDocument, edition: BracketEdition) {
  const digital = edition === 'digital'
  const paper = digital ? colors.ink : colors.paper
  const surface = digital ? colors.digital : colors.paper
  const ink = digital ? colors.ivory : colors.ink
  const muted = digital ? colors.digitalMuted : colors.muted
  const lineColor = digital ? colors.digitalLine : colors.line
  const accent = digital ? colors.lime : colors.winner
  const pdf = new jsPDF({ unit: 'pt', compress: true, putOnlyUsedFonts: true })
  const [, brand, partner] = await Promise.all([
    loadFonts(pdf),
    loadLogo('/lagakami/logos/logo-horizontal-' + (digital ? 'dark' : 'light') + '.svg'),
    data.tournamentLogo ? loadLogo(data.tournamentLogo).catch(() => undefined) : Promise.resolve(undefined),
  ])

  function wrap(value: string, width: number, size: number, weight: TextStyle = 'normal'): string[] {
    pdf.setFont('Sora', weight).setFontSize(size)
    return pdf.splitTextToSize(value, width)
  }

  function measure(card: BracketCard, round: string) {
    const home = card.home ? wrap(card.home, cardWidth - 55, 10, 'bold') : []
    const away = card.away ? wrap(card.away, cardWidth - 55, 10, 'bold') : []
    const subround = card.label === round ? [] : wrap(card.label, cardWidth - 24, 8)
    const schedule = wrap(bracketSchedule(card), cardWidth - 24, 8).filter(Boolean)
    const homeHeight = Math.max(24, 13 * home.length + 10)
    const awayHeight = Math.max(24, 13 * away.length + 10)
    return { card, home, away, subround, schedule, homeHeight, awayHeight,
      height: 29 + subround.length * 13 + homeHeight + awayHeight + (schedule.length ? schedule.length * 11 + 10 : 8) }
  }

  const columns = data.model.rounds.map(round => ({ ...round, measured: round.cards.map(card => measure(card, round.label)) }))
  const boardWidth = columns.length * cardWidth + Math.max(0, columns.length - 1) * columnGap
  const width = Math.max(760, boardWidth + pad * 2)
  const title = wrap(data.name, width - 2 * pad - (partner ? 70 : 0), 29, 'bold')
  const headerHeight = 147 + title.length * 36
  const graphHeight = Math.max(150, ...columns.map(round =>
    round.measured.reduce((height, item) => height + item.height, 0) + (round.measured.length + 1) * cardGap))
  const graphX = (width - boardWidth) / 2
  const graphY = headerHeight + 32
  const rosterTop = graphY + graphHeight + 28
  const rosterColumns = Math.max(1, Math.floor((width - 2 * pad) / 205))
  const rosterWidth = (width - 2 * pad) / rosterColumns
  const roster = data.participants.map(name => wrap(name, rosterWidth - 22, 9))
  const rosterRows = Array.from({ length: Math.ceil(roster.length / rosterColumns) }, (_, index) =>
    roster.slice(index * rosterColumns, (index + 1) * rosterColumns))
  const rosterHeight = roster.length ? 33 + rosterRows.reduce((height, row) => height + Math.max(...row.map(item => item.length)) * 13 + 7, 0) : 0
  const height = rosterTop + rosterHeight + 46
  let scale = Math.min(1, 14000 / Math.max(width, height))
  pdf.addPage([width * scale, height * scale], width >= height ? 'landscape' : 'portrait')
  pdf.deletePage(1)
  pdf.setProperties({ title: 'Bagan Pertandingan - ' + data.name, author: 'LAGAKAMI', subject: data.format })
  pdf.setLanguage('id')

  const point = (value: number) => value * scale
  function text(value: string, x: number, y: number, size: number, color: string = ink, weight: TextStyle = 'normal', align: 'left' | 'right' = 'left') {
    pdf.setFont('Sora', weight).setFontSize(point(size)).setTextColor(color)
    pdf.text(value, point(x), point(y), { align })
  }
  function rect(x: number, y: number, w: number, h: number, fill: string) {
    pdf.setFillColor(fill).rect(point(x), point(y), point(w), point(h), 'F')
  }
  function divider(x: number, y: number, toX: number, toY: number, color: string = lineColor, size = .8) {
    pdf.setDrawColor(color).setLineWidth(point(size)).line(point(x), point(y), point(toX), point(toY))
  }
  function placeLogo(logo: Logo, x: number, y: number, maximumWidth: number, maximumHeight: number) {
    const ratio = Math.min(maximumWidth / logo.width, maximumHeight / logo.height)
    pdf.addImage(logo.data, 'PNG', point(x), point(y), point(logo.width * ratio), point(logo.height * ratio), undefined, 'FAST')
  }

  rect(0, 0, width, height, paper)
  rect(0, 0, width, digital ? 5 : 2, accent)
  placeLogo(brand, pad, 29, 150, 32)
  text(digital ? 'EDISI DIGITAL' : 'EDISI CETAK', width - pad, 47, 10, muted, 'bold', 'right')
  divider(pad, 72, width - pad, 72)
  text('BAGAN PERTANDINGAN', pad, 97, 11, accent, 'bold')
  title.forEach((part, index) => text(part, pad, 132 + index * 36, 29, ink, 'bold'))
  if (partner) placeLogo(partner, width - pad - 58, 86, 58, 58)
  const metaY = headerHeight - 29
  const header = [data.sport, data.category, data.format, (data.totalTeams ?? data.participants.length) + ' tim', columns.length + ' babak',
    data.totalByes ? data.totalByes + ' BYE' : null].filter(Boolean).join('  ·  ')
  text(header, pad, metaY, 10, muted)
  if (data.updatedAt) text('Pembaruan data ' + timestamp(new Date(data.updatedAt)), pad, metaY + 16, 8, muted)

  const coordinates = new Map<string, { x: number; y: number; h: number }>()
  columns.forEach((round, index) => {
    const x = graphX + index * (cardWidth + columnGap)
    const gap = (graphHeight - round.measured.reduce((sum, item) => sum + item.height, 0)) / (round.measured.length + 1)
    let y = graphY + gap
    round.measured.forEach(item => {
      coordinates.set(item.card.id, { x, y, h: item.height })
      y += item.height + gap
    })
    rect(x, headerHeight, cardWidth, 28, digital ? colors.digital : colors.ivory)
    text(round.label.toUpperCase(), x + 10, headerHeight + 18, 9, ink, 'bold')
    text(String(round.cards.length), x + cardWidth - 10, headerHeight + 18, 9, muted, 'normal', 'right')
  })

  for (const edge of data.model.edges) {
    const source = coordinates.get(edge.from)
    const target = coordinates.get(edge.to)
    if (!source || !target) continue
    const startX = source.x + cardWidth
    const endX = target.x
    const startY = source.y + source.h / 2
    const endY = target.y + target.h / 2
    const midX = (startX + endX) / 2
    const color = edge.advanced ? accent : digital ? '#74889B' : '#7A8996'
    pdf.setLineDashPattern(edge.kind === 'consolation' ? [point(3), point(3)] : [], 0)
    divider(startX, startY, midX, startY, color, edge.advanced ? 1.65 : 1)
    divider(midX, startY, midX, endY, color, edge.advanced ? 1.65 : 1)
    divider(midX, endY, endX, endY, color, edge.advanced ? 1.65 : 1)
  }
  pdf.setLineDashPattern([], 0)

  function drawMatch(item: ReturnType<typeof measure>, x: number, y: number) {
    const { card, home, away, homeHeight, awayHeight, subround, schedule } = item
    pdf.setFillColor(surface).setDrawColor(lineColor).setLineWidth(point(.85))
    pdf.roundedRect(point(x), point(y), point(cardWidth), point(item.height), point(9), point(9), 'FD')
    text('LAGA #' + card.number, x + 12, y + 18, 8, muted, 'bold')
    const statusColor = card.status === 'IN_PROGRESS' ? (digital ? '#FFB9BF' : '#9A1C2B') : muted
    text(bracketStatus[card.status], x + cardWidth - 12, y + 18, 8, statusColor, 'bold', 'right')
    subround.forEach((part, index) => text(part, x + 12, y + 29 + index * 13, 8, muted))
    let row = y + 29 + subround.length * 13
    for (const [side, names, score, rowHeight] of [
      ['home', home, card.homeScore, homeHeight], ['away', away, card.awayScore, awayHeight],
    ] as const) {
      const winner = card.winner === side
      if (winner) {
        rect(x + 1, row, cardWidth - 2, rowHeight, digital ? '#1D3025' : colors.winnerPaper)
        rect(x + 1, row, 3, rowHeight, accent)
      }
      names.forEach((name, index) => text(name, x + 12, row + 14 + index * 13, 10, ink, 'bold'))
      if (score != null) text(String(score), x + cardWidth - 12, row + 15, 12, winner ? accent : ink, 'bold', 'right')
      row += rowHeight
      if (side === 'home') divider(x + 10, row, x + cardWidth - 10, row)
    }
    schedule.forEach((part, index) => text(part, x + 12, row + 13 + index * 11, 8, muted))
  }
  for (const round of columns) for (const item of round.measured) {
    const position = coordinates.get(item.card.id)!
    drawMatch(item, position.x, position.y)
  }

  if (roster.length) {
    divider(pad, rosterTop - 8, width - pad, rosterTop - 8)
    text('DAFTAR PESERTA', pad, rosterTop + 11, 10, accent, 'bold')
    let rowY = rosterTop + 33
    rosterRows.forEach(row => {
      row.forEach((name, column) => name.forEach((part, index) => text(part, pad + column * rosterWidth, rowY + index * 13, 9)))
      rowY += Math.max(...row.map(item => item.length)) * 13 + 7
    })
  }
  divider(pad, height - 34, width - pad, height - 34)
  text('Diunduh ' + timestamp(new Date()), pad, height - 17, 8, muted)
  text(footerCredit, width - pad, height - 17, 8, muted, 'bold', 'right')

  if (!digital && (width > 1191 || height > 842)) {
    scale = 1
    const a4Width = 595.28
    const a4Height = 841.89
    const ids = new Map(columns.flatMap(round => round.cards.map(card => [card.id, card.number])))
    const left = (a4Width - 2 * cardWidth - columnGap) / 2
    const pageTitle = wrap(data.name, a4Width - 2 * pad, 17, 'bold')
    const startY = 117 + Math.max(0, pageTitle.length - 1) * 23
    for (const round of columns) {
      let y = a4Height
      for (let index = 0; index < round.measured.length; index += 2) {
        const row = round.measured.slice(index, index + 2)
        const rowHeight = Math.max(...row.map(item => item.height)) + 49
        if (y + rowHeight > a4Height - 36) {
          pdf.addPage('a4', 'portrait')
          placeLogo(brand, pad, 24, 104, 26)
          text('RINCIAN CETAK', a4Width - pad, 39, 9, muted, 'bold', 'right')
          pageTitle.forEach((part, line) => text(part, pad, 65 + line * 23, 17, ink, 'bold'))
          text(round.label, pad, startY - 23, 10, accent, 'bold')
          divider(pad, startY - 12, a4Width - pad, startY - 12)
          divider(pad, a4Height - 35, a4Width - pad, a4Height - 35)
          text(footerCredit, pad, a4Height - 20, 8, muted)
          text('Halaman ' + pdf.getNumberOfPages(), a4Width - pad, a4Height - 20, 8, muted, 'bold', 'right')
          y = startY
        }
        row.forEach((item, column) => {
          const x = left + column * (cardWidth + columnGap)
          drawMatch(item, x, y)
          data.model.edges.filter(edge => edge.from === item.card.id).forEach((edge, line) => {
            text((edge.kind === 'winner' ? 'Pemenang' : 'Tim kalah') + ' ke laga #' + ids.get(edge.to),
              x + 3, y + item.height + 13 + line * 11, 8, muted)
          })
        })
        y += rowHeight
      }
    }
  }
  pdf.save((generateSlug(data.name) || 'turnamen') + '-bagan-' + edition + '-lagakami.pdf')
}
