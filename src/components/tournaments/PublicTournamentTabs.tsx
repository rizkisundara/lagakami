// src/components/tournaments/PublicTournamentTabs.tsx
'use client'

import React, { useState } from 'react'
import { Trophy, Calendar, Users, QrCode, LayoutGrid, Share2 } from 'lucide-react'
import { TournamentQrModal } from '@/components/tournaments/TournamentQrModal'

interface PublicTournamentTabsProps {
  tournamentName: string
  tournamentSlug: string
  sportType: string
  category: string
  logoUrl?: string | null
  hasBracket: boolean
  matchesCount: number
  teamsCount: number
  bracketSection: React.ReactNode
  matchesSection: React.ReactNode
  teamsSection: React.ReactNode
}

type TabType = 'all' | 'bracket' | 'matches' | 'teams'

export function PublicTournamentTabs({
  tournamentName,
  tournamentSlug,
  sportType,
  category,
  logoUrl,
  hasBracket,
  matchesCount,
  teamsCount,
  bracketSection,
  matchesSection,
  teamsSection,
}: PublicTournamentTabsProps) {
  const [activeTab, setActiveTab] = useState<TabType>('all')
  const [showQrModal, setShowQrModal] = useState(false)
  const [qrInitialTab, setQrInitialTab] = useState<'bracket' | 'registration'>('bracket')

  function openQr(type: 'bracket' | 'registration') {
    setQrInitialTab(type)
    setShowQrModal(true)
  }

  return (
    <div className="space-y-6">
      {/* Sticky Tab Bar with Neo-Brutalist Border & Shadow */}
      <div className="sticky top-2 z-30 flex flex-wrap items-center justify-between gap-2.5 rounded-base border-3 border-black bg-white p-2 sm:p-2.5 shadow-[4px_4px_0px_0px_#000]">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {/* Tab 1: Semua */}
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`inline-flex items-center gap-1.5 rounded-base border-2 border-black px-3 py-1.5 font-heading text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'all'
                ? 'bg-black text-white shadow-[2px_2px_0px_0px_#000]'
                : 'bg-white text-black hover:bg-gray-100 shadow-[1px_1px_0px_0px_#000]'
            }`}
          >
            <LayoutGrid size={14} /> Semua
          </button>

          {/* Tab 2: Bagan */}
          {hasBracket && (
            <button
              type="button"
              onClick={() => setActiveTab('bracket')}
              className={`inline-flex items-center gap-1.5 rounded-base border-2 border-black px-3 py-1.5 font-heading text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'bracket'
                  ? 'bg-[#E8D5FF] text-black shadow-[2px_2px_0px_0px_#000]'
                  : 'bg-white text-black hover:bg-gray-100 shadow-[1px_1px_0px_0px_#000]'
              }`}
            >
              <Trophy size={14} /> Bagan
            </button>
          )}

          {/* Tab 3: Jadwal & Skor */}
          {hasBracket && matchesCount > 0 && (
            <button
              type="button"
              onClick={() => setActiveTab('matches')}
              className={`inline-flex items-center gap-1.5 rounded-base border-2 border-black px-3 py-1.5 font-heading text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'matches'
                  ? 'bg-[#FEF08A] text-black shadow-[2px_2px_0px_0px_#000]'
                  : 'bg-white text-black hover:bg-gray-100 shadow-[1px_1px_0px_0px_#000]'
              }`}
            >
              <Calendar size={14} /> Jadwal & Hasil
              <span className="rounded-xs border border-black bg-black px-1 text-[10px] text-white">
                {matchesCount}
              </span>
            </button>
          )}

          {/* Tab 4: Tim Peserta */}
          <button
            type="button"
            onClick={() => setActiveTab('teams')}
            className={`inline-flex items-center gap-1.5 rounded-base border-2 border-black px-3 py-1.5 font-heading text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'teams'
                ? 'bg-[#D4F5C4] text-black shadow-[2px_2px_0px_0px_#000]'
                : 'bg-white text-black hover:bg-gray-100 shadow-[1px_1px_0px_0px_#000]'
            }`}
          >
            <Users size={14} /> Tim
            <span className="rounded-xs border border-black bg-black px-1 text-[10px] text-white">
              {teamsCount}
            </span>
          </button>
        </div>

        {/* Right action: QR Code Button */}
        <div className="flex items-center gap-1.5 ml-auto">
          <button
            type="button"
            onClick={() => openQr('bracket')}
            className="inline-flex items-center gap-1.5 rounded-base border-2 border-black bg-[#E8D5FF] px-3 py-1.5 font-heading text-xs font-black uppercase tracking-wider text-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#d8bbfb] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#000] cursor-pointer transition-all"
            title="Buka QR Code Resmi untuk dibagikan atau discan penonton"
          >
            <QrCode size={14} />
            <span className="hidden sm:inline">QR Code Bagan</span>
            <span className="sm:hidden">QR</span>
          </button>
        </div>
      </div>

      {/* Tab Panels */}
      <div className="space-y-8">
        {(activeTab === 'all' || activeTab === 'bracket') && hasBracket && (
          <div className="space-y-3">{bracketSection}</div>
        )}

        {(activeTab === 'all' || activeTab === 'matches') && hasBracket && matchesCount > 0 && (
          <div className="space-y-3">{matchesSection}</div>
        )}

        {(activeTab === 'all' || activeTab === 'teams') && (
          <div className="space-y-3">{teamsSection}</div>
        )}
      </div>

      {/* QR Modal */}
      <TournamentQrModal
        isOpen={showQrModal}
        onClose={() => setShowQrModal(false)}
        tournamentName={tournamentName}
        tournamentSlug={tournamentSlug}
        sportType={sportType}
        category={category}
        logoUrl={logoUrl}
        initialTab={qrInitialTab}
      />
    </div>
  )
}
