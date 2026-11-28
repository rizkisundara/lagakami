# LAGAKAMI — Brand Asset Kit V2.0 / Liga Module

Paket vektor produksi awal, diturunkan dari board logo yang telah disetujui. Batang diagonal L dominan; bidang bawah lebih ramping dan mendatar. Logo bukan desain baru. Simbol dibuat ulang dengan kurva Bezier berdasarkan referensi raster; wordmark ditelusuri dan dirapikan menjadi path; tagline disusun ulang dalam outline Inter Medium Italic dengan tracking yang mengacu pada referensi. Karena referensi bukan master vektor, hasil merupakan rekonstruksi, bukan file asli yang identik matematis.

## Pemakaian utama
- Latar gelap: `01-logos/logo-primary-dark.svg` atau `logo-horizontal-dark.svg` untuk navbar.
- Latar terang: `01-logos/logo-primary-light.svg`; pada ukuran kecil gunakan varian horizontal tanpa tagline.
- Favicon: `02-icons/favicon.svg` atau `favicon.ico`; ikon PWA: app-icon-dark-192.png dan app-icon-dark-512.png.
- Animasi: `04-motion/logo-reveal-dark.svg` / `logo-reveal-light.svg`; dimainkan sekali ketika dimuat, mengikuti reduced motion jika didukung browser. Tidak perlu Lottie runtime.
- UI: impor `07-tokens/brand-tokens.css` dan muat Sora dari sumber font berlisensi. Font tidak dibundel. Wordmark adalah outline, bukan Sora atau font live yang diklaim identik.
- SVG logo memakai path dengan latar transparan. PNG tersedia sebagai raster transparan. Ikon app sengaja memakai bidang latar.

## Aturan visual
- Warna inti: Arena Black #0B0F14, Lime Sport #A6FF00, Ivory #F5F6F7.
- Jangan membesarkan bidang lime, mengubah sudut, menambah outline, stroke, glow, atau meregangkan mark.
- Gunakan logo putih/lime pada latar gelap, hitam/lime pada latar terang, versi satu warna untuk produksi monokrom. Lime tidak digunakan sebagai teks kecil di atas ivory; gunakan warna gelap untuk teks.
- Usulan batas awal: logo tanpa tagline minimal 120 px lebar, logo dengan tagline minimal 240 px, simbol minimal 24 px. Favicon gunakan ikon khusus 16/32 px. Sisakan clear space sekitar seperempat tinggi simbol. Ini pedoman awal yang perlu diuji pada konteks penerapan.
- Hero visual, pola, ikon, motion, dan template sosial merupakan aset usulan produksi awal, bukan bentuk logo baru atau mockup yang sudah disetujui pengguna.

## Isi paket
01 logos: master, horizontal, vertikal, monokrom, simbol, wordmark, SVG/PNG.
02 icons: app icon, favicon SVG/ICO/PNG.
03 graphics: supergraphic, outline, module pattern, court grid, motion accent.
04 motion: animated SVG.
05 hero: arena editorial SVG dan WebP, desktop dan mobile. Aset ilustrasi geometris orisinal; bukan foto pertandingan.
06 social: template SVG dengan nama/skor contoh; dapat diedit dalam editor SVG. Font fallback digunakan pada preview.
07 tokens: CSS/JSON.
08 guide: preview dan pembanding dengan sumber.
09 support icons: ikon garis reusable 24px.

Tidak mengubah repository, aplikasi, Vercel, atau database. Tidak ada pemeriksaan merek dagang atau riset pengguna tambahan. Tidak ada file font dalam paket. Verifikasi keterbacaan pada perangkat nyata dan integrasi akhir tetap diperlukan.
