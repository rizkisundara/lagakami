// src/app/(admin)/admin/tournaments/[id]/matches/page.tsx
import { redirect } from 'next/navigation'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function TournamentMatchesRedirectPage({ params }: PageProps) {
  const { id } = await params
  redirect(`/admin/matches?tournamentId=${id}`)
}
