'use client'

import Link from 'next/link'
import './match-center.css'

export default function TournamentDetailError({ retry }: { retry: () => void }) {
  return (
    <div className="mc">
      <div className="mc-wrap mc-content">
        <section className="mc-card mc-stack">
          <h2>Detail turnamen belum dapat dimuat</h2>
          <p className="mc-muted">Coba muat ulang dalam beberapa saat.</p>
          <div className="mc-actions">
            <button type="button" className="rally-button rally-primary" onClick={retry}>Coba lagi</button>
            <Link className="rally-button" href="/turnamen">Semua turnamen</Link>
          </div>
        </section>
      </div>
    </div>
  )
}
