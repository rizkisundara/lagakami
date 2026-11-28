import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Informasi Privasi',
  description: 'Informasi data yang digunakan pada pendaftaran turnamen LAGAKAMI.',
  robots: { index: false, follow: false },
}

export default function PrivacyPage() {
  return (
    <article className="rally-wrap rally-privacy">
      <p className="rally-eyebrow">LAGAKAMI · Informasi data</p>
      <h1>Privasi pendaftaran turnamen</h1>
      <p>Informasi ini menjelaskan data yang diminta pada formulir pendaftaran publik.</p>
      <section aria-labelledby="privacy-data">
        <h2 id="privacy-data">Data yang dikirim</h2>
        <p>Formulir meminta nama tim, wilayah, grup atau afiliasi, nama kapten, nama penanggung jawab, nomor WhatsApp, dan tautan logo bila disediakan.</p>
      </section>
      <section aria-labelledby="privacy-use">
        <h2 id="privacy-use">Penggunaan dan tampilan publik</h2>
        <p>Panitia menggunakan data pendaftaran untuk administrasi, komunikasi, dan konfirmasi turnamen. Halaman publik menampilkan identitas tim berupa nama, wilayah, dan logo bila tersedia. Nama kapten, nama PIC, nomor WhatsApp, dan afiliasi tidak disertakan pada daftar peserta publik.</p>
      </section>
      <section aria-labelledby="privacy-request">
        <h2 id="privacy-request">Koreksi atau penghapusan</h2>
        <p>Untuk permintaan terkait pendaftaran, hubungi panitia melalui kontak pada halaman turnamen. Masa penyimpanan data dan kanal permintaan tingkat platform belum ditetapkan dalam aplikasi; tanyakan kepada panitia sebelum mengirim data.</p>
      </section>
      <Link className="rally-button rally-primary" href="/turnamen">Kembali ke turnamen</Link>
    </article>
  )
}
