# LAGAKAMI — PHASE 04: PUBLIC UI/UX IMPLEMENTATION

Bertindak sebagai Senior Frontend Engineer, Senior Product/UI Engineer, Motion Designer dan QA Engineer. Implementasikan desain **Ivory Rally / Volleyball / Motion Edition** yang sudah disetujui pada repository LAGAKAMI yang sedang dibuka. Fokus pada halaman publik. Ini implementasi nyata, bukan pembuatan konsep/prototype baru.

## Input dan source of truth

Paket ada di `documents/lagakami-handoff/`. Baca `START_HERE.md`, `DESIGN_SPEC.md`, `QA_CHECKLIST.md` dan prototype final `reference/LAGAKAMI-Ivory-Rally-Motion.html` di folder tersebut. Referensi screenshot/video tersedia di `reference/visual/`; gambar hero, logo, ikon dan grafis siap integrasi ada di `assets/public/lagakami/`. Gunakan master HTML dan screenshot final Motion Edition untuk fidelity; screenshot Volleyball merupakan referensi sekunder. `reference/motion-reference.css` dan `.js` hanya referensi implementasi animasi. Jangan baca seluruh base64 atau seluruh gambar berulang kali; gunakan struktur HTML/CSS dan screenshot relevan.

## Stage A — baseline & checkpoint

Periksa `git status`, framework, route publik, public layout, design tokens, script package.json dan checkpoint `documents/phase-03-critical-fixes.md` bila ada. Jangan mengulang audit komprehensif. Catat mapping route aktual dan modul data yang harus dipertahankan. Buat/perbarui `documents/phase-04-public-redesign.md` dengan status per stage (DONE/PARTIAL/BLOCKED) dan resume instruction. Pertahankan perubahan pengguna; jangan reset/revert/stash secara paksa.

Phase 03 sebelumnya belum terverifikasi penuh. Periksa hasil dan regression test yang tersedia. Jangan menganggap Task 01–04 selesai jika tidak ada bukti. Jika bug tanggal atau aturan publikasi/pendaftaran belum selesai, prioritaskan regresi kritis pada alur terdampak sebelum mengubah flow tersebut; lanjutkan pekerjaan visual independen. Jangan mengubah aturan bisnis atau skema tanpa alasan dan persetujuan. Jangan membuat perubahan berisiko hanya untuk meniru demo. Jika DB lokal tidak tersedia, gunakan test fixtures/mocks terisolasi dan tandai pengujian yang belum dapat dijalankan.

## Stage B — foundation & homepage (prioritas pertama)

Integrasikan aset yang dibutuhkan dari `assets/public/lagakami/` ke `public/lagakami/` (atau direktori public aktual). Gunakan logo SVG compact identik prototype, hero `ivory-rally-hero.webp`, favicon dan token sesuai design spec. Jangan copy semua reference ke public. Gunakan framework, styling dan komponen existing; jangan buat aplikasi baru atau iframe prototype. Scope styling pada public layout supaya admin tidak berubah. Terapkan Sora/fallback secara benar dan dokumentasikan sumber.

Bangun homepage sedekat mungkin dengan approved Motion Edition: desktop/mobile, nav, hero immersive, akses cepat, daftar/live match, turnamen, section manfaat dan CTA akhir. Pada mobile: PLATFORM TURNAMEN BOLA VOLI, Satu Arena, Semua Laga — masing-masing satu baris pada lebar viewport normal, foto menyatu di belakang judul, bukan ditumpuk. Pertahankan jersey asli dan logo, palet #0B0F14/#A6FF00/#F5F6F7. Hubungkan seluruh CTA ke route actual. Tidak ada selector multi-sport. Data event harus asli dari service/API publik existing. Jangan mengarang live score, jumlah peserta, biaya atau tanggal.

Port motion sesuai spesifikasi: intro one-shot, kamera, headline mask/stagger, diagonal sweep, scroll reveal, hover dan reduced motion. Gunakan CSS/React ringan; tidak perlu library animasi baru. Jangan menunda interaksi atau membuat konten tidak terlihat saat JS gagal. Uji desktop/mobile, simpan screenshot sesudah, update checkpoint.

## Stage C — discovery & match center

Implementasi list turnamen, pencarian/filter, status, kartu, jadwal/hasil, match center, dan detail turnamen berdasarkan route yang ada. Gunakan data aktual; tampilkan kategori, kuota/deadline hanya bila datanya tersedia. Jika agregasi match center global belum didukung, gunakan route/data existing atau fallback jujur; catat gap sebagai pekerjaan lanjutan, bukan buat backend baru diam-diam. Bedakan poin set berjalan dan jumlah set dimenangkan; gunakan format aktual, jangan hardcode best of 3. Pertahankan server guard publikasi, auth, RLS dan mekanisme realtime existing. Hilangkan tombol simulasi score/reset dari public. Tambahkan animasi score saat data benar-benar berubah. Uji dan update checkpoint.

## Stage D — detail, bagan, peserta dan pendaftaran

Terapkan desain master pada navigasi detail, jadwal, bagan actual, peserta, info, QR/share dan form. Jangan mengubah algoritme undian atau aturan voli. Pertahankan fitur/field yang ada, validasi server, hak akses dan pembayaran. Bagan dapat digeser lokal pada ponsel; status tab aktif semantik. Terapkan success/empty/error/loading. Pendaftaran gratis/berbayar dan kontak panitia mengikuti data nyata; satu pesan sukses, nama tim/turnamen, langkah berikut, status pembayaran hanya bila diketahui. Gunakan login existing untuk portal. Uji dan update checkpoint.

## Stage E — final QA

Jalankan QA_CHECKLIST, browser desktop 1440/1024 dan mobile 320/360/390/430 (768 untuk tablet), test regresi relevan, lint/typecheck/build yang tersedia. Gunakan DB lokal/test/fixture yang terisolasi, bukan produksi. Bandingkan screenshot terhadap referensi dan rekam motion jika tersedia. Catat hasil aktual, pre-existing failure, keterbatasan, data yang belum tersedia dan file yang diubah. Pertahankan semantic accessibility dan reduced motion. Review diff, jangan publish data demo.

## Constraints & token efficiency

- Langsung implementasi bertahap, bukan proposal desain baru. Fokus hanya voli dan public UI; jangan redesign dashboard admin, rewrite backend, menambah fitur olahraga baru, atau migrasi database/region.
- Jangan paste HTML sebagai produksi. Jangan copy hash router, DOM simulation, hardcoded turnamen/skor, pendaftaran palsu, login placeholder, demo label atau kontrol replay yang mengganggu. Kode aktual menang untuk perilaku dan keamanan; prototype menang untuk tampilan.
- Jangan mengubah .env/secrets, Supabase produksi, Vercel, dependency besar, arsitektur atau skema tanpa kebutuhan yang disetujui. Jangan commit, push, deploy.
- Inspeksi hanya file relevan, reuse dependency existing, jangan ulangi audit atau membaca asset base64 berkali-kali, gunakan screenshot hanya route terdampak. Validasi terfokus per stage, full build pada akhir. Jangan mengurangi kualitas atau keamanan untuk hemat token.
- Simpan checkpoint setelah setiap stage. Jika limit/kendala, berhenti pada batas aman dengan file yang bisa di-resume dan hasil test yang nyata. Jangan menandai DONE jika belum diuji.

Mulai Stage A, lalu langsung implementasikan Stage B. Jika masih tersedia kapasitas sesi, lanjutkan C–E secara berurutan tanpa mengulang discovery. Hentikan setelah fase publik selesai; laporkan ringkas status, perubahan, pengujian, risiko dan pekerjaan tersisa. Jangan mengubah website produksi.
