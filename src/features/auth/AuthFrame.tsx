import Image, { getImageProps } from 'next/image'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

const copy = {
  login: {
    lead: 'Di balik',
    accent: 'setiap laga.',
    description: 'Kelola turnamen voli, mulai dari pendaftaran tim sampai partai final.',
    title: 'Masuk ke akun',
    intro: 'Lanjutkan pengelolaan turnamenmu di LAGAKAMI.',
  },
  register: {
    lead: 'Arena siap.',
    accent: 'Laga dimulai.',
    description: 'Satukan tim, atur pertandingan, dan bawa kompetisi menuju final.',
    title: 'Buat akun panitia',
    intro: 'Mulai siapkan turnamen voli pertamamu.',
  },
  recovery: {
    lead: 'Di balik',
    accent: 'setiap laga.',
    description: 'Kelola turnamen voli, mulai dari pendaftaran tim sampai partai final.',
    title: 'Lupa kata sandi',
    intro: 'Masukkan email akun panitiamu untuk menerima tautan reset.',
  },
  reset: {
    lead: 'Di balik',
    accent: 'setiap laga.',
    description: 'Kelola turnamen voli, mulai dari pendaftaran tim sampai partai final.',
    title: 'Atur ulang kata sandi',
    intro: 'Buat kata sandi baru untuk akun LAGAKAMI kamu.',
  },
}

const artwork = '/lagakami/auth'
const { props: desktopPhoto } = getImageProps({
  src: artwork + '/auth-locker-desktop.webp',
  alt: '',
  width: 1122,
  height: 1402,
  loading: 'eager',
  fetchPriority: 'high',
  unoptimized: true,
})

export function AuthFrame({
  mode,
  children,
}: {
  mode: keyof typeof copy
  children: React.ReactNode
}) {
  const page = copy[mode]

  return (
    <main className="lk-auth" data-mode={mode}>
      <header className="lk-auth-top">
        <Image src="/lagakami/logos/logo-horizontal-light.svg" alt="LAGAKAMI" width={157} height={32} />
        <Link href="/" className="lk-auth-back">
          <ArrowLeft aria-hidden="true" size={16} /> Beranda
        </Link>
      </header>

      <div className="lk-auth-art">
        <picture className="lk-auth-photo">
          <source media="(max-width: 850px)" srcSet={artwork + '/auth-locker-mobile.webp'} width={960} height={461} />
          {/* The packaged WebP files are already optimized and have separate art direction. */}
          <img {...desktopPhoto} alt="" />
        </picture>
        <div className="lk-auth-sweep" aria-hidden="true" />
        <div className="lk-auth-art-top">
          <Image src="/lagakami/logos/logo-horizontal-dark.svg" alt="LAGAKAMI" width={157} height={32} />
          <span>Ivory Rally<br />Volleyball Edition</span>
        </div>
        <div>
          <div className="lk-auth-art-copy">
            <p className="lk-auth-kicker">Ruang kerja panitia</p>
            <p className="lk-auth-headline">
              <span><strong>{page.lead}</strong></span>
              <span><strong>{page.accent}</strong></span>
            </p>
            <p className="lk-auth-art-description">{page.description}</p>
          </div>
          <div className="lk-auth-art-foot">
            <strong>Satu Arena. Semua Laga.</strong>
            <span>Locker Room / 02</span>
          </div>
        </div>
      </div>

      <section aria-labelledby="auth-title" className="lk-auth-content">
        <p className="lk-auth-kicker">Portal panitia</p>
        <h1 id="auth-title">{page.title}</h1>
        <p className="lk-auth-intro">{page.intro}</p>
        {children}
      </section>

      <footer className="lk-auth-foot">
        <span>© {new Date().getFullYear()} LAGAKAMI</span>
        <strong>Satu Arena. Semua Laga.</strong>
      </footer>
    </main>
  )
}
