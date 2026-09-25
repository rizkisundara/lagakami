// src/app/(admin)/admin/tournaments/new/page.tsx
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

import { TournamentForm } from '@/features/tournaments/TournamentForm'

export const metadata = {
  title: 'Buat Turnamen Baru',
}

export default function NewTournamentPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Back button & Header */}
      <div>
        <Link
          href="/admin/tournaments"
          className="inline-flex items-center gap-2 font-body text-xs font-bold uppercase tracking-wider text-black hover:underline mb-2"
        >
          <ArrowLeft size={16} /> Kembali ke Daftar Turnamen
        </Link>
        <h1 className="font-heading text-2xl sm:text-3xl font-black text-black">
          BUAT TURNAMEN BARU
        </h1>
        <p className="font-body text-xs sm:text-sm text-gray-600">
          Lengkapi formulir di bawah ini untuk membuat turnamen baru
        </p>
      </div>

      {/* Form */}
      <TournamentForm />
    </div>
  )
}
