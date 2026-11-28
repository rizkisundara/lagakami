// src/app/(public)/layout.tsx
// Layout untuk halaman publik — tidak perlu login
import { PublicNavbar } from '@/components/layout/PublicNavbar'
import type { Metadata } from 'next'
import './rally.css'

export const metadata: Metadata = {
  icons: { icon: '/lagakami/icons/favicon.svg' },
}

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="rally min-h-screen flex flex-col justify-between">
      <a className="rally-skip-link" href="#main-content">Lewati ke konten</a>
      <div>
        <PublicNavbar />
        <main id="main-content" tabIndex={-1}>{children}</main>
      </div>
      <footer className="rally-footer">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <p className="font-heading text-xs sm:text-sm font-black uppercase text-black tracking-tight">
            © 2026 LAGAKAMI • A Product By Rizki Sundara
          </p>
        </div>
      </footer>
    </div>
  )
}
