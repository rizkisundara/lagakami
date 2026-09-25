// src/components/layout/AdminShell.tsx
'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import type { User } from '@supabase/supabase-js'
import {
  Menu,
  X,
  LayoutDashboard,
  Trophy,
  Users,
  CreditCard,
  Shuffle,
  Calendar,
  UserCog,
  UserCheck,
  ScrollText,
  LogOut,
  Loader2,
} from 'lucide-react'

import { cn } from '@/lib/utils'
import { signOut } from '@/features/auth/actions'

const navItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/tournaments', label: 'Turnamen', icon: Trophy },
  { href: '/admin/clubs', label: 'Master Tim', icon: Users },
  { href: '/admin/operators', label: 'Kelola Wasit', icon: UserCheck },
  { href: '/admin/draw', label: 'Pengundian', icon: Shuffle },
  { href: '/admin/matches', label: 'Pertandingan', icon: Calendar },
  { href: '/admin/payments', label: 'Keuangan', icon: CreditCard },
  { href: '/admin/users', label: 'Pengguna', icon: UserCog },
  { href: '/admin/audit-logs', label: 'Audit Trail', icon: ScrollText },
]

interface AdminShellProps {
  user: User
  userRole?: string
  children: React.ReactNode
}

export function AdminShell({ user, userRole, children }: AdminShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [navigatingHref, setNavigatingHref] = useState<string | null>(null)
  const pathname = usePathname()

  // Reset status navigasi saat rute tujuan berhasil dimuat
  useEffect(() => {
    setNavigatingHref(null)
  }, [pathname])

  const filteredNavItems = navItems.filter((item) => {
    // 1. Menu khusus SUPER_ADMIN
    if (item.href === '/admin/users' || item.href === '/admin/audit-logs') {
      return userRole === 'SUPER_ADMIN'
    }

    // 2. Menu khusus ADMIN & SUPER_ADMIN (Kelola Wasit/Operator Lapangan)
    if (item.href === '/admin/operators') {
      return userRole === 'ADMIN' || userRole === 'SUPER_ADMIN'
    }

    // 3. Batasi menu untuk OPERATOR (hanya Dashboard dan Pertandingan/Jadwal & Skor)
    if (userRole === 'OPERATOR') {
      return item.href === '/admin/dashboard' || item.href === '/admin/matches'
    }

    return true
  })

  const displayName = user.user_metadata?.full_name ?? user.email ?? 'Admin'
  const initials = displayName
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <div className="flex h-screen overflow-hidden bg-white relative">
      {/* Top Loading Progress Bar saat navigasi aktif */}
      {navigatingHref && (
        <div className="fixed top-0 left-0 right-0 z-[60] h-1.5 bg-black overflow-hidden">
          <div className="h-full bg-[#FEF08A] animate-pulse w-full border-b border-black" />
        </div>
      )}

      {/* 1. DESKTOP SIDEBAR */}
      <aside className="hidden w-64 flex-shrink-0 border-r-4 border-black bg-white lg:flex lg:flex-col shadow-[4px_0px_0px_0px_#000] z-20">
        {/* Brand */}
        <div className="flex h-16 items-center border-b-4 border-black px-4 sm:px-5 bg-white">
          <Link href="/admin/dashboard" className="flex items-center group py-1">
            <Image
              src="/images/logo-lagakami.png"
              alt="Logo LAGAKAMI"
              width={237}
              height={106}
              className="h-11 sm:h-12 w-auto object-contain transition-transform group-hover:scale-105"
              priority
            />
          </Link>
        </div>

        {/* Navigation items (shadcn neobrutalism pill/card style) */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {filteredNavItems.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(item.href + '/')
            const isNavigating = navigatingHref === item.href
            const Icon = item.icon

            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                onClick={() => {
                  if (pathname !== item.href) setNavigatingHref(item.href)
                }}
                className={cn(
                  'flex items-center gap-3 px-3.5 py-2.5 rounded-base font-body text-xs font-bold uppercase tracking-wider transition-all border-2',
                  isActive
                    ? 'bg-[#FEF08A] text-black border-black shadow-[2px_2px_0px_0px_#000]'
                    : isNavigating
                    ? 'bg-[#FEF08A]/60 text-black border-black/70 animate-pulse'
                    : 'border-transparent text-gray-700 hover:text-black hover:border-black hover:bg-[#F3F4F6]'
                )}
              >
                <Icon size={18} strokeWidth={isActive ? 2.5 : 2} className="shrink-0" />
                <span className="flex-1">{item.label}</span>
                {isNavigating && (
                  <Loader2 size={14} className="animate-spin text-black shrink-0" />
                )}
              </Link>
            )
          })}
        </nav>
      </aside>

      {/* 2. MOBILE DRAWER / SHEET */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 transition-opacity"
            onClick={() => setMobileOpen(false)}
          />

          {/* Drawer content */}
          <div className="relative flex w-72 max-w-[85vw] flex-1 flex-col border-r-4 border-black bg-white shadow-[6px_0px_0px_0px_#000]">
            <div className="flex h-16 items-center justify-between border-b-4 border-black px-4 sm:px-5">
              <Link
                href="/admin/dashboard"
                onClick={() => setMobileOpen(false)}
                className="flex items-center group py-1"
              >
                <Image
                  src="/images/logo-lagakami.png"
                  alt="Logo LAGAKAMI"
                  width={237}
                  height={106}
                  className="h-10 sm:h-11 w-auto object-contain"
                  priority
                />
              </Link>
              <button
                onClick={() => setMobileOpen(false)}
                className="rounded-base border-2 border-black p-1 text-black hover:bg-[#FFD6E0] shadow-[2px_2px_0px_0px_#000]"
                aria-label="Tutup Menu"
              >
                <X size={20} />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {filteredNavItems.map((item) => {
                const isActive =
                  pathname === item.href || pathname.startsWith(item.href + '/')
                const isNavigating = navigatingHref === item.href
                const Icon = item.icon

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch={true}
                    onClick={() => {
                      if (pathname !== item.href) setNavigatingHref(item.href)
                      setMobileOpen(false)
                    }}
                    className={cn(
                      'flex min-h-[44px] items-center gap-3 px-3.5 py-2.5 rounded-base font-body text-xs font-bold uppercase tracking-wider transition-all border-2',
                      isActive
                        ? 'bg-[#FEF08A] text-black border-black shadow-[2px_2px_0px_0px_#000]'
                        : isNavigating
                        ? 'bg-[#FEF08A]/60 text-black border-black/70 animate-pulse'
                        : 'border-transparent text-gray-700 hover:text-black hover:border-black hover:bg-[#F3F4F6]'
                    )}
                  >
                    <Icon size={19} strokeWidth={isActive ? 2.5 : 2} className="shrink-0" />
                    <span className="flex-1">{item.label}</span>
                    {isNavigating && (
                      <Loader2 size={15} className="animate-spin text-black shrink-0" />
                    )}
                  </Link>
                )
              })}
            </nav>

            <div className="border-t-2 border-black p-4 bg-gray-50">
              <form action={signOut}>
                <button
                  type="submit"
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-base border-2 border-black bg-[#FFD6E0] py-2 font-heading text-xs font-bold uppercase tracking-wider text-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#ffbccb] active:translate-x-[2px] active:translate-y-[2px]"
                >
                  <LogOut size={16} /> Keluar dari Admin
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* 3. MAIN AREA */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header with Mobile Hamburger */}
        <header className="flex h-16 flex-shrink-0 items-center justify-between border-b-4 border-black bg-white px-4 sm:px-6 shadow-[0_2px_0px_0px_#000] z-10">
          <div className="flex items-center gap-3">
            {/* Hamburger button for mobile */}
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-base border-2 border-black bg-[#FEF08A] p-2 text-black shadow-[2px_2px_0px_0px_#000] lg:hidden active:translate-x-[1px] active:translate-y-[1px]"
              aria-label="Buka Menu"
            >
              <Menu size={20} />
            </button>

            {/* Logo LAGAKAMI untuk layar kecil/mobile (menggantikan teks 'Turnamen') */}
            <Link
              href="/admin/dashboard"
              className="flex items-center lg:hidden group py-0.5"
            >
              <Image
                src="/images/logo-lagakami.png"
                alt="Logo LAGAKAMI"
                width={237}
                height={106}
                className="h-8 sm:h-9 w-auto object-contain transition-transform group-hover:scale-105"
                priority
              />
            </Link>

            {/* Desktop Indicator */}
            <div className="hidden lg:flex items-center gap-2">
              <span className="rounded-base border-2 border-black bg-[#FEF08A] px-2.5 py-0.5 font-heading text-[11px] font-black uppercase shadow-[1px_1px_0px_0px_#000]">
                Portal Admin
              </span>
              <span className="font-heading text-xs font-bold text-gray-500 uppercase tracking-wider">
                • Manajemen Turnamen
              </span>
            </div>
          </div>

          {/* User info & Signout */}
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="flex size-9 items-center justify-center rounded-base border-2 border-black bg-[#FEF08A] font-heading text-xs font-black text-black shadow-[2px_2px_0px_0px_#000]">
              {initials}
            </div>
            <span className="hidden font-body text-xs font-bold uppercase tracking-wider text-black sm:block">
              {displayName}
            </span>
            <form action={signOut} className="hidden sm:block">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-base border-2 border-black bg-white px-3 py-1.5 font-heading text-xs font-bold uppercase tracking-wide text-black shadow-[2px_2px_0px_0px_#000] transition-all hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none hover:bg-gray-50 active:translate-x-[2px] active:translate-y-[2px]"
              >
                <LogOut size={13} /> Keluar
              </button>
            </form>
          </div>
        </header>

        {/* Scrollable Content with architectural background grid */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 bg-[#FAFAFA] bg-grid-pattern flex flex-col justify-between">
          <div className="flex-1">{children}</div>
          <footer className="mt-8 pt-4 border-t-2 border-black/15 text-center">
            <p className="font-heading text-xs font-bold uppercase text-black/80 tracking-tight">
              © 2026 LAGAKAMI • A Product By Rizki Sundara
            </p>
          </footer>
        </main>
      </div>
    </div>
  )
}

