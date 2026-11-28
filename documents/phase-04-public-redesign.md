# Phase 04 — Public redesign

- Stage A — DONE. Baseline diperiksa. Beranda /, daftar /turnamen, detail /turnamen/[slug], formulir /turnamen/[slug]/daftar dan portal /login. Prisma dan server action tetap menjadi sumber data. Perubahan Phase 03 dipertahankan. Checkpoint Phase 03 hanya memiliki bukti tes tanggal, sehingga verifikasi publikasi dan registrasi tetap terbuka.
- Stage B — PARTIAL. Implementasi berlangsung.
- Stage C–E — menunggu Stage B. Lanjutkan dari daftar publik dan detail tanpa mengulang baseline.

## Stage B

- Status PARTIAL. Home memakai shell publik bersama, logo SVG compact, favicon SVG dan hero WebP asli. CSS publik memakai warna Ivory Rally serta kamera, mask judul, sweep, reveal dan reduced motion. Font menggunakan fallback Inter/Arial karena paket tidak menyertakan Sora.
- Dashboard admin dan kode mutasi tidak disentuh. Beranda membaca turnamen voli terpublikasi dan laga live dari Prisma. Kartu liga lengkap, filter status dan agregasi jadwal/hasil masih terbuka untuk Stage C.
- ESLint terfokus, TypeScript dan tiga regression test tanggal lulus. Chromium memeriksa tujuh lebar viewport tanpa overflow dokumen, aset hero termuat, varian judul dan reduced motion benar. Uji awal menggunakan kondisi database tidak tersedia. Konflik warna judul dengan CSS global ditemukan saat review dan diperbaiki.
- Resume dari verifikasi ulang desktop/mobile dengan fixture lokal. Lanjutkan ke daftar turnamen dan detail setelah Stage B diterima. Verifikasi Phase 03 untuk jalur publik, QA lengkap dan build masih terbuka.
