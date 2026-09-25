import { redirect } from 'next/navigation'
import { Users, ShieldCheck, Sparkles } from 'lucide-react'

import { createClient } from '@/lib/supabase/server'
import { getOrCreateDbUser } from '@/services/user.service'
import { getTeams } from '@/services/team.service'
import { TeamModal } from '@/features/teams/TeamModal'
import { MasterTeamsList } from '@/features/teams/MasterTeamsList'

export const metadata = {
  title: 'Master Data Tim | Turnamen',
}

export default async function TeamsPage() {
  const supabase = await createClient()
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser()

  const dbUser = authUser ? await getOrCreateDbUser(authUser) : null

  if (dbUser?.role === 'OPERATOR') {
    redirect('/admin/matches')
  }

  const isSuperAdmin = dbUser?.role === 'SUPER_ADMIN'

  // User A hanya melihat tim User A, User B hanya melihat tim User B.
  // Super Admin dapat melihat semua tim dari semua pengguna.
  const teams = await getTeams({ userId: dbUser?.id, isSuperAdmin })

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Page Title & Scope Banner */}
      <div className="rounded-base border-3 border-black bg-white p-5 sm:p-6 shadow-[4px_4px_0px_0px_#000] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            {isSuperAdmin ? (
              <span className="inline-flex items-center gap-1 rounded-base border-2 border-black bg-[#E8D5FF] px-2.5 py-0.5 font-heading text-[11px] font-black uppercase text-black shadow-[1px_1px_0px_0px_#000]">
                <ShieldCheck size={13} /> MODE SUPER ADMIN
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-base border-2 border-black bg-[#BAE6FD] px-2.5 py-0.5 font-heading text-[11px] font-black uppercase text-black shadow-[1px_1px_0px_0px_#000]">
                <Users size={13} /> MASTER DATA
              </span>
            )}
            <span className="font-body text-xs text-gray-500 font-medium">• Manajemen Profil Tim Peserta</span>
          </div>
          <h1 className="mt-1 font-heading text-2xl sm:text-3xl font-black text-black uppercase tracking-tight">
            {isSuperAdmin ? 'SEMUA TIM (GLOBAL)' : 'MASTER DATA TIM'}
          </h1>
          <p className="font-body text-xs sm:text-sm text-gray-700 font-medium">
            {isSuperAdmin
              ? 'Sebagai Super Admin, Anda dapat memantau seluruh profil tim yang didaftarkan oleh semua pengelola turnamen.'
              : 'Daftar master tim peserta turnamen. Kontak PIC & WhatsApp di sini langsung otomatis terhubung saat tim didaftarkan ke turnamen manapun.'}
          </p>
        </div>

        <div className="rounded-base border-2 border-black bg-[#FEF08A] px-4 py-2.5 font-body text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] shrink-0 text-center sm:text-right">
          Total Terdaftar: <span className="font-heading text-sm">{teams.length} Tim</span>
        </div>
      </div>

      {/* Info Card: Bracket Separation Auto-detection */}
      <div className="rounded-base border-2 border-black bg-[#E8D5FF]/50 p-4 shadow-[3px_3px_0px_0px_#000] flex items-start gap-3">
        <Sparkles size={22} className="shrink-0 text-black mt-0.5" />
        <div className="space-y-1 text-xs sm:text-sm">
          <p className="font-heading font-black uppercase text-black">
            💡 Sistem Pemisahan Bagan Otomatis Aktif
          </p>
          <p className="font-body text-gray-800 font-medium leading-relaxed">
            Punya beberapa tim sekandung (contoh: <strong>Gresvo A</strong> & <strong>Gresvo B</strong>)? Anda tidak perlu repot membuat klub induk! Sistem cerdas kami otomatis mendeteksi awalan nama atau kolom <em>Grup Pemisah</em> dan menempatkan mereka di separuh bagan yang berlawanan (Pool Atas vs. Pool Bawah), sehingga tim sekandung baru bisa bertemu di babak <strong>Grand Final</strong>.
          </p>
        </div>
      </div>

      {/* SEKSI DAFTAR TIM */}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b-2 border-black pb-3">
          <div className="flex items-center gap-2">
            <Users size={22} className="text-black" />
            <div>
              <h2 className="font-heading text-xl font-black text-black uppercase">
                {isSuperAdmin ? 'SEMUA TIM TERDAFTAR' : 'DAFTAR TIM PESERTA'} ({teams.length})
              </h2>
              <p className="font-body text-xs text-gray-500 font-medium">
                Lengkap dengan PIC & WhatsApp untuk pendaftaran cepat ke turnamen
              </p>
            </div>
          </div>
          <TeamModal />
        </div>

        <MasterTeamsList initialTeams={teams} isSuperAdmin={isSuperAdmin} />
      </div>
    </div>
  )
}
