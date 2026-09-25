// src/app/layout.tsx
import type { Metadata } from 'next'
import { Archivo_Black, Plus_Jakarta_Sans } from 'next/font/google'

import './globals.css'

// Heading font: Archivo Black — bold, impactful, neobrutalism
const archivoBlack = Archivo_Black({
  weight: '400', // Archivo Black hanya punya satu weight (selalu bold)
  subsets: ['latin'],
  variable: '--font-archivo-black',
  display: 'swap',
})

// Body font: Plus Jakarta Sans — bersih, modern, legible
const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta-sans',
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    template: '%s | LAGAKAMI',
    default: 'LAGAKAMI — Platform Manajemen Turnamen Bola Voli',
  },
  description: 'Platform resmi manajemen turnamen bola voli LAGAKAMI: pendaftaran tim mandiri, generator bagan otomatis anti-bentrok, live score, dan ekspor bagan resmi.',
}

export const viewport = {
  themeColor: '#FFFFFF',
  colorScheme: 'light' as const,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="id"
      className={`${archivoBlack.variable} ${plusJakartaSans.variable}`}
    >
      <body className="font-body bg-white text-black antialiased">
        {children}
      </body>
    </html>
  )
}
