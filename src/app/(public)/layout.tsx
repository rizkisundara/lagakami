// src/app/(public)/layout.tsx
// Layout untuk halaman publik — tidak perlu login
import { PublicNavbar } from '@/components/layout/PublicNavbar'

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-[#FAFAFA] bg-grid-pattern flex flex-col justify-between">
      <div>
        <PublicNavbar />
        <main>{children}</main>
      </div>
      <footer className="mt-16 border-t-4 border-black bg-[#FEF08A] py-6 text-center shadow-[0_-4px_0px_0px_#000]">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <p className="font-heading text-xs sm:text-sm font-black uppercase text-black tracking-tight">
            © 2026 LAGAKAMI • A Product By Rizki Sundara
          </p>
        </div>
      </footer>
    </div>
  )
}
