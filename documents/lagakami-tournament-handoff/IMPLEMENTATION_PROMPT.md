# LAGAKAMI — Tournament Match Center implementation

Bertindak sebagai Senior Frontend Engineer, UI/UX Engineer, Product Designer, Motion Designer dan QA Engineer. Langsung implementasikan redesign detail turnamen publik berdasarkan paket ini.

## Sumber
- `documents/lagakami-tournament-handoff/DESIGN_SPEC.md`
- `documents/lagakami-tournament-handoff/reference/LAGAKAMI-Tournament-Match-Center.html`
- `documents/lagakami-tournament-handoff/reference/visual/`
- `documents/lagakami-tournament-handoff/assets/public/lagakami/`
- `documents/lagakami-tournament-handoff/QA_CHECKLIST.md`

## Task 1 — baseline
Periksa git status tanpa menghapus perubahan yang ada. Identifikasi route publik dinamis yang melayani `/turnamen/voli-antar-desa-2026`, komponen, service/API, data shape, aturan publikasi/registrasi, realtime, format bracket dan QR. Jika aplikasi berjalan dan database dipastikan lokal/tes, inspeksi browser desktop/mobile; bila tidak dapat diuji dengan aman, dokumentasikan. Jangan mengulang audit repo atau branding. Periksa checkpoint Phase 03 serta redesign publik sebelumnya apabila tersedia.

## Task 2 — implementasi
Port desain hero, metadata, summary stats, sticky tabs, pusat pertandingan, hasil/jadwal, bagan, peserta, informasi, CTA pendaftaran, dan dialog QR. Pertahankan semua fungsi existing. Gunakan logo/hero asli, design token dan komponen publik existing; jangan menyalin dummy data, hash router, script simulasi, QR statis, placeholder auth, atau link demo dari HTML. Jangan memasukkan logo baru. Gunakan route/slug dinamis. Scoreboard menampilkan poin set berjalan dan skor set terpisah, berdasarkan data/aturan voli aktual. Pertahankan format dan aturan kompetisi yang didukung, termasuk bukan best of 3. Gunakan state nyata untuk live, status registrasi, dan pembayaran. Pertahankan akses langsung dan enforcement server untuk publikasi/pendaftaran. QR harus dibuat dari URL publik aktual dengan tujuan turnamen/bagan yang benar. Motion sesuai prototype, ringan, responsive, reduced-motion.

## Task 3 — QA dan checkpoint
Uji berdasarkan QA_CHECKLIST.md; jalankan lint, type checking, regression test relevan, dan build melalui scripts existing. Ambil screenshot desktop/mobile untuk halaman terdampak, bandingkan dengan master. Simpan `documents/phase-04-tournament-detail.md` setelah tiap task: status, file berubah, tes aktual, bukti visual, gap/risiko. Jangan menyatakan lulus jika tidak diuji.

## Batasan dan efisiensi
- Scope hanya detail publik semua turnamen voli dan komponen bersama yang diperlukan, tanpa merusak homepage/login/dashboard yang sudah berjalan.
- Pertahankan framework, arsitektur, schema Prisma, data, autentikasi, akses/permission, API dan aturan bisnis. Hindari perubahan schema/backend; dokumentasikan blocker jika benar-benar diperlukan.
- Jangan mengakses DB produksi untuk pengujian, melakukan reset/migrasi/seed produksi, commit, push, atau deploy. Jangan hentikan semua proses Node atau hapus pekerjaan user.
- Inspeksi hanya file relevan; gunakan aset dan komponen existing, jangan ulangi discovery/desain, jangan menambah dependency berat. Jika waktu/kuota terbatas, selesaikan core detail dan navigasi, lalu scoreboard/jadwal/bagan, kemudian QR dan QA; checkpoint setiap tahap.
- Jalankan langsung, bukan sekadar proposal. Jika ada konflik/ketidakpastian bisnis yang berisiko, pertahankan perilaku existing dan laporkan gap. Jika aman, teruskan bagian lain.
- Hentikan setelah redesign detail turnamen dan QA scope ini. Tidak perlu redesign login/register/admin.
