// src/app/(admin)/admin/dashboard/page.tsx
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getCurrentDbUser } from '@/services/user.service'
import { getDashboardOverview } from '@/services/dashboard.service'
import { DashboardHero } from '@/features/dashboard/DashboardHero'
import { DashboardMetricCards } from '@/features/dashboard/DashboardMetricCards'
import { DashboardAlerts } from '@/features/dashboard/DashboardAlerts'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Dashboard Admin | LAGAKAMI',
  description: 'Pusat operasional dan ringkasan turnamen, bagan, jadwal, dan pembayaran',
}

export default async function DashboardPage() {
  const current = await getCurrentDbUser()

  if (!current?.authUser) {
    redirect('/login')
  }

  const userProfile = {
    fullName:
      current.dbUser?.fullName ||
      current.authUser.user_metadata?.full_name ||
      current.authUser.email?.split('@')[0] ||
      'Admin',
    email: current.authUser.email || '',
  }

  const data = await getDashboardOverview(
    current.dbUser?.id,
    current.dbUser?.role,
    userProfile,
    current.dbUser?.createdById
  )

  return (
    <div className="space-y-6 sm:space-y-8 pb-12">
      {/* 1. Welcome Hero Banner */}
      <DashboardHero user={data.user} />

      {/* 2. Urgent / Actionable Alerts (Live Match, Pending Verification, Ready for Draw) */}
      <DashboardAlerts alerts={data.alerts} />

      {/* 3. 4 Top Live Metric Cards */}
      <DashboardMetricCards stats={data.stats} />
    </div>
  )
}
