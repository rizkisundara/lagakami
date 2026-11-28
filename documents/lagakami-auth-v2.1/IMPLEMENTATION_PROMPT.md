# LAGAKAMI — AUTH IVORY RALLY V2.1 / FINAL IMPLEMENTATION

Bertindak sebagai Senior Frontend Engineer, Senior UI/UX Designer, Product Designer, Motion Designer, Accessibility Specialist, dan QA Engineer.

## Tujuan
Perbaiki /login dan /register yang masih menggunakan neo-brutalism lama. Implementasikan desain The Locker Room V2.1 yang telah disetujui. Jangan mengulang desain/audit seluruh repo.

## Source of truth
`documents/lagakami-auth-v2.1/`
Baca `START_HERE.md`, `DESIGN_SPEC.md`, `QA.md`, dan `reference/LAGAKAMI-Auth-Ivory-Rally-V2.1.html`. Gunakan 4 screenshot browser pada `reference/` sebagai target visual. Folder `reference/concept-only/` hanya inspirasi, bukan master. Aset final terdapat di `assets/`. Paket ini supersedes Auth V2; paket homepage/detail turnamen tetap berlaku untuk scope masing-masing.

## Task A — baseline dan integrasi aset
- Periksa git status serta route dan layout auth aktual, termasuk komponen bersama, logo, font, background, validation dan provider existing. Jangan hapus perubahan user.
- Gunakan aset WebP desktop/mobile terbaru dan logo SVG master. Bagian depan jersey ivory: Mizuno di kanan atas sesuai artwork, logo LAGAKAMI dan tagline di tengah, TANPA NOMOR. Jangan gunakan artwork auth lama bernomor 10. Foto homepage punggung nomor 10 tidak diubah.
- Pindahkan aset yang diperlukan ke path publik mengikuti konvensi repo; hindari duplikasi aset identik. Pastikan penggunaan logo pihak ketiga tidak dianggap sponsorship dan tandai izin penggunaan komersial sebagai gate go-live. Jangan mengganti artwork tanpa persetujuan.
- Gunakan font Sora existing atau sumber resmi berlisensi; fallback sesuai spec. Scope token dan CSS pada auth agar tidak merusak halaman lain.

## Task B — implementasi UI/UX
- Buat shared AuthLayout yang konsisten untuk login dan register bila cocok dengan struktur existing.
- Ikuti split-screen desktop, panel visual mobile ringkas dengan foto dan headline menyatu, form terang, layout, spacing, logo, warna, typography, button, copywriting, dan motion master HTML.
- Gunakan field, validation, error/success, loading, password visibility, autofill, navigasi, dan recovery yang benar-benar didukung. Jangan menambah field atau link palsu. Jangan gunakan hash routing, toolbar preview, data dummy, timer simulasi, atau catatan simulasi di production.
- Gunakan API, session, provider, RBAC, CSRF, validation, redirect, registration policy, dan handling error existing. Jangan melemahkan keamanan. Hindari mengungkap keberadaan akun jika aturan keamanan existing mencegahnya. Semua tautan bekerja pada environment aktual.
- Perbaiki legacy UI pada route auth terkait yang tersedia (misalnya forgot/reset password), tanpa membangun fitur backend baru. Pastikan tidak ada logo/ilustrasi/pastel/hard shadow/font neo-brutalism lama pada scope tersebut.
- Implementasikan motion camera reveal, masked headline, form entrance, CTA dan input transition. Gunakan prefers-reduced-motion dan jangan menunda form.

## Task C — quality assurance
- Jalankan browser aktual pada localhost:3000/login dan /register serta route auth terkait yang tersedia. Uji 320, 360, 390, 430, 768, 1024 dan 1440px. Periksa tidak ada overflow, label/kontrol terbaca, logo dan tagline jersey terlihat, keyboard dan focus state, form scroll, mobile keyboard jika memungkinkan, reduced motion, serta tidak ada error console.
- Uji kosong, invalid, loading, password toggle, submit ganda, error autentikasi, autofill, redirect dan sukses menggunakan akun pengujian dan database non-produksi. Jangan memakai kredensial produksi; jangan cetak secret atau data pribadi. Jika suatu flow tidak bisa diuji, tandai BLOCKED.
- Jalankan lint, type checking, regression test relevan dan build. Ambil screenshot aktual login/register desktop dan mobile, bandingkan dengan 4 screenshot master. Jangan klaim sesuai sebelum melakukan visual QA.

## Deliverable
Checkpoint `documents/phase-04-auth-redesign.md`: root cause, daftar file yang diubah, hasil pengujian aktual, bukti screenshot, regresi, blocker, pekerjaan tersisa dan status izin logo pihak ketiga.

## Constraints
Fokus autentikasi. Pertahankan semua aturan bisnis dan hasil Phase 03/04 sebelumnya. Jangan redesign homepage, QR, bagan atau dashboard admin. Jangan rewrite backend, ganti database, ubah schema atau jalankan migration. Jangan menggunakan database produksi untuk pengujian. Jangan commit, push atau deploy. Inspeksi file terkait saja, gunakan aset dan komponen existing, jangan riset ulang, jangan menghasilkan proposal panjang. Langsung lakukan implementasi coding dan QA hingga selesai, simpan checkpoint bila kuota terbatas.
