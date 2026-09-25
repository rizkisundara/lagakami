// src/app/(admin)/admin/tournaments/[id]/edit/page.tsx
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

import { getTournamentById } from '@/services/tournament.service'
import { TournamentForm } from '@/features/tournaments/TournamentForm'

interface PageProps {
  params: Promise<{ id: string }>
}

export const metadata = {
  title: 'Edit Turnamen',
}

export default async function EditTournamentPage({ params }: PageProps) {
  const { id } = await params
  const tournament = await getTournamentById(id)

  if (!tournament) {
    notFound()
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Back button & Header */}
      <div>
        <Link
          href={`/admin/tournaments/${id}`}
          className="inline-flex items-center gap-2 font-body text-xs font-bold uppercase tracking-wider text-black hover:underline mb-2"
        >
          <ArrowLeft size={16} /> Kembali ke Detail Turnamen
        </Link>
        <h1 className="font-heading text-2xl sm:text-3xl font-black text-black">
          EDIT TURNAMEN
        </h1>
        <p className="font-body text-xs sm:text-sm text-gray-600">
          Ubah informasi, aturan skor, atau status turnamen {tournament.name}
        </p>
      </div>

      {/* Form */}
      <TournamentForm
        isEditing
        initialData={{
          id: tournament.id,
          name: tournament.name,
          slug: tournament.slug,
          logoUrl: tournament.logoUrl ?? '',
          category: tournament.category,
          sportType: tournament.sportType,
          location: tournament.location,
          venueName: tournament.venueName,
          startDate: tournament.startDate ? tournament.startDate.toISOString() : null,
          endDate: tournament.endDate ? tournament.endDate.toISOString() : null,
          organizerName: tournament.organizerName,
          organizerContact: tournament.organizerContact,
          courtCount: tournament.courtCount,
          registrationFee: Number(tournament.registrationFee),
          requirePaymentForDraw: tournament.requirePaymentForDraw,
          bestOf: tournament.bestOf,
          pointsPerSet: tournament.pointsPerSet,
          pointsFinalSet: tournament.pointsFinalSet,
          deuceEnabled: tournament.deuceEnabled,
          enableThirdPlace: tournament.enableThirdPlace,
          isPublished: tournament.isPublished,
          description: tournament.description,
        }}
      />
    </div>
  )
}
