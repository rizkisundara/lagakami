import type { Metadata } from 'next'
import './auth.css'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  icons: { icon: '/lagakami/icons/favicon.svg' },
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return children
}
