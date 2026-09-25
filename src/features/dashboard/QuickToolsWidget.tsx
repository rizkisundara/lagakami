// src/features/dashboard/QuickToolsWidget.tsx
import Link from 'next/link'
import { Shuffle, Zap, CreditCard, Users, ArrowUpRight } from 'lucide-react'

export function QuickToolsWidget() {
  const tools = [
    {
      title: 'Kocok Bagan & Smart Draw',
      description: 'Pengundian bagan sistem gugur otomatis dengan pemisahan tim sekandung ke pool berlawanan.',
      color: '#FEF08A',
      icon: Shuffle,
      href: '/admin/draw',
      cta: 'Buka Pengundian',
    },
    {
      title: 'Quick Result Pertandingan',
      description: 'Input skor wasit per set secara live atau tentukan tim pemenang 1-klik tanpa input manual.',
      color: '#E8D5FF',
      icon: Zap,
      href: '/admin/matches',
      cta: 'Kelola Pertandingan',
    },
    {
      title: 'Keuangan & Kas Turnamen',
      description: 'Audit kas registrasi tim, catat pengeluaran operasional/honor wasit, dan cetak LPJ kas.',
      color: '#FFD6CC',
      icon: CreditCard,
      href: '/admin/payments',
      cta: 'Buka Keuangan & Kas',
    },
    {
      title: 'Master Tim & Kontak PIC',
      description: 'Kelola database tim, hubungi PIC via WhatsApp, serta pantau grup afiliasi turnamen.',
      color: '#B8F5E6',
      icon: Users,
      href: '/admin/clubs',
      cta: 'Buka Master Tim',
    },
  ]

  return (
    <div className="border-3 border-black bg-white p-5 sm:p-6 shadow-[4px_4px_0px_0px_#000]">
      <div className="pb-3 mb-4 border-b-2 border-black">
        <h2 className="font-heading text-lg font-black text-black">
          FITUR & PINTASAN UTAMA
        </h2>
        <p className="font-body text-xs text-gray-600">
          Modul kerja penting untuk kelancaran turnamen
        </p>
      </div>

      <div className="space-y-3">
        {tools.map((tool) => {
          const Icon = tool.icon
          return (
            <Link
              key={tool.title}
              href={tool.href}
              className="group block border-2 border-black p-3.5 shadow-[2px_2px_0px_0px_#000] hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_0px_#000] active:translate-x-0.5 active:translate-y-0.5 transition-all"
              style={{ backgroundColor: tool.color }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 border-2 border-black bg-white flex items-center justify-center shrink-0">
                    <Icon size={14} strokeWidth={2.5} className="text-black" />
                  </div>
                  <h3 className="font-heading text-sm font-black text-black group-hover:underline">
                    {tool.title}
                  </h3>
                </div>
                <ArrowUpRight size={16} strokeWidth={2.5} className="text-black shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>

              <p className="font-body text-xs text-black/75 mt-2 line-clamp-2 leading-relaxed font-medium">
                {tool.description}
              </p>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
