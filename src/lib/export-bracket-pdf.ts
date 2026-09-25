// src/lib/export-bracket-pdf.ts
import jsPDF, { jsPDFOptions } from 'jspdf'
import { toPng } from 'html-to-image'
import { generateSlug } from './utils'

export interface ExportBracketPdfOptions {
  /** Elemen DOM container bagan yang akan di-capture */
  element: HTMLElement
  /** Nama turnamen */
  tournamentName?: string
  /** URL logo turnamen (jika ada) */
  tournamentLogoUrl?: string | null
  /** Cabang olahraga (opsional) */
  sportType?: string | null
  /** Kategori turnamen (opsional) */
  category?: string | null
  /** Jumlah tim peserta */
  totalTeams?: number
  /** Jumlah babak pertandingan */
  totalRounds?: number
  /** Jumlah BYE */
  totalByes?: number
}

/**
 * Memuat gambar dari URL dan mengonversinya menjadi data Base64 PNG menggunakan HTML5 Canvas.
 * Dirancang aman tanpa melempar exception agar ekspor PDF tidak pernah terhenti karena kegagalan aset gambar.
 */
async function loadBase64Image(
  url: string,
  timeoutMs = 4000
): Promise<{ dataUrl: string; width: number; height: number } | null> {
  if (!url || typeof window === 'undefined') return null

  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      resolve(null)
    }, timeoutMs)

    const img = new Image()
    img.crossOrigin = 'anonymous'

    img.onload = () => {
      clearTimeout(timer)
      try {
        const canvas = document.createElement('canvas')
        const width = img.naturalWidth || img.width || 120
        const height = img.naturalHeight || img.height || 120
        canvas.width = width
        canvas.height = height

        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(null)
          return
        }

        ctx.drawImage(img, 0, 0)
        const dataUrl = canvas.toDataURL('image/png')
        resolve({ dataUrl, width, height })
      } catch (err) {
        // Fallback jika canvas ter-taint karena CORS eksternal
        console.warn('Canvas toDataURL CORS restriction:', err)
        resolve(null)
      }
    }

    img.onerror = () => {
      clearTimeout(timer)
      // Coba sekali lagi tanpa crossOrigin jika gagal di browser tertentu
      const fallbackImg = new Image()
      fallbackImg.onload = () => {
        try {
          const canvas = document.createElement('canvas')
          canvas.width = fallbackImg.naturalWidth || fallbackImg.width || 120
          canvas.height = fallbackImg.naturalHeight || fallbackImg.height || 120
          const ctx = canvas.getContext('2d')
          if (!ctx) {
            resolve(null)
            return
          }
          ctx.drawImage(fallbackImg, 0, 0)
          resolve({
            dataUrl: canvas.toDataURL('image/png'),
            width: canvas.width,
            height: canvas.height,
          })
        } catch {
          resolve(null)
        }
      }
      fallbackImg.onerror = () => resolve(null)
      fallbackImg.src = url
    }

    img.src = url
  })
}

/**
 * Menggambar kotak berestetika Neo-Brutalism dengan bayangan offset hitam padat khas LAGAKAMI
 */
function drawNeobrutalistRect(
  doc: jsPDF,
  x: number,
  y: number,
  w: number,
  h: number,
  fillRgb: [number, number, number],
  shadowOffset = 1.0,
  strokeWidth = 0.6
) {
  // 1. Bayangan Hitam Pekat (Drop Shadow)
  if (shadowOffset > 0) {
    doc.setFillColor(0, 0, 0)
    doc.rect(x + shadowOffset, y + shadowOffset, w, h, 'F')
  }

  // 2. Kotak Utama dengan Fill Warna & Border Hitam Tebal
  doc.setFillColor(fillRgb[0], fillRgb[1], fillRgb[2])
  doc.setDrawColor(0, 0, 0)
  doc.setLineWidth(strokeWidth)
  doc.rect(x, y, w, h, 'FD')
}

/**
 * Memotong teks agar pas di dalam lebar maksimum yang tersedia pada canvas jsPDF
 */
function fitText(doc: jsPDF, text: string, maxWidth: number): string {
  if (doc.getTextWidth(text) <= maxWidth) return text
  let truncated = text
  while (truncated.length > 3 && doc.getTextWidth(truncated + '...') > maxWidth) {
    truncated = truncated.slice(0, -1)
  }
  return truncated + '...'
}

/**
 * Mengambil tangkapan visual bagan pertandingan (termasuk garis cabang SVG)
 * dan mengonversinya menjadi dokumen PDF beresolusi tinggi dengan layout Neo-Brutalism resmi.
 */
export async function exportBracketToPdf({
  element,
  tournamentName = 'Turnamen',
  tournamentLogoUrl,
  totalTeams,
  totalRounds,
  totalByes,
}: ExportBracketPdfOptions): Promise<void> {
  if (!element) {
    throw new Error('Elemen bagan tidak ditemukan untuk diexport.')
  }

  // 1. Simpan posisi scroll pengguna sebelum capture
  const parentScrollEl = element.parentElement
  const originalScrollLeft = parentScrollEl?.scrollLeft ?? 0
  const originalScrollTop = parentScrollEl?.scrollTop ?? 0

  // Kembalikan sementara ke scroll 0 agar render koordinat visual sempurna
  if (parentScrollEl) {
    parentScrollEl.scrollLeft = 0
    parentScrollEl.scrollTop = 0
  }

  // Beri jeda agar layout DOM & SVG stabil
  await new Promise((resolve) => setTimeout(resolve, 150))

  try {
    const fullWidth = Math.max(element.scrollWidth, element.offsetWidth)
    const fullHeight = Math.max(element.scrollHeight, element.offsetHeight)

    // 2. Render elemen bagan ke PNG menggunakan html-to-image (resolusi 2x)
    const [bracketImgData, lagakamiLogo, tournamentLogo] = await Promise.all([
      toPng(element, {
        backgroundColor: '#FFFFFF',
        pixelRatio: 2,
        cacheBust: true,
        width: fullWidth,
        height: fullHeight,
        style: {
          transform: 'none',
          width: `${fullWidth}px`,
          height: `${fullHeight}px`,
        },
      }),
      // Muat logo LAGAKAMI resmi
      loadBase64Image('/images/logo-lagakami.png'),
      // Muat logo turnamen jika ada
      tournamentLogoUrl ? loadBase64Image(tournamentLogoUrl) : Promise.resolve(null),
    ])

    // Validasi dimensi gambar bagan asli
    const img = new Image()
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve()
      img.onerror = () => reject(new Error('Gagal merasterisasi visual bagan turnamen.'))
      img.src = bracketImgData
    })

    const imgWidth = img.naturalWidth || fullWidth
    const imgHeight = img.naturalHeight || fullHeight

    // 3. Tentukan ukuran halaman PDF (A4 untuk <= 16 tim, A3 untuk > 16 tim)
    // Bagan turnamen secara alami menyebar ke samping, orientasi LANDSCAPE sangat ideal
    const isLargeTournament = (totalTeams && totalTeams > 16) || (totalRounds && totalRounds >= 5)
    const format: 'a3' | 'a4' = isLargeTournament ? 'a3' : 'a4'
    const orientation: 'landscape' | 'portrait' =
      imgHeight > imgWidth * 1.35 ? 'portrait' : 'landscape'

    // Inisialisasi jsPDF
    type JsPdfConstructor = new (options?: jsPDFOptions) => jsPDF
    const pdfModule = jsPDF as unknown as {
      jsPDF?: JsPdfConstructor
      default?: JsPdfConstructor
    }
    const PDFConstructor: JsPdfConstructor =
      pdfModule.jsPDF || pdfModule.default || (jsPDF as unknown as JsPdfConstructor)

    const doc = new PDFConstructor({
      orientation,
      unit: 'mm',
      format,
      compress: true,
    })

    // Atur metadata PDF (Properties)
    doc.setProperties({
      title: `Bagan Pertandingan Resmi - ${tournamentName}`,
      subject: 'Official Tournament Bracket Document',
      author: 'LAGAKAMI Platform',
      creator: 'LAGAKAMI Tournament Engine',
      keywords: 'tournament, bracket, volleyball, lagakami',
    })

    const pageWidth = doc.internal.pageSize.getWidth()
    const pageHeight = doc.internal.pageSize.getHeight()

    const margin = isLargeTournament ? 12 : 9
    const bannerHeight = isLargeTournament ? 30 : 25
    const spacingUnderHeader = isLargeTournament ? 6 : 4
    const footerSpacing = isLargeTournament ? 12 : 9

    const usableWidth = pageWidth - margin * 2
    const usableHeight =
      pageHeight - margin - bannerHeight - spacingUnderHeader - footerSpacing

    // ==========================================
    // 4. HEADER BANNER NEO-BRUTALISM (SOFT SKY BLUE DASHBOARD)
    // ==========================================

    // Kotak Banner Utama Warna Soft Sky Blue khas Dashboard (#C8E6FF)
    drawNeobrutalistRect(
      doc,
      margin,
      margin,
      usableWidth,
      bannerHeight,
      [200, 230, 255], // #C8E6FF (Soft Pastel Sky Blue)
      1.5,
      0.7
    )

    // A. SISI KIRI: KOTAK LOGO TURNAMEN
    const logoBoxSize = bannerHeight - 6
    const logoBoxX = margin + 3
    const logoBoxY = margin + 3

    drawNeobrutalistRect(
      doc,
      logoBoxX,
      logoBoxY,
      logoBoxSize,
      logoBoxSize,
      [255, 255, 255],
      1.0,
      0.5
    )

    if (tournamentLogo) {
      // Masukkan logo turnamen dengan aspect ratio presisi
      const logoRatio = tournamentLogo.width / tournamentLogo.height
      let drawW = logoBoxSize - 3
      let drawH = drawW / logoRatio
      if (drawH > logoBoxSize - 3) {
        drawH = logoBoxSize - 3
        drawW = drawH * logoRatio
      }
      const drawX = logoBoxX + (logoBoxSize - drawW) / 2
      const drawY = logoBoxY + (logoBoxSize - drawH) / 2
      doc.addImage(tournamentLogo.dataUrl, 'PNG', drawX, drawY, drawW, drawH, undefined, 'FAST')
    } else {
      // Placeholder Inisial Turnamen
      doc.setFillColor(255, 255, 255)
      doc.rect(logoBoxX + 1.5, logoBoxY + 1.5, logoBoxSize - 3, logoBoxSize - 3, 'F')
      doc.setDrawColor(0, 0, 0)
      doc.setLineWidth(0.4)
      doc.rect(logoBoxX + 1.5, logoBoxY + 1.5, logoBoxSize - 3, logoBoxSize - 3, 'S')

      const initials =
        tournamentName
          .split(' ')
          .map((w) => w[0])
          .filter(Boolean)
          .slice(0, 2)
          .join('')
          .toUpperCase() || 'TN'

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(isLargeTournament ? 13 : 10)
      doc.setTextColor(0, 0, 0)
      doc.text(
        initials,
        logoBoxX + logoBoxSize / 2,
        logoBoxY + logoBoxSize / 2 + (isLargeTournament ? 2.5 : 2),
        { align: 'center' }
      )

      doc.setFontSize(isLargeTournament ? 5.5 : 4.5)
      doc.text(
        'TURNAMEN',
        logoBoxX + logoBoxSize / 2,
        logoBoxY + logoBoxSize - 1.8,
        { align: 'center' }
      )
    }

    // B. SISI KANAN: LOGO LAGAKAMI MENTAH TANPA BADGE & TANPA TEKS
    // Dikecilkan agar proporsional dan manis di atas header biru
    const maxLkW = isLargeTournament ? 40 : 31
    const maxLkH = bannerHeight - 7
    let lkW = maxLkW
    let lkH = maxLkH
    let lkX = pageWidth - margin - lkW - 4
    let lkY = margin + (bannerHeight - lkH) / 2

    if (lagakamiLogo) {
      const lkRatio = lagakamiLogo.width / lagakamiLogo.height
      lkW = maxLkW
      lkH = lkW / lkRatio
      if (lkH > maxLkH) {
        lkH = maxLkH
        lkW = lkH * lkRatio
      }
      lkX = pageWidth - margin - lkW - 4
      lkY = margin + (bannerHeight - lkH) / 2
      doc.addImage(lagakamiLogo.dataUrl, 'PNG', lkX, lkY, lkW, lkH, undefined, 'FAST')
    } else {
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(isLargeTournament ? 13 : 11)
      doc.setTextColor(0, 0, 0)
      doc.text('LAGAKAMI', pageWidth - margin - 6, margin + bannerHeight / 2 + 3, {
        align: 'right',
      })
    }

    // C. BAGIAN TENGAH: NAMA TURNAMEN & SUBTITLE LENGKAP
    const middleX = logoBoxX + logoBoxSize + 4
    const middleMaxW = lkX - 4 - middleX

    // 1. Judul Besar Nama Turnamen (Center vertikal di dalam banner)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(isLargeTournament ? 17 : 14)
    doc.setTextColor(0, 0, 0)
    const titleText = fitText(doc, tournamentName.toUpperCase(), middleMaxW)
    doc.text(
      titleText,
      middleX,
      margin + bannerHeight / 2 + (isLargeTournament ? 2.5 : 2.0)
    )

    // ==========================================
    // 5. VISUAL BAGAN UTAMA (CANVAS IMAGE)
    // ==========================================

    const imgRatio = imgWidth / imgHeight
    let renderWidth = usableWidth
    let renderHeight = usableWidth / imgRatio

    if (renderHeight > usableHeight) {
      renderHeight = usableHeight
      renderWidth = usableHeight * imgRatio
    }

    // Posisikan bagan di tengah area yang tersedia
    const posX = margin + (usableWidth - renderWidth) / 2
    const posY = margin + bannerHeight + spacingUnderHeader + (usableHeight - renderHeight) / 2

    // Render visual bagan beresolusi tinggi
    doc.addImage(bracketImgData, 'PNG', posX, posY, renderWidth, renderHeight, undefined, 'FAST')

    // ==========================================
    // 6. FOOTNOTE / FOOTER BERSIH (TANPA BADGE / TANPA BORDER)
    // ==========================================

    const now = new Date()
    const dateFormatted = now.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
    const timeFormatted = now.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    })

    // Posisi footer aman dari tepi bawah kertas (tidak terpotong)
    const footerY = pageHeight - (isLargeTournament ? 6.5 : 5.0)

    // Sisi Kiri: Teks Pencetakan Otomatis (Abu-abu Gelap Kontras)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(isLargeTournament ? 7.8 : 6.8)
    doc.setTextColor(75, 85, 99) // Warna abu-abu gelap (#4B5563) terbaca jelas
    doc.text(
      `Dicetak otomatis ${dateFormatted} (${timeFormatted} WIB) melalui platform Manajemen Turnamen LAGAKAMI`,
      margin,
      footerY
    )

    // 7. Simpan File PDF
    const filename = `${generateSlug(tournamentName || 'bagan-turnamen')}-bagan-resmi-lagakami.pdf`
    doc.save(filename)
  } finally {
    // Kembalikan posisi scroll pengguna seperti semula
    if (parentScrollEl) {
      parentScrollEl.scrollLeft = originalScrollLeft
      parentScrollEl.scrollTop = originalScrollTop
    }
  }
}
