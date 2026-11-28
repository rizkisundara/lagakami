'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowRight, Menu } from 'lucide-react'

const links = [
  ['/', 'Beranda'],
  ['/turnamen', 'Turnamen'],
  ['/#pertandingan', 'Pusat pertandingan'],
  ['/#tentang', 'Tentang'],
]

export function PublicNavbar() {
  const pathname = usePathname()
  return (
    <header className="rally-nav">
      <div className="rally-wrap">
        <Link href="/" aria-label="LAGAKAMI — Beranda">
          <Image src="/lagakami/logos/logo-horizontal-dark.svg" alt="LAGAKAMI" width={180} height={36} priority />
        </Link>
        <nav aria-label="Navigasi utama">
          {links.map(([href, label]) => (
            <Link key={href} href={href} aria-current={pathname === href || (href === '/turnamen' && pathname.startsWith('/turnamen/')) ? 'page' : undefined}>{label}</Link>
          ))}
        </nav>
        <Link className="rally-button rally-primary" href="/login">Portal panitia <ArrowRight size={16} /></Link>
        <details className="rally-menu">
          <summary aria-label="Menu navigasi"><Menu size={20} aria-hidden /></summary>
          <nav aria-label="Navigasi ponsel">
            {links.map(([href, label]) => <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined} onClick={event => event.currentTarget.closest('details')?.removeAttribute('open')}>{label}</Link>)}
            <Link href="/login">Portal panitia</Link>
          </nav>
        </details>
      </div>
    </header>
  )
}
