// src/components/layout/AdminHeader.tsx
import type { User } from '@supabase/supabase-js'

import { signOut } from '@/features/auth/actions'

interface AdminHeaderProps {
  user: User
}

export function AdminHeader({ user }: AdminHeaderProps) {
  const displayName = user.user_metadata?.full_name ?? user.email ?? 'Admin'
  const initials = displayName
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <header className="flex h-16 flex-shrink-0 items-center justify-between border-b-2 border-black bg-white px-6">
      {/* Page title area — diisi oleh child pages */}
      <div id="admin-page-title" />

      {/* User info + logout */}
      <div className="flex items-center gap-4">
        {/* Avatar */}
        <div className="flex h-9 w-9 items-center justify-center border-2 border-black bg-[#FFF3B0] font-heading text-sm font-black text-black">
          {initials}
        </div>

        {/* Name */}
        <span className="hidden font-body text-sm font-semibold text-black sm:block">
          {displayName}
        </span>

        {/* Sign out */}
        <form action={signOut}>
          <button
            type="submit"
            className="border-2 border-black bg-white px-3 py-1.5 font-body text-xs font-bold uppercase tracking-wide text-black shadow-[2px_2px_0px_0px_#000] transition-all hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
          >
            Keluar
          </button>
        </form>
      </div>
    </header>
  )
}
