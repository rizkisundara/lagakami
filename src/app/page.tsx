// src/app/page.tsx — Landing page publik LAGAKAMI
import Link from 'next/link'
import Image from 'next/image'
import {
  Trophy,
  Shuffle,
  CreditCard,
  BarChart2,
  QrCode,
  Globe,
  Database,
  ArrowRight,
  Sparkles,
} from 'lucide-react'

export default function HomePage() {
  return (
    <div className="space-y-16 sm:space-y-24 pb-20">
      {/* Hero Section with hero-homepage.jpg as full background */}
      <section className="relative overflow-hidden border-b-4 border-black bg-[#FEF08A] min-h-[480px] sm:min-h-[540px] lg:min-h-[600px] flex items-center shadow-[0_4px_0px_0px_#000]">
        {/* Background Image: Hero Arena Volleyball via Next.js Image */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/hero-homepage.jpg"
            alt="Arena Pertandingan Bola Voli LAGAKAMI"
            fill
            priority
            className="object-cover object-[72%_center] lg:object-right"
            sizes="100vw"
          />
        </div>

        {/* Ambient Gradient Overlay:
            Translucent and soft so the 3D volleyball court, net, and trophies shine through */}
        <div className="absolute inset-0 z-[1] bg-gradient-to-b from-[#FEF08A]/50 via-[#FEF08A]/20 to-[#FEF08A]/65 lg:bg-gradient-to-r lg:from-[#FEF08A] lg:from-30% lg:via-[#FEF08A]/80 lg:via-55% lg:to-transparent pointer-events-none" />

        {/* Front Content (Directly on Background — Zero Card Wrapper, Clean & Rapi) */}
        <div className="relative z-10 mx-auto max-w-6xl w-full px-4 sm:px-6 py-10 sm:py-16 lg:py-20">
          <div className="max-w-2xl space-y-4 sm:space-y-5 text-left">
            
            {/* Main Headline: Bold Neo-Brutalist Sticker Blocks (Yellow & Mint) */}
            <h1 className="font-heading text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black uppercase text-black leading-tight sm:leading-[1.1] tracking-tight">
              <span className="inline-block rounded-base border-3 border-black bg-[#FEF08A] px-3 sm:px-4 py-1 sm:py-1.5 shadow-[4px_4px_0px_0px_#000]">
                KELOLA TURNAMEN
              </span>
              <br />
              <span className="inline-block mt-2 rounded-base border-3 border-black bg-[#B8F5E6] px-3 sm:px-4 py-1 sm:py-1.5 shadow-[4px_4px_0px_0px_#000]">
                LEBIH CEPAT &amp; CERDAS
              </span>
            </h1>

            {/* Tactile Colorful Neo-Brutalist CTA Buttons (Vibrant Theme Colors: Yellow & Mint) */}
            <div className="pt-2 sm:pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
              <Link
                href="/turnamen"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-base border-3 border-black bg-[#FEF08A] hover:bg-[#FDE047] px-6 sm:px-7 py-3 font-heading text-xs sm:text-sm font-black uppercase tracking-wider text-black shadow-[4px_4px_0px_0px_#000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none transition-all text-center cursor-pointer"
              >
                Lihat Daftar Turnamen <ArrowRight size={16} />
              </Link>
              <Link
                href="/login"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-base border-3 border-black bg-[#B8F5E6] hover:bg-[#86efac] px-6 sm:px-7 py-3 font-heading text-xs sm:text-sm font-black uppercase tracking-wider text-black shadow-[4px_4px_0px_0px_#000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none transition-all text-center cursor-pointer"
              >
                Portal Panitia Turnamen
              </Link>
            </div>

          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center mb-10 sm:mb-14 space-y-3">
          <div className="inline-block rounded-base border-2 border-black bg-[#E8D5FF] px-3.5 py-1 font-heading text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000]">
            FITUR UNGGULAN
          </div>
          <h2 className="font-heading text-2xl sm:text-4xl md:text-5xl font-black uppercase text-black tracking-tight">
            DIRANCANG UNTUK PANITIA TURNAMEN
          </h2>
          <p className="font-body text-xs sm:text-sm text-gray-700 max-w-xl mx-auto font-medium">
            Semua kebutuhan pengelolaan turnamen voli dalam satu platform yang praktis, terintegrasi, dan mudah digunakan.
          </p>
        </div>

        <div className="grid gap-5 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              number: '01',
              icon: Trophy,
              title: 'Bagan Pertandingan Otomatis',
              desc: 'Susun bagan pertandingan secara otomatis, bagikan dengan mudah, dan hadirkan akses instan melalui QR Code untuk peserta dan penonton.',
              bgColor: '#FEF08A',
            },
            {
              number: '02',
              icon: Shuffle,
              title: 'Pengundian Tim Secara Acak',
              desc: 'Lakukan pengundian tim secara otomatis dan acak untuk menentukan posisi pada bagan pertandingan dengan lebih cepat dan transparan.',
              bgColor: '#E8D5FF',
            },
            {
              number: '03',
              icon: CreditCard,
              title: 'Kelola Keuangan Turnamen',
              desc: 'Catat pemasukan dan pengeluaran turnamen dengan mudah, lengkap dengan laporan keuangan yang dapat diekspor ke PDF.',
              bgColor: '#D4F5C4',
            },
            {
              number: '04',
              icon: BarChart2,
              title: 'Live Score & Hasil Pertandingan',
              desc: 'Perbarui skor pertandingan secara langsung dan biarkan peserta maupun penonton melihat hasilnya melalui halaman publik.',
              bgColor: '#BAE6FD',
            },
            {
              number: '05',
              icon: Database,
              title: 'Riwayat & Data Turnamen',
              desc: 'Simpan seluruh data turnamen dalam satu tempat sebagai arsip dan database bagi panitia maupun lembaga penyelenggara.',
              bgColor: '#FFD6CC',
            },
            {
              number: '06',
              icon: QrCode,
              title: 'Semua Pertandingan dalam Satu Tautan',
              desc: 'Bagikan tautan publik dan biarkan penonton mengikuti perjalanan turnamen, mulai dari bagan hingga hasil pertandingan.',
              bgColor: '#FFD6E0',
            },
          ].map((feature) => {
            const Icon = feature.icon

            return (
              <div
                key={feature.title}
                className="group relative rounded-base border-3 border-black p-5 sm:p-6 shadow-[4px_4px_0px_0px_#000] flex flex-col justify-between transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000]"
                style={{ backgroundColor: feature.bgColor }}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="inline-flex size-12 items-center justify-center rounded-base border-2 border-black bg-white shadow-[2px_2px_0px_0px_#000] group-hover:scale-105 transition-transform">
                      <Icon size={24} className="text-black" />
                    </div>
                    <span className="font-heading text-lg font-black text-black/30">
                      {feature.number}
                    </span>
                  </div>
                  <h3 className="font-heading mb-2 text-lg font-black uppercase text-black">
                    {feature.title}
                  </h3>
                  <p className="font-body text-xs sm:text-sm text-black/85 font-medium leading-relaxed">
                    {feature.desc}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Bottom Neo-Brutalist CTA Banner */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="rounded-base border-4 border-black bg-[#FEF08A] p-6 sm:p-10 shadow-[6px_6px_0px_0px_#000] sm:shadow-[8px_8px_0px_0px_#000] flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <span className="inline-block rounded-base border-2 border-black bg-[#B8F5E6] px-2.5 py-0.5 font-heading text-[10px] font-black uppercase tracking-wider text-black shadow-[2px_2px_0px_0px_#000]">
              MULAI SEKARANG
            </span>
            <h3 className="font-heading text-2xl sm:text-3xl font-black uppercase text-black tracking-tight">
              Siap Gelar Turnamen Voli Anda?
            </h3>
            <p className="font-body text-xs sm:text-sm font-semibold text-black/80 max-w-lg">
              Buat turnamen baru, undang peserta lewat link WhatsApp, dan undi bagan otomatis tanpa ribet.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
            <Link
              href="/turnamen"
              className="w-full sm:w-auto inline-flex min-h-[46px] items-center justify-center gap-2 rounded-base border-2 border-black bg-[#B8F5E6] hover:bg-[#86efac] px-6 py-2.5 font-heading text-xs font-black uppercase tracking-wider text-black shadow-[3px_3px_0px_0px_#000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[1px_1px_0px_0px_#000] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all text-center"
            >
              Lihat Turnamen
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto inline-flex min-h-[46px] items-center justify-center gap-2 rounded-base border-2 border-black bg-[#E8D5FF] hover:bg-[#d8b4fe] px-6 py-2.5 font-heading text-xs font-black uppercase tracking-wider text-black shadow-[3px_3px_0px_0px_#000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[1px_1px_0px_0px_#000] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all text-center"
            >
              Masuk Portal Panitia →
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

