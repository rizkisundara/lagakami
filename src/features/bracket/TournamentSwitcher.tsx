// src/features/bracket/TournamentSwitcher.tsx
'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Trophy, Loader2 } from 'lucide-react'

interface TournamentOption {
  id: string
  name: string
  sportType: string
}

interface TournamentSwitcherProps {
  tournaments: TournamentOption[]
  currentTournamentId: string
  basePath?: string
}

export function TournamentSwitcher({
  tournaments,
  currentTournamentId,
  basePath = '/admin/draw',
}: TournamentSwitcherProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
      <span className="font-heading text-xs font-black uppercase text-black shrink-0 flex items-center gap-1.5">
        <Trophy size={16} /> Ganti Turnamen:
      </span>
      <div className="relative w-full sm:w-auto">
        <select
          disabled={isPending}
          value={currentTournamentId}
          onChange={(e) => {
            const nextId = e.target.value
            startTransition(() => {
              router.push(`${basePath}?tournamentId=${nextId}`)
            })
          }}
          className="w-full sm:w-auto min-w-[240px] rounded-base border-2 border-black bg-white px-3 py-2 pr-9 font-heading text-xs font-black text-black shadow-[2px_2px_0px_0px_#000] focus:outline-none cursor-pointer hover:bg-gray-50 transition-colors disabled:opacity-60"
        >
          {tournaments.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name} ({t.sportType})
            </option>
          ))}
        </select>
        {isPending && (
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
            <Loader2 size={16} className="animate-spin text-black" />
          </div>
        )}
      </div>
    </div>
  )
}

