# QA & acceptance criteria — Public redesign

Catat PASS / FAIL / BLOCKED dan bukti per tahap; jangan menandai PASS tanpa menjalankan pemeriksaan.

## Regression gate
- [ ] Identifikasi branch, git status, perubahan kerja milik pengguna dan status checkpoint Phase 03. Pertahankan semuanya.
- [ ] Turnamen dengan/tanpa tanggal dapat diedit, disimpan dan dimuat ulang; tanggal kalender Asia/Jakarta tidak bergeser. Jalankan test tanggal existing.
- [ ] Aturan draft/public/registrasi sesuai kebijakan server; draft tidak bocor di daftar, slug atau endpoint pendaftaran. Akses internal berizin tetap bekerja.
- [ ] Hak akses, auth, RLS, API, pendaftaran, pembayaran dan live score existing tidak melemah. Jangan mengganti validasi backend dengan validasi UI.

## Visual and responsive
- [ ] Master dibandingkan setelah animasi selesai. Desktop 1440, 1024; tablet 768; mobile 430, 390, 360, 320.
- [ ] Logo exact SVG, jersey ivory nomor 10, warna, CTA dan hierarki sama dengan Motion Edition.
- [ ] Mobile hero satu komposisi; eyebrow satu baris dan kedua judul masing-masing satu baris pada viewport normal. Tidak clipping/overflow horizontal; CTA dapat disentuh.
- [ ] Navbar/mobile menu, focus visible, tab keyboard, label input, error semantics, alt text, status bukan warna saja; zoom/reflow dan target WCAG 2.2 AA. Tidak mengklaim sertifikasi hanya karena test otomatis lulus.
- [ ] Tidak ada overflow dokumen; hanya bagan atau list yang memang dirancang untuk scroll internal. Nama tim panjang tidak terpotong secara tidak terbaca.
- [ ] Sora berhasil dimuat atau fallback dicatat; kontras foreground/background dicek, termasuk teks di atas foto dan WhatsApp.

## Functional public flows (isolated test data)
- [ ] Navigasi, back, deep links, search/filter dan empty/error/loading state; tautan portal ke auth nyata.
- [ ] Draft tersembunyi; turnamen public closed tidak menerima registrasi; pertandingan public selesai tetap dapat dilihat.
- [ ] Skor poin/set, rincian set, status dan format dari sumber data; real-time update atau mekanisme refresh yang sudah ada. Uji reconnect/empty live state jika mekanisme mendukungnya. Tidak ada skor/fakta dummy pada produksi.
- [ ] Jadwal, bagan, QR/share dan peserta bekerja; mobile bracket scroll lokal.
- [ ] Pendaftaran gratis, berbayar dengan kontak valid, berbayar tanpa kontak; server error, duplicate submission, validation, loading; sukses hanya setelah server berhasil. Status pembayaran hanya jika diketahui.
- [ ] Admin dapat masuk dan fungsi existing tetap berjalan; tidak ada redesign admin.

## Motion and performance
- [ ] Intro sekali per kunjungan, headline reveal, kamera, sweep, scroll stagger, hover desktop dan success feedback sesuai referensi.
- [ ] Score animation hanya saat data asli berubah; tidak menghentikan update atau fokus pengguna. Tidak ada kontrol operator di public.
- [ ] prefers-reduced-motion mematikan motion non-esensial, konten tetap tersedia. Tidak ada layout shift besar saat reveal.
- [ ] Hero WebP teroptimasi, tidak ada request aset 404, tidak ada JS/hydration error. Tidak ada paket animasi baru tanpa alasan.

## Final verification
- [ ] Jalankan command lint, typecheck, test relevan dan build sesuai package.json (jangan mengasumsikan script ada). Catat output ringkas dan pre-existing failures.
- [ ] Browser screenshots dari halaman yang diubah, desktop/mobile, dengan data lokal/fixture terisolasi. Untuk intro, rekam video singkat atau bukti keyframe jika tooling tersedia.
- [ ] Review git diff: tidak ada secret, mock data produksi, perubahan tidak terkait, migrasi tanpa izin, duplikasi codebase atau aset demo yang terpublikasi.
- [ ] Perbarui `documents/phase-04-public-redesign.md` dengan status, file, test aktual, risiko dan langkah berikutnya. Tidak commit/push/deploy sampai diminta.
