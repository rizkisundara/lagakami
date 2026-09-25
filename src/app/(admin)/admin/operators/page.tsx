// src/app/(admin)/admin/operators/page.tsx
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Activity, Trophy, Users, ShieldCheck } from 'lucide-react'

import { createClient } from '@/lib/supabase/server'
import { getOrCreateDbUser, getOperatorsByAdmin } from '@/services/user.service'
import { getTournaments } from '@/services/tournament.service'
import { OperatorList } from '@/features/operators/OperatorList'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Kelola Wasit & Operator Lapangan | LAGAKAMI',
  description: 'Kelola akun wasit lapangan untuk input skor dan jadwal pertandingan turnamen Anda',
}

interface PageProps {
  searchParams: Promise<{ search?: string }>
}

export default async function AdminOperatorsPage({ searchParams }: PageProps) {
  const { search } = await searchParams

  const supabase = await createClient()
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser()

  if (!authUser) {
    redirect('/login')
  }

  const dbUser = await getOrCreateDbUser(authUser)
  if (!dbUser) {
    redirect('/login')
  }

  // Operator tidak boleh mengakses halaman ini
  if (dbUser.role === 'OPERATOR') {
    redirect('/admin/matches')
  }

  const isSuperAdmin = dbUser.role === 'SUPER_ADMIN'

  // 1. Total seluruh turnamen aktif di platform
  const totalSystemTournaments = await prisma.tournament.count({
    where: { deletedAt: null },
  })

  // 2. Total turnamen yang dibuat oleh akun pengguna ini
  const myTournamentCount = await prisma.tournament.count({
    where: { createdById: dbUser.id, deletedAt: null },
  })

  // 3. Ambil data wasit:
  // - Jika Super Admin: ambil semua operator beserta info pembuatnya
  // - Jika Admin: ambil operator yang dibuat oleh dirinya sendiri
  let rawOperators: Array<any> = []
  if (isSuperAdmin) {
    rawOperators = await prisma.user.findMany({
      where: {
        role: 'OPERATOR',
        ...(search
          ? {
              OR: [
                { fullName: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
      include: {
        createdBy: {
          select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
            _count: {
              select: {
                tournaments: {
                  where: { deletedAt: null },
                },
              },
            },
          },
        },
        _count: {
          select: { matchConfirms: true },
        },
      },
    })
  } else {
    rawOperators = await getOperatorsByAdmin(dbUser.id, search)
  }

  // 4. Format data wasit secara presisi berdasarkan siapa pembuatnya
  const formattedOperators = rawOperators.map((op: any) => {
    // Wasit Global jika dibuat oleh Super Admin atau tidak memiliki createdById
    const isGlobal = !op.createdBy || op.createdBy.role === 'SUPER_ADMIN'
    const accessibleCount = isGlobal
      ? totalSystemTournaments
      : (op.createdBy?._count?.tournaments ?? 0)

    const isOwnOperator = op.createdById === dbUser.id

    return {
      id: op.id,
      supabaseAuthId: op.supabaseAuthId,
      email: op.email,
      fullName: op.fullName,
      isActive: op.isActive,
      createdAt: op.createdAt,
      createdById: op.createdById,
      accessibleCount,
      isGlobal,
      creatorName: op.createdBy?.fullName || (isGlobal ? 'Super Admin / Global' : 'Admin'),
      creatorRole: op.createdBy?.role || 'SUPER_ADMIN',
      isOwnOperator,
      _count: op._count,
    }
  })

  const totalOperators = formattedOperators.length
  const activeOperators = formattedOperators.filter((o) => o.isActive).length

  return (
    <div className="space-y-6">
      {/* HEADER SECTION */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b-2 border-black pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="border-2 border-black bg-[#FFF3B0] px-2.5 py-0.5 font-heading text-[10px] font-bold uppercase shadow-[1px_1px_0px_0px_#000]">
              Perangkat Pertandingan
            </span>
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-black text-black mt-1">
            KELOLA WASIT & OPERATOR
          </h1>
          <p className="font-body text-xs sm:text-sm text-gray-700">
            {isSuperAdmin
              ? 'Kelola seluruh akun operator lapangan di dalam sistem LAGAKAMI beserta afiliasi admin pembuatnya.'
              : 'Kelola akun wasit lapangan yang ditugaskan untuk menginput skor dan jadwal di seluruh turnamen Anda.'}
          </p>
        </div>
      </div>

      {/* METRIC SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Wasit */}
        <div className="border-3 border-black bg-white p-4 shadow-[4px_4px_0px_0px_#000]">
          <div className="flex items-center justify-between">
            <span className="font-body text-xs font-bold uppercase tracking-wider text-gray-600">
              Total Wasit / Operator
            </span>
            <Users className="h-4 w-4 text-black" />
          </div>
          <div className="mt-2 font-heading text-2xl sm:text-3xl font-black text-black">
            {totalOperators}
          </div>
          <p className="mt-1 font-body text-[11px] text-gray-600">
            {isSuperAdmin ? 'Seluruh wasit di sistem' : 'Terdaftar di akun Anda'}
          </p>
        </div>

        {/* Wasit Aktif */}
        <div className="border-3 border-black bg-[#D4F5C4] p-4 shadow-[4px_4px_0px_0px_#000]">
          <div className="flex items-center justify-between">
            <span className="font-body text-xs font-bold uppercase tracking-wider text-green-900">
              Wasit Aktif Siap Tugas
            </span>
            <Activity className="h-4 w-4 text-green-900" />
          </div>
          <div className="mt-2 font-heading text-2xl sm:text-3xl font-black text-green-900">
            {activeOperators}
          </div>
          <p className="mt-1 font-body text-[11px] text-green-800">
            Dapat login dan menginput skor
          </p>
        </div>

        {/* Turnamen yang Dikelola */}
        <div className="border-3 border-black bg-[#E8D5FF] p-4 shadow-[4px_4px_0px_0px_#000]">
          <div className="flex items-center justify-between">
            <span className="font-body text-xs font-bold uppercase tracking-wider text-purple-900">
              {isSuperAdmin ? 'Total Turnamen Sistem' : 'Cakupan Akses Wasit'}
            </span>
            <Trophy className="h-4 w-4 text-purple-900" />
          </div>
          <div className="mt-2 font-heading text-2xl sm:text-3xl font-black text-purple-900">
            {isSuperAdmin ? totalSystemTournaments : myTournamentCount} Turnamen
          </div>
          <p className="mt-1 font-body text-[11px] text-purple-800">
            {isSuperAdmin
              ? 'Seluruh turnamen di platform'
              : 'Turnamen yang dibuat oleh Anda'}
          </p>
        </div>
      </div>

      {/* OPERATOR LIST & MANAGEMENT */}
      <OperatorList
        initialOperators={formattedOperators}
        currentUserId={dbUser.id}
        isSuperAdmin={isSuperAdmin}
        myTournamentCount={myTournamentCount}
      />
    </div>
  )
}
