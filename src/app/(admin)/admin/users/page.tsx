// src/app/(admin)/admin/users/page.tsx
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getOrCreateDbUser, getUsers } from '@/services/user.service'
import { UserList } from '@/features/users/UserList'
import { Users, Shield, UserCheck, Activity } from 'lucide-react'

export const metadata = {
  title: 'Manajemen Pengguna | Turnamen',
  description: 'Kelola peran pengguna, admin, dan operator sistem turnamen.',
}

export default async function UsersPage() {
  const supabase = await createClient()
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser()

  if (!authUser) {
    redirect('/login')
  }

  const dbUser = await getOrCreateDbUser(authUser)
  if (!dbUser || dbUser.role !== 'SUPER_ADMIN') {
    redirect('/admin/dashboard')
  }

  // Ambil seluruh data pengguna
  const { users, total } = await getUsers({ pageSize: 100 })

  // Hitung ringkasan per role
  const superAdminCount = users.filter((u) => u.role === 'SUPER_ADMIN').length
  const adminCount = users.filter((u) => u.role === 'ADMIN').length
  const operatorCount = users.filter((u) => u.role === 'OPERATOR').length

  return (
    <div className="space-y-6">
      {/* HEADER HALAMAN */}
      <div className="border-3 border-black bg-white p-5 shadow-[4px_4px_0px_0px_#000]">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="border border-black bg-[#E8D5FF] px-2 py-0.5 font-heading text-[11px] font-bold uppercase tracking-wider text-black">
                RBAC Skala Enterprise
              </span>
              <span className="font-body text-xs text-gray-500">• Akses Pengguna</span>
            </div>
            <h1 className="mt-1 font-heading text-2xl sm:text-3xl text-black">
              MANAJEMEN PENGGUNA
            </h1>
            <p className="font-body text-sm font-medium text-gray-600">
              Kelola akun Super Admin, Admin Turnamen, dan Operator Lapangan.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="border-2 border-black bg-[#FFF3B0] px-3 py-1.5 font-body text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000]">
              Status Login: <span className="font-heading uppercase">{dbUser.role}</span>
            </div>
          </div>
        </div>
      </div>

      {/* STATISTIK RINGKASAN ROLE (NEOBRUTALISM CARDS) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Pengguna */}
        <div className="border-3 border-black bg-white p-4 shadow-[4px_4px_0px_0px_#000]">
          <div className="flex items-center justify-between">
            <span className="font-body text-xs font-bold uppercase tracking-wider text-gray-600">
              Total Pengguna
            </span>
            <Users className="h-4 w-4 text-black" />
          </div>
          <div className="mt-2 font-heading text-2xl sm:text-3xl text-black">
            {total}
          </div>
          <p className="mt-1 font-body text-[11px] text-gray-500 font-medium">
            Akun terdaftar di database
          </p>
        </div>

        {/* Super Admin */}
        <div className="border-3 border-black bg-[#E8D5FF] p-4 shadow-[4px_4px_0px_0px_#000]">
          <div className="flex items-center justify-between">
            <span className="font-body text-xs font-bold uppercase tracking-wider text-black">
              Super Admin
            </span>
            <Shield className="h-4 w-4 text-black" />
          </div>
          <div className="mt-2 font-heading text-2xl sm:text-3xl text-black">
            {superAdminCount}
          </div>
          <p className="mt-1 font-body text-[11px] text-gray-700 font-medium">
            Akses sistem penuh
          </p>
        </div>

        {/* Admin */}
        <div className="border-3 border-black bg-[#B8E1FF] p-4 shadow-[4px_4px_0px_0px_#000]">
          <div className="flex items-center justify-between">
            <span className="font-body text-xs font-bold uppercase tracking-wider text-black">
              Admin Turnamen
            </span>
            <UserCheck className="h-4 w-4 text-black" />
          </div>
          <div className="mt-2 font-heading text-2xl sm:text-3xl text-black">
            {adminCount}
          </div>
          <p className="mt-1 font-body text-[11px] text-gray-700 font-medium">
            Penyelenggara & Bagan
          </p>
        </div>

        {/* Operator */}
        <div className="border-3 border-black bg-[#FFF3B0] p-4 shadow-[4px_4px_0px_0px_#000]">
          <div className="flex items-center justify-between">
            <span className="font-body text-xs font-bold uppercase tracking-wider text-black">
              Operator Lapangan
            </span>
            <Activity className="h-4 w-4 text-black" />
          </div>
          <div className="mt-2 font-heading text-2xl sm:text-3xl text-black">
            {operatorCount}
          </div>
          <p className="mt-1 font-body text-[11px] text-gray-700 font-medium">
            Wasit & Live Score
          </p>
        </div>
      </div>

      {/* TABEL / DAFTAR PENGGUNA */}
      <UserList initialUsers={users} currentUserId={dbUser.id} />
    </div>
  )
}
