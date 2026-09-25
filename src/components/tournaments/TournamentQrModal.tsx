// src/components/tournaments/TournamentQrModal.tsx
'use client'

import { useState, useEffect, useRef } from 'react'
import QRCode from 'qrcode'
import { toPng } from 'html-to-image'
import {
  QrCode,
  Download,
  Copy,
  Check,
  Share2,
  X,
  ExternalLink,
  Printer,
  Sparkles,
  Trophy,
  Users,
  Loader2,
} from 'lucide-react'
import { Modal } from '@/components/ui/Modal'

interface TournamentQrModalProps {
  isOpen: boolean
  onClose: () => void
  tournamentName: string
  tournamentSlug: string
  sportType?: string
  category?: string
  logoUrl?: string | null
  initialTab?: 'bracket' | 'registration'
}

export function TournamentQrModal({
  isOpen,
  onClose,
  tournamentName,
  tournamentSlug,
  sportType = 'BOLA VOLI',
  category = 'UMUM',
  logoUrl,
  initialTab = 'bracket',
}: TournamentQrModalProps) {
  const [activeTab, setActiveTab] = useState<'bracket' | 'registration'>(initialTab)
  const [qrDataUrl, setQrDataUrl] = useState<string>('')
  const [copied, setCopied] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  const printCardRef = useRef<HTMLDivElement>(null)

  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  const bracketUrl = origin ? `${origin}/turnamen/${tournamentSlug}` : `/turnamen/${tournamentSlug}`
  const registrationUrl = origin
    ? `${origin}/turnamen/${tournamentSlug}/daftar`
    : `/turnamen/${tournamentSlug}/daftar`

  const targetUrl = activeTab === 'bracket' ? bracketUrl : registrationUrl


  useEffect(() => {
    if (!isOpen || !targetUrl) return

    QRCode.toDataURL(targetUrl, {
      width: 400,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'H',
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.error('Gagal generate QR Code:', err))
  }, [isOpen, targetUrl])

  if (!isOpen) return null

  function handleCopy() {
    navigator.clipboard.writeText(targetUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function handleDownloadPng() {
    if (!printCardRef.current) return
    setIsDownloading(true)
    try {
      // Tunggu raster elemen DOM stabil
      await new Promise((resolve) => setTimeout(resolve, 150))

      const dataUrl = await toPng(printCardRef.current, {
        pixelRatio: 3,
        cacheBust: true,
        backgroundColor: '#FFFBEB',
      })

      const link = document.createElement('a')
      link.download = `Poster-QR-${tournamentSlug}-${activeTab}.png`
      link.href = dataUrl
      link.click()
    } catch (err) {
      console.error('Gagal mengunduh poster PNG, menggunakan fallback QR:', err)
      if (qrDataUrl) {
        const link = document.createElement('a')
        link.download = `QR-${tournamentSlug}-${activeTab}.png`
        link.href = qrDataUrl
        link.click()
      }
    } finally {
      setIsDownloading(false)
    }
  }

  function handlePrint() {
    window.print()
  }

  const shareText =
    activeTab === 'bracket'
      ? `🏐 Pantau Bagan, Jadwal & Skor Resmi *${tournamentName}*:\n👉 ${targetUrl}`
      : `🏐 Formulir Pendaftaran Resmi *${tournamentName}*:\n👉 ${targetUrl}`

  const waShareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div
        className="relative w-full max-w-lg max-h-[94vh] sm:max-h-[90vh] flex flex-col rounded-base border-3 border-black bg-white shadow-[4px_4px_0px_0px_#000] sm:shadow-[8px_8px_0px_0px_#000] overflow-hidden my-auto animate-in zoom-in-95 duration-150 cursor-auto select-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header Modal — Selalu terlihat di atas & tidak terdorong keluar layar */}
        <div className="flex shrink-0 items-center justify-between border-b-3 border-black bg-white px-3 sm:px-5 py-3 z-10">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <div className="rounded-base border-2 border-black bg-[#E8D5FF] p-1.5 shadow-[2px_2px_0px_0px_#000] shrink-0">
              <QrCode size={18} className="text-black sm:size-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-heading text-sm sm:text-base font-black uppercase text-black leading-tight truncate">
                QR CODE RESMI TURNAMEN
              </h2>
              <p className="font-body text-[10px] sm:text-xs text-gray-600 font-medium truncate">
                Pindai kamera HP untuk akses instan tanpa aplikasi
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-base border-2 border-black bg-[#FFD6E0] p-1.5 sm:p-2 text-black hover:bg-[#ffbccb] transition-all shadow-[2px_2px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none cursor-pointer shrink-0 ml-2"
            aria-label="Tutup Modal"
            title="Tutup (Esc)"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        {/* Scrollable Body Modal — Konten dapat di-scroll lancar jika layar pendek */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-3.5 sm:space-y-4 overscroll-contain">

        {/* Tab Selector: Bagan vs Pendaftaran */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('bracket')}
            className={`flex items-center justify-center gap-1.5 rounded-base border-2 border-black py-2 px-2 sm:px-3 font-heading text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'bracket'
                ? 'bg-[#FEF08A] text-black shadow-[2px_2px_0px_0px_#000]'
                : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Trophy size={14} className="shrink-0" />
            <span className="truncate">Bagan & Skor</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('registration')}
            className={`flex items-center justify-center gap-1.5 rounded-base border-2 border-black py-2 px-2 sm:px-3 font-heading text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'registration'
                ? 'bg-[#D4F5C4] text-black shadow-[2px_2px_0px_0px_#000]'
                : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Users size={14} className="shrink-0" />
            <span className="truncate">Pendaftaran</span>
          </button>
        </div>

        {/* Printable/Display Poster Card */}
        <div
          ref={printCardRef}
          className="rounded-base border-3 border-black bg-[#FFFBEB] p-3.5 sm:p-6 text-center shadow-[4px_4px_0px_0px_#000] space-y-3.5 sm:space-y-4 print:border-none print:shadow-none"
        >
          {/* Tournament Branding */}
          <div className="flex flex-col items-center justify-center space-y-2 border-b-2 border-black pb-3">
            {logoUrl && (
              <div className="size-12 sm:size-14 rounded-base border-2 border-black bg-white p-1 overflow-hidden shadow-[2px_2px_0px_0px_#000]">
                <img
                  src={logoUrl}
                  alt={tournamentName}
                  crossOrigin="anonymous"
                  className="h-full w-full object-contain"
                />
              </div>
            )}
            <div className="text-center px-1">
              <h3 className="font-heading text-base sm:text-xl font-black text-black leading-snug uppercase break-words">
                {tournamentName}
              </h3>
              <p className="mt-1 inline-block rounded-xs border border-black bg-[#FEF08A] px-2 sm:px-2.5 py-0.5 font-heading text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-black">
                {sportType} • KATEGORI {category}
              </p>
            </div>
          </div>

          {/* QR Code Container */}
          <div className="inline-block rounded-base border-3 border-black bg-white p-2.5 sm:p-3.5 shadow-[3px_3px_0px_0px_#000] sm:shadow-[4px_4px_0px_0px_#000] max-w-full">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`QR Code ${tournamentName}`}
                className="size-48 sm:size-60 max-w-full object-contain mx-auto block"
              />
            ) : (
              <div className="size-48 sm:size-60 flex items-center justify-center font-body text-xs text-gray-400 font-bold">
                Membuat QR Code...
              </div>
            )}
          </div>

          {/* Subtitle / Caption & Readable URL */}
          <div className="space-y-1 pt-0.5 text-center">
            <div className="inline-flex items-center gap-1.5 rounded-sm border-2 border-black bg-[#D4F5C4] px-2.5 sm:px-3 py-1 font-heading text-[11px] sm:text-xs font-black uppercase text-black shadow-[1px_1px_0px_0px_#000] max-w-full">
              <Sparkles size={13} className="text-black shrink-0" />
              <span className="truncate">
                {activeTab === 'bracket'
                  ? 'Scan untuk Lihat Bagan & Skor'
                  : 'Scan untuk Pendaftaran Tim'}
              </span>
            </div>
            <p className="font-mono text-[11px] sm:text-xs font-bold text-gray-800 break-all select-all pt-1 max-w-sm mx-auto px-1">
              {targetUrl}
            </p>
          </div>
        </div>
        {/* End Print Card */}
      </div>
      {/* End Scrollable Body Modal */}

      {/* Sticky Action Footer Modal — Selalu dapat diakses di bagian bawah layar HP maupun Desktop */}
      <div className="shrink-0 border-t-3 border-black bg-gray-50 p-2.5 sm:p-4 space-y-2 sm:space-y-2.5 z-10">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={!qrDataUrl || isDownloading}
            className="min-h-[42px] sm:min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-base border-2 border-black bg-[#C8E6FF] px-2.5 sm:px-3 py-2 font-heading text-[11px] sm:text-xs font-black uppercase tracking-wider text-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#aadeff] hover:translate-x-[1px] hover:translate-y-[1px] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none cursor-pointer transition-all disabled:opacity-50"
          >
            {isDownloading ? (
              <>
                <Loader2 size={14} className="animate-spin text-black shrink-0" />{' '}
                <span className="truncate">Memproses...</span>
              </>
            ) : (
              <>
                <Download size={14} className="shrink-0" />{' '}
                <span className="truncate">Unduh Poster</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="min-h-[42px] sm:min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-base border-2 border-black bg-white px-2.5 sm:px-3 py-2 font-heading text-[11px] sm:text-xs font-black uppercase tracking-wider text-black shadow-[2px_2px_0px_0px_#000] hover:bg-gray-100 hover:translate-x-[1px] hover:translate-y-[1px] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none cursor-pointer transition-all"
          >
            <Printer size={14} className="shrink-0" />{' '}
            <span className="truncate">Cetak / Print</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className={`min-h-[40px] flex-1 inline-flex items-center justify-center gap-1.5 rounded-base border-2 border-black px-2.5 sm:px-3 py-2 font-heading text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              copied
                ? 'bg-[#D4F5C4] text-black shadow-none'
                : 'bg-white text-black shadow-[2px_2px_0px_0px_#000] hover:bg-gray-50 active:translate-x-[1px] active:translate-y-[1px]'
            }`}
          >
            {copied ? (
              <>
                <Check size={14} className="text-green-700 shrink-0" />{' '}
                <span className="truncate">Tersalin!</span>
              </>
            ) : (
              <>
                <Copy size={14} className="shrink-0" />{' '}
                <span className="truncate">Salin URL</span>
              </>
            )}
          </button>

          <a
            href={waShareUrl}
            target="_blank"
            rel="noreferrer"
            className="min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-base border-2 border-black bg-[#25D366] px-3 sm:px-4 py-2 font-heading text-[11px] sm:text-xs font-black uppercase tracking-wider text-white shadow-[2px_2px_0px_0px_#000] hover:bg-[#20bd5a] hover:translate-x-[1px] hover:translate-y-[1px] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none cursor-pointer transition-all"
          >
            <Share2 size={14} className="shrink-0" /> WhatsApp
          </a>

          <a
            href={targetUrl}
            target="_blank"
            rel="noreferrer"
            title="Buka Halaman"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-base border-2 border-black bg-white p-2 font-body text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] hover:bg-gray-50 hover:translate-x-[1px] hover:translate-y-[1px] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none cursor-pointer shrink-0"
          >
            <ExternalLink size={15} />
          </a>
        </div>
      </div>
      </div>
    </Modal>
  )
}
