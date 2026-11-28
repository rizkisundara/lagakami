# LAGAKAMI — Tournament Match Center Handoff

Extract folder `lagakami-tournament-handoff` ke `documents/` pada repository LAGAKAMI.

1. Buka `reference/LAGAKAMI-Tournament-Match-Center.html` di Chrome untuk melihat prototype. Screenshot di `reference/visual/` adalah acuan desktop, mobile, bagan, dan QR.
2. Baca `IMPLEMENTATION_PROMPT.md` dan `DESIGN_SPEC.md`. Jalankan instruksi melalui Codex CLI dari root project.
3. Gunakan `assets/public/lagakami/` hanya untuk aset yang belum ada atau belum cocok dengan master. Bandingkan hash; jangan menimpa aset homepage yang telah sesuai.
4. Jalankan `QA_CHECKLIST.md`, lalu catat hasil aktual pada `documents/phase-04-tournament-detail.md`.

## Ruang lingkup
Redesign halaman detail publik turnamen pada route dinamis yang melayani `/turnamen/voli-antar-desa-2026`, bukan hanya satu slug. Halaman lokal belum dapat diperiksa oleh pembuat prototype. Codex harus memeriksa route aktual dan seluruh state yang didukung sebelum mengubah kode. Prototype menggunakan data dan QR simulasi; bukan acuan aturan bisnis. Homepage, autentikasi, dashboard, skema database, dan backend di luar scope. Tidak ada deploy.

Prioritas sumber: kode dan data existing untuk kebenaran fungsi/otorisasi; prototype ini untuk desain detail publik; handoff homepage sebelumnya untuk identitas bersama. Jangan mengubah fitur yang berjalan demi meniru contoh demo.

Font Sora tidak dibundel. Gunakan integrasi font berlisensi yang sudah dipakai project. Jangan menggunakan QR contoh dari HTML/screenshot sebagai QR produksi. Aset hero hasil generasi AI dari referensi pengguna; pastikan izin penggunaan publik sebelum rilis. Aset master tidak diubah dalam paket ini.
