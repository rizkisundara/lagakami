# Phase 04 — Detail turnamen publik

## Task 01 — Baseline

- Route dinamis: `/turnamen/[slug]`. Prisma membatasi turnamen ke `isPublished` dan `deletedAt: null`. Pendaftaran langsung dan aksi registrasi memiliki pemeriksaan sendiri.
- Data berasal dari query turnamen dan `getBracketByTournamentId`. Renderer bagan, filter pool, PDF, QR pendaftaran, poster cetak, dan WhatsApp sudah tersedia. Penyimpanan skor menginvalidasi tag cache bracket dan turnamen. Tidak ditemukan langganan push pada halaman publik.
- Handoff, master HTML, dan referensi desktop/ponsel diperiksa. Hash hero sumber cocok dengan handoff. Perubahan pengguna dari Phase 03 dan Ivory Rally dipertahankan.
- Baseline browser dengan DB asli tidak dijalankan karena konfigurasi workspace mengarah ke Supabase remote. QA akan memakai proses Next.js terisolasi dan fixture lokal.

## Task 02 — UI dan integrasi data

- Hero, metadata, statistik, bagian sticky, ringkasan, pertandingan, peserta, informasi, dan pendaftaran diimplementasikan pada route dinamis.
- Data dari query Prisma yang sama, dengan proyeksi daftar peserta publik. Skor dan pemenang berasal dari bagan, termasuk status tunda/batal dan rincian set tanpa batas best of three. Skeleton dan error boundary tersedia.

## Task 03 — Motion dan fitur pendukung

- Hero, tab, angka, konektor, dan dialog menggunakan animasi ringan yang mengikuti reduced motion. Angka bergerak hanya ketika nilai berubah.
- Renderer dan ekspor PDF lama dipakai melalui varian publik. Konektor publik memakai ID relasi pemenang/pecundang, bukan posisi perkiraan. QR memakai origin browser, quiet zone empat modul, dan target turnamen/bagan/pendaftaran yang berlaku.
- Cache dan invalidasi existing dipertahankan. Penyegaran halaman aktif setiap 30 detik dan pada kembali online/aktif membaca ulang data server. Tidak ada layanan push publik pada baseline.

## Task 04 — Integrasi fungsional

- Tag revalidasi, mekanisme server penyimpanan skor, akses turnamen terbit, batas registrasi, tautan pendaftaran, dan aksi Phase 03 tetap digunakan.
- Peserta hanya membawa nama, wilayah, logo, dan ID entri. Jadwal/status dan skor set diturunkan dari objek pertandingan yang tersedia. Tidak ada kuota, tenggat, poster khusus, atau layanan push publik pada model/alur yang dipakai.
- Bagan publik mendukung pilih laga, sorotan relasi aktual termasuk perebutan tempat ketiga, skala, reset, scroll internal, dan PDF. QR juga mempertahankan target formulir pendaftaran, poster unduh, cetak, dan WhatsApp.
- File utama: `src/app/(public)/turnamen/[slug]/{page,loading,error}.tsx`, `match-center.css`, `src/components/tournaments/{PublicTournamentTabs,MatchCenterScores,MatchCenterShare,MatchCenterDialog}.tsx`, `match-center-data.ts` dan pengujiannya, serta varian publik `src/components/bracket/BracketView.tsx`.

## Task 05 — QA aktual

Pengujian browser memakai build Next.js di port 3101 dengan fixture Prisma lokal yang mengembalikan dua turnamen publik, satu turnamen privat, dan satu kegagalan sementara. URL database dan Supabase untuk build serta fixture diarahkan ke loopback. Data fixture, paket decoder sementara, dan server QA tidak digunakan oleh aplikasi.

| Pemeriksaan | Hasil | Bukti |
| --- | --- | --- |
| Identitas dan perbandingan master | PASS | SHA-256 logo horizontal dan hero cocok dengan handoff. Screenshot aktual diperbandingkan dengan referensi desktop dan ponsel. Sora memakai fallback Inter atau Arial jika tidak terpasang. |
| Route dinamis, akses, dan fallback | PASS | Dua slug publik dirender. Slug hilang dan privat ditolak, termasuk form privat. Skeleton diverifikasi dengan JS dimatikan. Kegagalan fixture pulih melalui Coba lagi. |
| Responsif dan teks panjang | PASS | 320, 360, 390, 430, 768, dan 1440 px di Chromium. Halaman tidak meluber horizontal. Bagan dapat digeser di dalam kontainer. Nama panjang tetap membungkus. |
| Navigasi dan pencarian | PASS | Deep link `#bagan`, history kembali, tab aktif, filter tanggal/status, dan pencarian peserta diuji. Marker data privat pada peserta tidak ikut terkirim ke browser. |
| Pertandingan dan pembaruan | PASS | Dua live, jadwal, hasil, tanpa live/jadwal/bagan/peserta, dan best of five diuji. Poin set berjalan terpisah dari skor set. Perubahan poin fixture terdeteksi lewat penyegaran dan memicu animasi angka. Tidak ada tombol edit publik. |
| Bagan | PASS | Delapan konektor aktual, dua cabang perebutan tempat ketiga, pemilihan dengan keyboard, sorotan jalur, skala +/-/reset, dan unduhan PDF terverifikasi. |
| QR dan berbagi | PASS | jsQR mendekode PNG untuk turnamen, bagan, dan daftar. Clipboard, unduhan QR, poster PNG, Esc, dan fokus kembali teruji. Quiet zone konfigurasi empat modul. |
| Akses pendaftaran dan Phase 03 | PASS untuk akses | Form terbuka tampil. Turnamen tutup dan privat tidak memberi akses form. Biaya gratis/berbayar diambil dari fixture. Validasi, submit sukses, dan perubahan status pembayaran tidak dijalankan. |
| Motion dan regresi dasar | PASS | Reduced motion menonaktifkan animasi hero. Tidak ada pageerror pada putaran QA final. Beranda tetap memakai gaya publik existing dan admin tanpa sesi dialihkan ke login. Dashboard dengan akun tidak diuji. |
| Perangkat fisik dan kuota | NOT RUN | Tidak ada uji kamera/cetak fisik. Kuota penuh dan tenggat tidak tersedia pada model/alur pendaftaran yang digunakan. |

### Perintah

- **PASS** `node --import tsx --test src/lib/calendar-date.test.ts src/components/tournaments/match-center-data.test.ts` — 5 tes lulus.
- **PASS** `node node_modules/typescript/bin/tsc --noEmit --incremental false` dan pemeriksaan TypeScript dalam build final.
- **PASS** ESLint untuk route detail dan komponen yang diubah.
- **FAIL (existing)** `npm run lint -- --quiet` — 6 error di halaman operator, AdminShell, dan Modal yang sudah ada.
- **FAIL (lingkungan)** `npm run build` — tahap Prisma generate terhalang file query engine Windows yang sedang dipakai. **PASS** `node node_modules/next/dist/bin/next build` menggunakan Prisma Client yang sudah ada dan koneksi diarahkan ke loopback. Build produksi Next.js berhasil.
- **PASS** `git diff --check` — peringatan normalisasi LF/CRLF saja.

### Bukti visual (fixture lokal)

- [Desktop 1440 px](bukti-visual/phase-04-tournament-detail/desktop.png)
- [Ponsel 390 px](bukti-visual/phase-04-tournament-detail/mobile.png)
- [Bagan ponsel](bukti-visual/phase-04-tournament-detail/mobile-bagan.png)
- [Dialog QR ponsel](bukti-visual/phase-04-tournament-detail/mobile-qr.png)

Tidak ada perubahan skema, commit, push, deploy, atau pengujian terhadap database produksi.
