// src/app/(auth)/register/page.tsx
import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'

import { RegisterForm } from '@/features/auth/RegisterForm'

export const metadata: Metadata = {
  title: 'Daftar Akun Panitia | LAGAKAMI',
}

export default function RegisterPage() {
  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-6 overflow-hidden bg-[#FFFDF0]">
      {/* 1. Full Background Image via Next.js Image component (100% Reliable across all mobile & desktop browsers) */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/login-illustration.jpg"
          alt="LAGAKAMI Tournament Auth Background"
          fill
          priority
          className="object-cover object-left sm:object-center"
          sizes="100vw"
        />
      </div>

      {/* 2. Main Content: 20% Opacity Neo-Brutalist Register Card */}
      <div className="relative z-10 w-full max-w-sm sm:max-w-md mx-auto space-y-3 sm:space-y-4 my-2 sm:my-8">
        {/* Form Card with 20% White Opacity */}
        <div
          className="rounded-base border-3 border-black bg-white/20 backdrop-blur-md p-5 sm:p-7 shadow-[6px_6px_0px_0px_#000]"
          style={{ backgroundColor: 'rgba(255, 255, 255, 0.20)' }}
        >
          {/* Header & Logo */}
          <div className="text-center mb-3">
            <Link href="/" className="inline-block group py-1">
              <Image
                src="/images/logo-lagakami.png"
                alt="Logo Resmi LAGAKAMI"
                width={170}
                height={70}
                className="h-10 sm:h-12 w-auto object-contain mx-auto group-hover:scale-105 transition-transform drop-shadow-[2px_2px_0px_rgba(0,0,0,0.6)]"
                priority
              />
            </Link>
          </div>

          {/* Form Titles */}
          <div className="text-center mb-4 sm:mb-5">
            <div className="inline-block rounded-base border-2 border-black bg-[#FEF08A] px-2.5 py-0.5 font-heading text-[10px] font-black uppercase tracking-wider text-black shadow-[2px_2px_0px_0px_#000]">
              PENDAFTARAN PANITIA
            </div>
            <h1 className="font-heading text-xl sm:text-2xl font-black text-black tracking-tight uppercase mt-1.5 drop-shadow-[0_1px_2px_rgba(255,255,255,0.9)]">
              DAFTAR AKUN BARU
            </h1>
            <p className="font-body text-xs text-black font-bold mt-0.5 drop-shadow-[0_1px_1px_rgba(255,255,255,0.8)]">
              Daftarkan akun panitia untuk mengelola turnamen di LAGAKAMI.
            </p>
          </div>

          {/* Form Fields */}
          <RegisterForm />
        </div>

        {/* Tombol Navigasi Kembali ke Beranda */}
        <div className="text-center pt-0.5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-base border-2 border-black bg-white/20 hover:bg-white/80 backdrop-blur-md px-3.5 py-1.5 font-body text-xs font-bold uppercase tracking-wider text-black shadow-[2px_2px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
            style={{ backgroundColor: 'rgba(255, 255, 255, 0.20)' }}
          >
            ← Kembali ke Beranda LAGAKAMI
          </Link>
        </div>
      </div>
    </div>
  )
}
