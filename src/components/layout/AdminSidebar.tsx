// src/components/layout/AdminSidebar.tsx
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Image from 'next/image'
import {
  LayoutDashboard,
  Trophy,
  Users,
  CreditCard,
  Shuffle,
  Calendar,
  UserCog,
  ScrollText,
} from 'lucide-react'

import { cn } from '@/lib/utils'

const navItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/tournaments', label: 'Turnamen', icon: Trophy },
  { href: '/admin/clubs', label: 'Master Tim', icon: Users },
  { href: '/admin/users', label: 'Pengguna', icon: UserCog },
  { href: '/admin/audit-logs', label: 'Audit Trail', icon: ScrollText },
  { href: '/admin/payments', label: 'Keuangan', icon: CreditCard },
  { href: '/admin/draw', label: 'Pengundian', icon: Shuffle },
  { href: '/admin/matches', label: 'Pertandingan', icon: Calendar },
]

export function AdminSidebar() {
  const pathname = usePathname()

  return (
    <aside className="hidden w-64 flex-shrink-0 border-r-4 border-black bg-white lg:flex lg:flex-col shadow-[4px_0px_0px_0px_#000] z-20">
      {/* Logo (Polos Tanpa Kotak) */}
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

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + '/')
          const Icon = item.icon

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3.5 py-2.5 rounded-base font-body text-xs font-bold uppercase tracking-wider transition-all border-2',
                isActive
                  ? 'bg-[#FEF08A] text-black border-black shadow-[2px_2px_0px_0px_#000]'
                  : 'border-transparent text-gray-700 hover:text-black hover:border-black hover:bg-[#F3F4F6]'
              )}
            >
              <Icon size={18} strokeWidth={isActive ? 2.5 : 2} className="shrink-0" />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Version badge */}
      <div className="border-t-2 border-black p-3.5 bg-gray-50 flex items-center justify-between">
        <span className="inline-block rounded-base border-2 border-black px-2 py-0.5 font-heading text-[10px] font-bold uppercase bg-[#E8D5FF] shadow-[1px_1px_0px_0px_#000]">
          MVP v1.0 • Neo-Brutalist
        </span>
      </div>
    </aside>
  )
}

