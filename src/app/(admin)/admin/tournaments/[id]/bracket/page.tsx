// src/app/(admin)/admin/tournaments/[id]/bracket/page.tsx
import { redirect } from 'next/navigation'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function TournamentBracketRedirectPage({ params }: PageProps) {
  const { id } = await params
  redirect(`/admin/draw?tournamentId=${id}`)
}
