'use client'

import { useEffect, useRef, useState } from 'react'
import { Copy, Download, ExternalLink, Printer, Share2 } from 'lucide-react'
import { MatchCenterDialog } from './MatchCenterDialog'

type Target = 'tournament' | 'bracket' | 'registration'
const labels: Record<Target, string> = { tournament: 'Turnamen', bracket: 'Bagan', registration: 'Pendaftaran' }

export function MatchCenterShare({ tournamentSlug, tournamentName, rounds, registrationHref, initialTarget, onClose }: {
  tournamentSlug: string
  tournamentName: string
  rounds: readonly unknown[]
  registrationHref: string | null
  initialTarget: Target
  onClose: () => void
}) {
  const [target, setTarget] = useState<Target>(initialTarget)
  const [qr, setQr] = useState<{ url: string; image: string }>()
  const [feedback, setFeedback] = useState('')
  const [downloading, setDownloading] = useState(false)
  const poster = useRef<HTMLDivElement>(null)
  const publicPath = '/turnamen/' + tournamentSlug
  const path = target === 'registration' ? publicPath + '/daftar' : target === 'bracket' ? publicPath + '#bagan' : publicPath
  const url = new URL(path, window.location.origin).href
  const image = qr?.url === url ? qr.image : undefined
  const available: Target[] = ['tournament', ...(rounds.length ? ['bracket' as const] : []), 'registration']

  useEffect(() => {
    let current = true
    import('qrcode').then(({ default: QRCode }) => QRCode.toDataURL(url, { width: 480, margin: 4, color: { dark: '#000000', light: '#ffffff' }, errorCorrectionLevel: 'M' }))
      .then(result => { if (current) setQr({ url, image: result }) })
      .catch(() => { if (current) setFeedback('QR gagal dibuat. Gunakan tautan langsung.') })
    return () => { current = false }
  }, [url])

  function download(data: string, prefix: string) {
    const link = document.createElement('a')
    link.href = data
    link.download = prefix + '-' + tournamentSlug + '-' + target + '.png'
    link.click()
  }

  async function downloadPoster() {
    if (!poster.current || !image) return
    setDownloading(true)
    try {
      const { toPng } = await import('html-to-image')
      download(await toPng(poster.current, { pixelRatio: 2, backgroundColor: '#ffffff' }), 'Poster-QR')
    } catch {
      download(image, 'QR')
      setFeedback('Poster tidak tersedia. Gambar QR diunduh.')
    } finally {
      setDownloading(false)
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setFeedback('Tautan disalin.')
    } catch {
      setFeedback('Penyalinan otomatis tidak tersedia. Salin alamat dari kolom tautan.')
    }
  }

  return (
    <MatchCenterDialog title={target === 'bracket' ? 'Bagikan bagan' : 'Bagikan turnamen'} onClose={onClose} print>
      <div className="mc-share-content">
        <div className="mc-share-targets" aria-label="Tujuan QR">
          {available.map(item => (
            <button key={item} type="button" aria-pressed={target === item}
              onClick={() => { setTarget(item); setFeedback('') }}>{labels[item]}</button>
          ))}
        </div>
        <div ref={poster} className="mc-share-poster">
          <div className="mc-share-brand">
            {/* Logo Liga Module resmi untuk poster yang diunduh dan dicetak. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/lagakami/logos/logo-horizontal-dark.svg" alt="LAGAKAMI" width={164} height={32} />
            <span>Satu Arena. Semua Laga.</span>
          </div>
          <strong>{tournamentName}</strong>
          <p>{target === 'registration' && !registrationHref ? 'Pendaftaran ditutup' : labels[target]}</p>
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} width={208} height={208} alt={'QR ' + labels[target]} />
          ) : <p className="mc-share-placeholder">{feedback || 'Membuat QR…'}</p>}
          <small>{url}</small>
        </div>
        <label className="mc-share-url"><span className="sr-only">Tautan yang dibagikan</span><input readOnly value={url} onFocus={event => event.currentTarget.select()} /></label>
        <div className="mc-share-actions">
          <button className="rally-button rally-primary" type="button" onClick={copy}><Copy size={16} aria-hidden /> Salin tautan</button>
          <button className="rally-button" type="button" disabled={!image} onClick={() => { if (image) download(image, 'QR') }}><Download size={16} aria-hidden /> Unduh QR</button>
          <button className="rally-button" type="button" disabled={!image || downloading} onClick={downloadPoster}><Download size={16} aria-hidden />{downloading ? 'Memproses…' : 'Unduh poster'}</button>
          <button className="rally-button" type="button" disabled={!image} onClick={() => window.print()}><Printer size={16} aria-hidden /> Cetak</button>
          <a className="rally-button" href={url} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} aria-hidden /> Buka tautan</a>
          <a className="rally-button" href={'https://api.whatsapp.com/send?text=' + encodeURIComponent(tournamentName + ' · ' + url)}
            target="_blank" rel="noopener noreferrer"><Share2 size={16} aria-hidden /> WhatsApp</a>
        </div>
        {feedback && <p role="status" className="mc-muted">{feedback}</p>}
      </div>
    </MatchCenterDialog>
  )
}
