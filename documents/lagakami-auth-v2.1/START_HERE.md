# LAGAKAMI — Ivory Rally Auth V2.1 / The Locker Room

Paket ini menggantikan referensi **Auth V2** sebelumnya, khusus login dan register. Tidak menggantikan paket homepage, detail turnamen atau QR.

## Cara menggunakan
1. Extract ZIP ke folder `documents/` pada repo LAGAKAMI; folder hasil extract harus `documents/lagakami-auth-v2.1/`.
2. Buka `reference/LAGAKAMI-Auth-Ivory-Rally-V2.1.html` di browser. Pilih Login atau Register di toolbar preview. Gunakan data contoh, bukan kredensial asli. Semua aset dan interaksi demo tertanam di file HTML.
3. Jalankan instruksi `IMPLEMENTATION_PROMPT.md` melalui Codex pada root repo.
4. Implementasi harus menggunakan backend, field, aturan bisnis, keamanan, dan autentikasi existing. Jangan menyalin autentikasi simulasi.

## Urutan sumber acuan
- Master implementasi: `reference/LAGAKAMI-Auth-Ivory-Rally-V2.1.html` dan 4 screenshot browser dalam folder `reference/`.
- `DESIGN_SPEC.md`: detail visual, responsivitas dan motion.
- `assets/`: aset web yang siap dipakai. Logo SVG dan favicon asli dari Brand Kit V2.
- `reference/approved-jersey-artwork.png`: gambar sumber resolusi asli.
- `reference/concept-only/`: dua mockup AI eksplorasi terdahulu, bukan master layout. Jangan menyalin bentuk logo, layout diagonal atau teks ganda dari mockup tersebut ke aplikasi.
- `QA.md`: hasil pengujian prototype, bukan bukti aplikasi production.
- `MANIFEST.json`: hash SHA-256 setiap file (selain manifest itu sendiri).

## Keputusan terkunci
Jersey bagian depan berwarna ivory dengan brush biru/oranye dan aksen lime. Logo Mizuno di dada kanan atas sesuai gambar yang disetujui, logo LAGAKAMI dan tagline di tengah, tanpa nomor punggung di bagian depan. Jangan memakai gambar jersey lama bernomor 10 pada login/register. Logo website terpisah dan menggunakan SVG master; foto homepage yang memperlihatkan punggung nomor 10 tetap dipertahankan.

## Batasan dan hak penggunaan
Artwork merupakan gambar hasil generasi AI, bukan foto jersey resmi. Logo Mizuno merupakan merek pihak ketiga. Pastikan izin penggunaan yang sesuai sebelum publikasi komersial; jangan menyiratkan sponsorship atau kerja sama tanpa dasar. Jika izin tidak tersedia, siapkan versi tanpa logo pihak ketiga melalui persetujuan pemilik proyek. Sora tidak dibundel; gunakan sumber resmi berlisensi atau font Sora existing. Tidak ada perubahan repository, database, autentikasi, atau deployment.
