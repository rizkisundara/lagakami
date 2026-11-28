# Phase 04 — Penyempurnaan UI publik dan ekspor bagan

## Audit awal

- Route aktual `/turnamen/voli-antar-desa-2026` diperiksa di Chromium pada 1440 dan 390 px. Audit meliputi ringkasan, jadwal/hasil, bagan, peserta, informasi, QR, dan halaman pendaftaran tertutup.
- Browser mengunduh PDF lama dari tombol Unduh PDF Bagan. PDF A4 lanskap dirender ulang. Banner biru, bayangan offset, dan logo lama berasal dari generator ekspor. Kartu, skor, dan konektor berada di citra DOM raster. Teks pertandingan tidak tersedia sebagai teks PDF. Export menerima DOM yang mengikuti filter pool aktif.
- Bagan publik sebelumnya memakai cabang CSS pada renderer bersama dashboard. Toolbar, badge, dan gaya beberapa kartu masih berasal dari renderer lama. Belum ada fit atau layar penuh. Halaman dan formulir pendaftaran, konfirmasi, serta footer masih memakai beberapa elemen neo-brutalism.
- Pemeriksaan aplikasi aktual bersifat baca-saja. Tidak ada pendaftaran atau perubahan data.


## Implementasi

- Bagan publik menggunakan renderer Ivory Rally sendiri. Susunan babak, status, peserta, skor, BYE, dan relasi maju berasal dari model yang sama dengan ekspor.
- Kontrol mencakup pool, pilih laga, zoom, fit, reset, layar penuh, dan scroll internal. Pemenang memakai tanda centang, label, dan sorotan. Juara tetap ditampilkan jika final sudah selesai.
- PDF Edisi Digital dan Edisi Cetak dibuat dengan jsPDF dari model lengkap. Teks dan konektor berupa vektor. Logo resmi Liga Module dan logo turnamen dimuat dengan rasio asal. Bila gambar tambahan lintas-origin gagal dimuat, diagram dan logo resmi tetap diekspor.
- Edisi Cetak memakai latar putih. Jika ikhtisar melebihi A3, PDF menambahkan halaman rincian A4 per babak beserta rujukan ke nomor laga tujuan. Halaman pertama tetap berisi pohon lengkap.
- Pendaftaran, konfirmasi dan petunjuk pembayaran kini memakai gaya yang sama dengan detail. Label form terhubung ke input, error diumumkan, dan fokus pindah ke judul konfirmasi setelah berhasil. Validasi dan aksi pendaftaran tetap memakai layanan existing.
- Aset Sora normal dengan bobot 500 dan 800 dibuat dari distribusi resmi Sora. Lisensi SIL OFL ada di folder font. Logo terang diambil dari handoff yang sudah dikunci.
- Peringatan pengembangan terkait rasio logo navbar dan slot JSX server pada tab informasi diselesaikan tanpa mengubah isi informasi.

### File yang diubah

- `src/app/(public)/turnamen/[slug]/{page.tsx,daftar/page.tsx,match-center.css,rally-bracket.css}`
- `src/components/bracket/RallyBracket.tsx`
- `src/components/tournaments/{PublicTournamentTabs,MatchCenterScores}.tsx`
- `src/features/tournaments/PublicRegistrationForm.tsx` dan `src/components/layout/PublicNavbar.tsx`
- `src/lib/{rally-bracket,rally-bracket.test,export-rally-bracket}.ts`
- `public/lagakami/fonts/` dan `public/lagakami/logos/logo-horizontal-light.svg`

## QA aktual

| Pemeriksaan | Hasil |
| --- | --- |
| Semua tab pada 320, 360, 390, 430, 768, 1024, 1440, 1920 px | PASS. Ringkasan, jadwal/hasil, bagan, peserta, dan informasi dibuka di Chromium. Tidak ada overflow halaman. Bagan tetap bisa digeser. |
| Hero, navigasi dan footer | PASS. Sora termuat. Tab aktif, metadata aktual, dan footer detail diperiksa terhadap master dan screenshot. |
| Bagan aktual | PASS. 15 laga yang mencakup 16 slot, 10 peserta, enam BYE, empat babak. Pool A/B, keyboard, fokus dialog, skor, konektor, sorotan, zoom, fit, reset dan layar penuh diuji. |
| Jadwal, hasil, peserta dan detail | PASS. Filter tanggal/status, pencarian dan keadaan kosong, serta dialog detail per set diuji. |
| Live score, bagan kosong dan error | PASS pada fixture terisolasi. Best-of-five menampilkan poin set kelima dan jumlah set menang terpisah. Reduced motion terverifikasi. |
| Pendaftaran dan pembayaran | PASS. Akses tutup diverifikasi pada turnamen aktual. Form terbuka, validasi, konfirmasi berbayar, reset, dan duplikat diuji lewat aksi server existing dengan fixture terisolasi. Status pembayaran awal UNPAID terverifikasi di fixture. |
| QR, share, download dan print | PASS. QR bagan aktual didekode ke URL yang benar. Salin, unduh PNG, poster PNG, pemanggilan print, dan URL WhatsApp diuji. |
| PDF aktual dari Pool B | PASS. Kedua edisi kembali diunduh dan dirender. Semuanya memuat 15 laga, nomor, skor/status, jadwal, daftar peserta, pembaruan data, logo baru, dan konektor. Kontrol UI tidak ikut. Digital satu halaman. Cetak lima halaman, empat di antaranya A4. |
| PDF berbagai ukuran | PASS pada fixture generator asli untuk 4, 32, dan 64 slot. Ikhtisar PDF memuat masing-masing 3, 31, dan 63 laga. Cek teks, font tertanam, koordinat halaman, tumpang tindih teks, jalur vektor, dan halaman A4 dijalankan dengan PyMuPDF. |

- **PASS** TypeScript dan lint file perubahan.
- **PASS** 7 tes regresi. `node --import tsx --test src/lib/calendar-date.test.ts src/components/tournaments/match-center-data.test.ts src/lib/rally-bracket.test.ts`.
- **PASS** Build produksi Next.js langsung memakai Prisma Client existing. `npm run build` terhenti pada Prisma Generate karena DLL engine dipegang server dev. Proses build dan QA mutasi diarahkan ke loopback.
- **FAIL (existing)** Lint repo masih menemukan enam error pada operator admin, AdminShell, dan Modal.
- Pemeriksaan browser final pada halaman aktual tidak melaporkan JavaScript error. Tidak ada pengiriman WhatsApp, cetak fisik, atau pengujian pembaca layar di perangkat fisik. Klasemen dan alur pembayaran otomatis tidak hadir pada halaman/data yang diaudit.

### Bukti visual dan unduhan

| Bagian | Desktop | Ponsel |
| --- | --- | --- |
| Ringkasan | [1440 px](bukti-visual/phase-04-tournament-refinement/desktop-ringkasan.png) | [390 px](bukti-visual/phase-04-tournament-refinement/mobile-ringkasan.png) |
| Jadwal & hasil | [1440 px](bukti-visual/phase-04-tournament-refinement/desktop-jadwal-hasil.png) | [390 px](bukti-visual/phase-04-tournament-refinement/mobile-jadwal-hasil.png) |
| Bagan | [1440 px](bukti-visual/phase-04-tournament-refinement/desktop-bagan.png) | [390 px](bukti-visual/phase-04-tournament-refinement/mobile-bagan.png) |
| Peserta | [1440 px](bukti-visual/phase-04-tournament-refinement/desktop-peserta.png) | [390 px](bukti-visual/phase-04-tournament-refinement/mobile-peserta.png) |
| Informasi | [1440 px](bukti-visual/phase-04-tournament-refinement/desktop-informasi.png) | [390 px](bukti-visual/phase-04-tournament-refinement/mobile-informasi.png) |
| Pendaftaran | [1440 px](bukti-visual/phase-04-tournament-refinement/desktop-pendaftaran.png) | [390 px](bukti-visual/phase-04-tournament-refinement/mobile-pendaftaran.png) |
| Interaksi | [Layar penuh](bukti-visual/phase-04-tournament-refinement/desktop-layar-penuh.png) · [Pilihan ekspor](bukti-visual/phase-04-tournament-refinement/desktop-pilihan-ekspor.png) · [Detail laga](bukti-visual/phase-04-tournament-refinement/desktop-detail-laga.png) | [Share QR](bukti-visual/phase-04-tournament-refinement/mobile-share-qr.png) |

- Unduhan browser aktual [PDF Edisi Digital](bukti-visual/phase-04-tournament-refinement/turnamen-voli-antar-desa-digital.pdf) dan [PDF Edisi Cetak](bukti-visual/phase-04-tournament-refinement/turnamen-voli-antar-desa-print.pdf).
- Render [PDF sebelum](bukti-visual/phase-04-tournament-refinement/pdf-sebelum.png), [digital](bukti-visual/phase-04-tournament-refinement/pdf-digital.png), [cetak](bukti-visual/phase-04-tournament-refinement/pdf-cetak.png) dan [rincian A4](bukti-visual/phase-04-tournament-refinement/pdf-cetak-a4.png).
- Fixture [ikhtisar 64 slot](bukti-visual/phase-04-tournament-refinement/pdf-64-slot.png), [rincian A4 untuk 64 slot](bukti-visual/phase-04-tournament-refinement/pdf-64-detail-a4.png), [live](bukti-visual/phase-04-tournament-refinement/mobile-live-fixture.png), [bagan kosong](bukti-visual/phase-04-tournament-refinement/mobile-bagan-kosong-fixture.png), [form terbuka](bukti-visual/phase-04-tournament-refinement/mobile-form-pendaftaran-fixture.png), [konfirmasi](bukti-visual/phase-04-tournament-refinement/mobile-konfirmasi-fixture.png), [error](bukti-visual/phase-04-tournament-refinement/mobile-error-fixture.png). Fixture hanya dipakai untuk QA.

Tidak ada perubahan skema atau aturan pertandingan, commit, push, maupun deploy.

