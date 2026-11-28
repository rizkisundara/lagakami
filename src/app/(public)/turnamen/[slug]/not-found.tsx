import Link from 'next/link'
import { ArrowLeft, Volleyball } from 'lucide-react'

export default function TournamentNotFound() {
  return (
    <section className="rally-wrap rally-not-found" aria-labelledby="tournament-not-found-title">
      <Volleyball size={34} aria-hidden="true" />
      <p className="rally-eyebrow">Turnamen tidak tersedia</p>
      <h1 id="tournament-not-found-title">Halaman ini tidak ditemukan.</h1>
      <p>Periksa kembali tautannya atau temukan turnamen voli lainnya.</p>
      <Link className="rally-button rally-primary" href="/turnamen"><ArrowLeft size={16} aria-hidden="true" /> Semua turnamen</Link>
    </section>
  )
}
