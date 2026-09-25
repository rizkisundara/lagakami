// src/app/(admin)/admin/tournaments/[id]/teams/page.tsx
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, MessageSquare, Users, CreditCard } from 'lucide-react'

import { createClient } from '@/lib/supabase/server'
import { getOrCreateDbUser } from '@/services/user.service'
import { getTournamentById } from '@/services/tournament.service'
import { getTournamentTeams } from '@/services/tournament-team.service'
import { getTeams } from '@/services/team.service'
import { PAYMENT_STATUS_LABEL, PAYMENT_STATUS_COLOR } from '@/constants/payment'
import { buildWhatsAppUrl } from '@/lib/utils'
import { RegisterTeamModal } from '@/features/teams/RegisterTeamModal'
import { RemoveTournamentTeamButton } from '@/features/teams/RemoveTournamentTeamButton'
import { PublicRegistrationShareBox } from '@/components/tournaments/PublicRegistrationShareBox'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function TournamentTeamsPage({ params }: PageProps) {
  const { id } = await params
  const tournament = await getTournamentById(id)

  if (!tournament) {
    notFound()
  }

  const supabase = await createClient()
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser()

  const dbUser = authUser ? await getOrCreateDbUser(authUser) : null
  const isSuperAdmin = dbUser?.role === 'SUPER_ADMIN'

  const registeredTeams = await getTournamentTeams(id)

  // Scope available teams strictly to this tournament creator / current admin (Super Admin sees all)
  const allTeams = await getTeams({
    userId: isSuperAdmin ? undefined : (tournament.createdById || dbUser?.id),
    isSuperAdmin,
  })

  // Filter out teams already registered
  const registeredTeamIds = new Set(registeredTeams.map((rt) => rt.teamId))
  const availableTeams = allTeams.filter((t) => !registeredTeamIds.has(t.id))

  return (
    <div className="space-y-6">
      {/* Back button & Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href={`/admin/tournaments/${id}`}
            className="inline-flex items-center gap-2 font-body text-xs font-bold uppercase tracking-wider text-black hover:underline mb-1"
          >
            <ArrowLeft size={16} /> Kembali ke {tournament.name}
          </Link>
          <h1 className="font-heading text-2xl sm:text-3xl font-black text-black">
            TIM PESERTA TURNAMEN
          </h1>
          <p className="font-body text-xs sm:text-sm text-gray-600">
            Total {registeredTeams.length} tim terdaftar pada turnamen ini ({availableTeams.length} tim tersedia di daftar master)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/admin/payments?tournamentId=${id}`}
            className="inline-flex min-h-[44px] items-center gap-1.5 border-2 border-black bg-[#FFD6CC] px-4 py-2 font-heading text-xs font-black uppercase tracking-wider text-black shadow-[2px_2px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
          >
            <CreditCard size={16} /> Kelola Pembayaran
          </Link>
          {/* Daftarkan Tim Modal */}
          <RegisterTeamModal
            tournamentId={id}
            availableTeams={availableTeams}
          />
        </div>
      </div>

      {/* Shareable Public Registration Link */}
      <PublicRegistrationShareBox
        tournamentSlug={tournament.slug}
        tournamentName={tournament.name}
        isRegistrationOpen={tournament.isRegistrationOpen}
        tournamentId={tournament.id}
      />

      {/* List Tim Terdaftar */}
      {registeredTeams.length === 0 ? (
        <div className="border-2 border-dashed border-black bg-white p-12 text-center">
          <Users size={48} className="mx-auto mb-3 text-gray-400" />
          <h3 className="font-body text-base font-bold text-black">Belum Ada Tim yang Didaftarkan</h3>
          <p className="font-body mt-1 text-sm text-gray-500">
            Klik tombol &quot;Daftarkan Tim&quot; di atas untuk memilih tim dari daftar master langsung ke turnamen ini.
          </p>
        </div>
      ) : (
        <div className="border-2 border-black bg-white nb-shadow overflow-hidden">
          {/* Mobile view: Stacked Cards */}
          <div className="divide-y-2 divide-black md:hidden">
            {registeredTeams.map((item, idx) => {
              const waUrl = item.picWhatsapp
                ? buildWhatsAppUrl(
                    item.picWhatsapp,
                    `Halo ${item.picName || 'PIC'}, kami dari panitia ${tournament.name}. Menghubungi terkait keikutsertaan tim ${item.team.name}.`
                  )
                : null

              const paymentBg = PAYMENT_STATUS_COLOR[item.paymentStatus] || '#F5F5F5'
              const paymentText = PAYMENT_STATUS_LABEL[item.paymentStatus] || item.paymentStatus

              return (
                <div key={item.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      {item.team.logoUrl ? (
                        <img
                          src={item.team.logoUrl}
                          alt={item.team.name}
                          className="w-9 h-9 border-2 border-black object-cover shrink-0"
                        />
                      ) : (
                        <div className="w-9 h-9 border-2 border-black bg-[#FFF3B0] flex items-center justify-center font-heading text-xs font-black shrink-0">
                          {item.team.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-body text-xs font-bold text-gray-500">#{idx + 1}</span>
                          <h3 className="font-heading text-base font-black text-black">
                            {item.team.name}
                          </h3>
                        </div>
                        <p className="font-body text-xs text-gray-600 font-semibold mt-0.5">
                          Klub: {item.team.club?.name || 'Independen'}
                        </p>
                      </div>
                    </div>

                    <Link
                      href={`/admin/payments?tournamentId=${id}`}
                      className="border border-black px-2 py-0.5 font-body text-[10px] font-black uppercase hover:underline"
                      style={{ backgroundColor: paymentBg }}
                    >
                      {paymentText}
                    </Link>
                  </div>

                  <div className="font-body text-xs text-black/80 space-y-1 bg-gray-50 border-2 border-black p-2">
                    <p>
                      <span className="text-gray-500 font-bold">PIC:</span> <span className="font-bold">{item.picName || '—'}</span>
                    </p>
                    {item.picWhatsapp && (
                      <p>
                        <span className="text-gray-500 font-bold">WA:</span> <span className="font-mono">+{item.picWhatsapp}</span>
                      </p>
                    )}
                    {item.adminNotes && (
                      <p className="italic text-gray-500 text-[11px] pt-1 border-t border-gray-200">
                        Catatan: {item.adminNotes}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    {waUrl && (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-1.5 border-2 border-black bg-[#D4F5C4] px-3 py-2 font-body text-xs font-bold uppercase text-black hover:bg-[#bbf0a7] shadow-[2px_2px_0px_0px_#000]"
                      >
                        <MessageSquare size={14} /> Hubungi WhatsApp
                      </a>
                    )}
                    <RemoveTournamentTeamButton
                      tournamentTeamId={item.id}
                      tournamentId={id}
                      teamName={item.team.name}
                      size="md"
                    />
                  </div>
                </div>
              )
            })}
          </div>

          {/* Desktop view: Neobrutalism Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left font-body text-sm border-collapse">
              <thead>
                <tr className="border-b-2 border-black bg-black text-white text-xs font-bold uppercase tracking-wider">
                  <th className="p-3.5">No</th>
                  <th className="p-3.5">Nama Tim</th>
                  <th className="p-3.5">Klub Induk</th>
                  <th className="p-3.5">PIC & WhatsApp</th>
                  <th className="p-3.5">Status Bayar</th>
                  <th className="p-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-black">
                {registeredTeams.map((item, idx) => {
                  const waUrl = item.picWhatsapp
                    ? buildWhatsAppUrl(
                        item.picWhatsapp,
                        `Halo ${item.picName || 'PIC'}, kami dari panitia ${tournament.name}. Menghubungi terkait keikutsertaan tim ${item.team.name}.`
                      )
                    : null

                  const paymentBg = PAYMENT_STATUS_COLOR[item.paymentStatus] || '#F5F5F5'
                  const paymentText = PAYMENT_STATUS_LABEL[item.paymentStatus] || item.paymentStatus

                  return (
                    <tr
                      key={item.id}
                      className={idx % 2 === 0 ? 'bg-white' : 'bg-[#FFF3B0]/30'}
                    >
                      <td className="p-3.5 font-bold text-gray-500">{idx + 1}</td>
                      <td className="p-3.5 font-bold text-black">
                        <div className="flex items-center gap-2.5">
                          {item.team.logoUrl ? (
                            <img
                              src={item.team.logoUrl}
                              alt={item.team.name}
                              className="w-8 h-8 border-2 border-black object-cover shrink-0"
                            />
                          ) : (
                            <div className="w-8 h-8 border-2 border-black bg-[#FFF3B0] flex items-center justify-center font-heading text-[10px] font-black shrink-0">
                              {item.team.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <div className="flex items-center gap-2">
                              <span>{item.team.name}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5 text-black">
                        {item.team.club?.name ? (
                          <span className="font-semibold">{item.team.club.name}</span>
                        ) : (
                          <span className="text-gray-400 italic">Independen</span>
                        )}
                      </td>
                      <td className="p-3.5">
                        <div className="flex flex-col">
                          <span className="font-bold">{item.picName || '—'}</span>
                          {item.picWhatsapp && (
                            <span className="text-xs text-gray-600 font-mono">
                              +{item.picWhatsapp}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-3.5">
                        <Link
                          href={`/admin/payments?tournamentId=${id}`}
                          title="Klik untuk kelola pembayaran tim"
                          className="inline-block border border-black px-2.5 py-1 text-xs font-bold uppercase tracking-wider hover:underline hover:shadow-[1px_1px_0px_0px_#000] transition-all"
                          style={{ backgroundColor: paymentBg }}
                        >
                          {paymentText}
                        </Link>
                      </td>
                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {waUrl && (
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 border-2 border-black bg-[#D4F5C4] px-3 py-1.5 text-xs font-bold uppercase hover:translate-x-[1px] hover:translate-y-[1px] shadow-[2px_2px_0px_0px_#000]"
                            >
                              <MessageSquare size={13} /> WhatsApp
                            </a>
                          )}
                          <RemoveTournamentTeamButton
                            tournamentTeamId={item.id}
                            tournamentId={id}
                            teamName={item.team.name}
                            size="sm"
                          />
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
