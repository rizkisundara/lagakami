'use client'

import { useEffect, useState, useSyncExternalStore, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { RefreshCw } from 'lucide-react'

const subscribeOnline = (notify: () => void) => {
  window.addEventListener('online', notify)
  window.addEventListener('offline', notify)
  return () => {
    window.removeEventListener('online', notify)
    window.removeEventListener('offline', notify)
  }
}
const getOnline = () => navigator.onLine
const getServerOnline = () => true

export function PublicDataFreshness({ updatedAt, enabled = true, failed = false, timestampLabel = 'Perubahan data terakhir' }: { updatedAt?: string; enabled?: boolean; failed?: boolean; timestampLabel?: string }) {
  const router = useRouter()
  const online = useSyncExternalStore(subscribeOnline, getOnline, getServerOnline)
  const [now, setNow] = useState(0)
  const [isPending, startTransition] = useTransition()

  function refresh() {
    if (online && !isPending) startTransition(() => router.refresh())
  }

  useEffect(() => {
    const initialClock = window.setTimeout(() => setNow(Date.now()), 0)
    if (!enabled) return () => window.clearTimeout(initialClock)
    const refreshWhenAvailable = () => {
      if (document.visibilityState === 'visible' && navigator.onLine) startTransition(() => router.refresh())
    }
    const timer = window.setInterval(refreshWhenAvailable, 30_000)
    document.addEventListener('visibilitychange', refreshWhenAvailable)
    window.addEventListener('online', refreshWhenAvailable)
    const clock = window.setInterval(() => setNow(Date.now()), 15_000)
    return () => {
      window.clearTimeout(initialClock)
      window.clearInterval(timer)
      window.clearInterval(clock)
      document.removeEventListener('visibilitychange', refreshWhenAvailable)
      window.removeEventListener('online', refreshWhenAvailable)
    }
  }, [enabled, router])

  const time = updatedAt ? Date.parse(updatedAt) : NaN
  const stale = now > 0 && Number.isFinite(time) && now - time > 120_000
  const displayTime = Number.isFinite(time)
    ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(time)
    : null

  return (
    <div className="mc-data-freshness" role="status" aria-live="polite" data-state={!online ? 'offline' : stale ? 'stale' : 'online'}>
      <span>{failed ? 'Data pertandingan belum dapat dimuat.'
        : !online ? 'Koneksi terputus. Data yang terlihat mungkin tertunda.'
        : isPending ? 'Meminta pembaruan data pertandingan…'
          : stale ? 'Data laga terakhir berubah lebih dari dua menit lalu.' : 'Koneksi tersedia.'}</span>
      {displayTime && <time dateTime={updatedAt}>{timestampLabel} {displayTime}</time>}
      {enabled && <button type="button" onClick={refresh} disabled={!online || isPending} aria-label="Muat ulang data pertandingan">
        <RefreshCw size={15} aria-hidden="true" /> Muat ulang
      </button>}
    </div>
  )
}
