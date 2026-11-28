# Hasil QA dan bukti

Hasil sebelum remediation tetap menjadi baseline audit. Regression test tambahan untuk AUTH-01 dan REG-01 ada pada [Phase 01](13-PHASE-01-REMEDIATION.md), menggunakan build release dan fixture lokal terisolasi.

## Metode dan sumber bukti

- Chromium aktual terhadap localhost:3000. Form dan jaringan ditangani read-only, mutasi browser menuju instance tersebut diblokir. Link eksternal diperiksa pada href atau payload lokal.
- Build release Next.js saat audit lolos kompilasi, TypeScript dan rendering route dengan env loopback. Benchmark dan fixture browser pada port 3101 memakai Prisma tiruan di memori yang memisahkan data uji dari database produksi.
- Sintetis Prisma service membuktikan hasil gratis/berbayar, tutup/unpublished, dan write akibat duplikat. Tujuh tes regresi existing lulus.
- PDF dibuka dan dirender dengan PyMuPDF. PNG dan bentuk cetak QR didekode ZXing; tidak mengandalkan inspeksi visual saja. Registry audit tidak mengubah dependensi.
- Bukti browser berisi percobaan pertama dan retest. Timeout awal pada auth/share diselesaikan dengan menunggu UI termuat. Pengamatan Tab native dijabarkan di A11Y-01. Pada bukti 404, assertion HTTP 404 memang gagal karena status 200.
- Console dev merekam tiga peringatan hidrasi pada kunjungan auth serta tiga pesan resource. Tidak ada uncaught pageerror pada rangkaian browser utama. Dampak dan sumber warning belum diisolasi.
- Uji lanjutan mengklik lima tab Match Center, tombol kembali browser, pemicu QR di navbar tab dan ringkasan, serta tautan jadwal dari pendaftaran tutup. Bukti label, landmark, dan ukuran button default turut dicatat. [Navigasi dan DOM](browser-navigation-evidence.json)
- Audit meninjau [checkpoint fase 03](../phase-03-critical-fixes.md), [Beranda](../phase-04-public-redesign.md), [Match Center](../phase-04-tournament-detail.md), [bagan dan pendaftaran](../phase-04-tournament-refinement.md), dan [autentikasi](../phase-04-auth-redesign.md). Pengujian lama dijadikan pembanding dan muncul terpisah dari hasil terbaru.

## Screenshot utama

| Surface | 1440 px | 390 px |
| --- | --- | --- |
| Beranda | [Desktop](screenshots/home-1440.png) | [Mobile](screenshots/home-390.png) |
| Daftar turnamen | [Desktop](screenshots/directory-1440.png) | [Mobile](screenshots/directory-390.png) |
| Detail / ringkasan | [Desktop](screenshots/overview-1440.png) | [Mobile](screenshots/overview-390.png) |
| Jadwal dan hasil | [Desktop](screenshots/jadwal-hasil-1440.png) | [Mobile](screenshots/jadwal-hasil-390.png) |
| Bagan | [Desktop](screenshots/bagan-1440.png) | [Mobile](screenshots/bagan-390.png) |
| Peserta | [Desktop](screenshots/peserta-1440.png) | [Mobile](screenshots/peserta-390.png) |
| Informasi | [Desktop](screenshots/informasi-1440.png) | [Mobile](screenshots/informasi-390.png) |
| Pendaftaran tutup | [Desktop](screenshots/registration-1440.png) | [Mobile](screenshots/registration-390.png) |
| Login | [Desktop](screenshots/login-1440.png) | [Mobile](screenshots/login-390.png) |
| Register | [Desktop](screenshots/register-1440.png) | [Mobile](screenshots/register-390.png) |
| Not found | [Desktop](screenshots/not-found-1440.png) | [Mobile](screenshots/not-found-390.png) |
| Dialog QR | [Desktop](screenshots/share-qr-1440.png) | [Mobile](screenshots/share-qr-390.png) |

Bukti tambahan — [menu mobile](screenshots/mobile-menu-390.png) · [empty search](screenshots/directory-empty-390.png) · [detail laga](screenshots/match-detail-390.png) · [fullscreen](screenshots/bracket-fullscreen-390.png) · [unduh PDF](screenshots/bracket-download-1440.png) · [validasi login](screenshots/login-validation-390.png) · [validasi register](screenshots/register-validation-390.png).

Fixture — [live BO5](screenshots/fixture-live-390.png) · [draft bagan](screenshots/fixture-draft-bracket-390.png) · [bagan kosong](screenshots/fixture-empty-bracket-390.png) · [error](screenshots/fixture-error-390.png) · [konfirmasi gratis](screenshots/fixture-audit-free-confirmation-390.png) · [konfirmasi berbayar](screenshots/fixture-audit-paid-5-confirmation-390.png) · [bagan 32 slot](screenshots/fixture-bracket-32-390.png) · [bagan 64 slot](screenshots/fixture-bracket-64-390.png).

## Keterbatasan

Kondisi produksi yang tidak dapat diverifikasi meliputi HTTPS/domain, RLS, header edge, aksesibilitas sistem operasi, pembayaran asli, email aktivasi, verifikasi login provider saat audit ini, perangkat fisik, latensi skor sejak update, trafik besar, dan printer. Status PARTIAL/BLOCKED/NOT APPLICABLE tercantum di [coverage matrix](02-COVERAGE-MATRIX.csv). Tidak ada klaim seluruh aplikasi compliant, aman, atau selesai diuji. Source aplikasi dan database konfigurasi asli tidak dimodifikasi.

[Bukti browser](browser-evidence.json) · [Targeted](browser-targeted-evidence.json) · [Service](isolated-service-evidence.json) · [Release fixture](production-fixture-evidence.json) · [Ekspor](export-evidence.json) · [Dependensi](dependency-evidence.json)

