// src/components/layout/PublicNavbar.tsx
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Image from 'next/image'
import { cn } from '@/lib/utils'

const navLinks = [
  { href: '/', label: 'Beranda' },
  { href: '/turnamen', label: 'Daftar Turnamen' },
]

export function PublicNavbar() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-50 border-b-4 border-black bg-white shadow-[0_4px_0px_0px_#000]">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Logo (Polos Tanpa Kotak) */}
        <Link href="/" className="flex items-center group py-1">
          <Image
            src="/images/logo-lagakami.png"
            alt="Logo LAGAKAMI"
            width={130}
            height={50}
            className="h-9 sm:h-10 w-auto object-contain group-hover:scale-105 transition-transform"
            priority
          />
        </Link>

        {/* Nav links & Login */}
        <div className="flex items-center gap-2 sm:gap-4">
          <nav className="flex items-center gap-1 sm:gap-2">
            {navLinks.map((link) => {
              const isActive = pathname === link.href

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'rounded-base px-2.5 sm:px-3 py-1.5 font-body text-xs sm:text-sm font-bold uppercase tracking-wider transition-all border-2',
                    isActive
                      ? 'border-black bg-[#FEF08A] text-black shadow-[2px_2px_0px_0px_#000]'
                      : 'border-transparent text-black hover:border-black hover:bg-[#F3F4F6]'
                  )}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>

          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-base border-2 border-black bg-[#FEF08A] px-2.5 sm:px-3.5 py-1.5 font-body text-xs font-bold uppercase tracking-wider text-black shadow-[3px_3px_0px_0px_#000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[1px_1px_0px_0px_#000] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all whitespace-nowrap"
          >
            <span className="hidden sm:inline">Portal Panitia →</span>
            <span className="sm:hidden">Masuk →</span>
          </Link>
        </div>
      </div>
    </header>
  )
}

