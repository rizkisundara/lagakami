# Design specification — Ivory Rally Auth V2.1

## Brand dan aset
- Arena Black `#0B0F14`, Lime Sport `#A6FF00`, Ivory `#F5F6F7`, paper `#FBFBF9`, muted `#59646D`, border `#DCE0E3`.
- Typeface Sora, fallback Inter/Arial dalam prototype. Jangan mengambil file font dari paket; gunakan sumber resmi berlisensi sesuai sistem existing.
- Logo Liga Module: `assets/logo-horizontal-dark.svg` pada latar gelap, `assets/logo-horizontal-light.svg` pada latar terang. Periksa kontras aktual. `assets/favicon.svg` untuk favicon.
- `assets/auth-locker-desktop.webp` (1122 x 1402): artwork depan jersey yang disetujui; jangan regenerasi, ganti warna atau tambahkan nomor.
- `assets/auth-locker-mobile.webp` (960 x 461): crop lanskap dari master yang sama. Bagian dada, logo dan tagline tetap terlihat pada panel mobile.
- `assets/court-grid.svg` dan `assets/supergraphic-outline.svg`: opsional, bukan pengganti foto.
- Gambar sumber PNG tidak perlu disajikan ke browser produksi; gunakan WebP.

## Desktop dan tablet
Gunakan editorial split-screen dari HTML master; area visual gelap dengan foto dan logo di atas, headline di kiri bawah. Area formulir terang dengan link kembali ke beranda, label portal panitia, judul, deskripsi, input, CTA, link pindah halaman dan footer. Grid 1:1.03, padding luar 16px, visual radius 22px, padding visual 34–36px. Lebar formulir maksimum 430px. Input 51px, radius 9px, CTA minimum 52px. Headline visual responsif 42–79px, judul form 30–46px. Jangan menduplikasi headline dari panel visual ke area form. Layout tetap bisa digulir apabila konten tinggi.

## Mobile
Pada lebar <= 850px gunakan header logo dan kembali ke beranda, panel visual ringkas dengan headline di kiri dan jersey di kanan, lalu formulir; tidak ada kolom terpisah atau gambar layar penuh. Panel 177px (153px pada <=350px), margin luar 12px (9px pada <=350px). Form padding 22px (18px pada <=350px), input minimal 16px untuk mengurangi zoom otomatis pada mobile, tombol visibility 44px. Foto mobile menggunakan crop terpisah dan gradient gelap di kiri. Pastikan tagline jersey tidak tertutup copy; sesuaikan object position, jangan mengubah sumber gambar. Toolbar prototype tidak termasuk UI produksi.

## Copywriting
Login visual: “Di balik setiap laga.” / “Kelola turnamen voli, mulai dari pendaftaran tim sampai partai final.”
Login form: “Portal panitia”, “Masuk ke akun”, “Lanjutkan pengelolaan turnamenmu di LAGAKAMI.”; label Email, Kata sandi; CTA “Masuk”; “Belum punya akun? Buat akun”.
Register visual: “Arena siap. Laga dimulai.” / “Satukan tim, atur pertandingan, dan bawa kompetisi menuju final.”
Register form: “Buat akun panitia”, “Mulai siapkan turnamen voli pertamamu.”; label sesuai field existing, misalnya Nama lengkap, Email, Kata sandi, Konfirmasi kata sandi; CTA “Buat akun”; “Sudah punya akun? Masuk”.
Brand tagline: “Satu Arena. Semua Laga.” Jangan mengklaim fitur, kebijakan password, pemulihan akun, email verification atau persetujuan yang belum didukung backend. Pesan validasi dan error harus jelas, natural dan aman.

## Motion
- Image reveal: transform scale 1.05 ke 1, 1600ms, cubic-bezier(.22,1,.36,1).
- Headline: masked translateY reveal 800ms, stagger 80/180ms; jangan menghalangi form atau CTA.
- Form entrance: opacity/translateY 450ms.
- Supergraphic sweep: 1400ms, tidak looping.
- Input focus: 160ms, button micro-interaction 150–200ms, success feedback 350ms.
- prefers-reduced-motion: matikan motion non-esensial. Tidak menunggu animasi sebelum mengaktifkan form. Gunakan CSS lokal dan hindari layout shift.

## Integrasi
Gunakan komponen auth bersama untuk konsistensi tetapi scope styling agar admin dan halaman publik lain tidak berubah. Gunakan existing router/link untuk navigasi, bukan hash prototype, URL Vercel hardcoded, atau browser tab baru. Ambil policy password dari server existing. Gunakan autofill/autocomplete sesuai input. Semua field punya label yang terhubung dengan ID, pesan error terkait aria-describedby, tombol visibility memiliki accessible name, fokus keyboard terlihat, loading mencegah submit ganda. Status error dan sukses harus berasal dari hasil autentikasi aktual, bukan simulasi timer. Hapus toolbar preview dan catatan simulasi dari UI produksi.

## Hak penggunaan
Gambar AI yang disetujui memuat merek Mizuno. Tidak ada klaim kerja sama atau izin penggunaan komersial; pastikan izin sebelum go-live. Jangan mengambil aset pihak ketiga lain.
