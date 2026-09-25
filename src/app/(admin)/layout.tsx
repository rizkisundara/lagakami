import { redirect } from 'next/navigation'
import { AdminShell } from '@/components/layout/AdminShell'
import { getCurrentDbUser } from '@/services/user.service'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const current = await getCurrentDbUser()

  if (!current?.authUser) {
    redirect('/login')
  }

  return (
    <AdminShell user={current.authUser} userRole={current.dbUser?.role}>
      {children}
    </AdminShell>
  )
}
