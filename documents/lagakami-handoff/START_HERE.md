# LAGAKAMI — Implementation Handoff

**Desain final:** Ivory Rally / Volleyball / Motion Edition. Fokus bola voli, public UI saja. Paket disusun dari aset dan prototype yang telah disetujui, bukan redesign baru.

## Cara pakai
1. Extract folder `lagakami-handoff` dari ZIP ke folder `documents` dalam repository LAGAKAMI, sehingga `documents/lagakami-handoff/START_HERE.md` ada.
2. Buka `reference/LAGAKAMI-Ivory-Rally-Motion.html` lewat Chrome untuk master. `reference/visual/LAGAKAMI-Motion-Preview.mp4` menunjukkan motion asli dari prototype. Screenshots Motion adalah final; screenshots Volleyball memperlihatkan halaman lain sebelum tambahan motion.
3. Jalankan Codex di root repository. Tempel isi `IMPLEMENTATION_PROMPT.md` atau cukup instruksikan Codex membaca dokumen itu dan langsung mengerjakan Stage A/B. Simpan checkpoint agar dapat dilanjutkan saat kuota habis.
4. Integrasikan hanya aset dari `assets/public/lagakami/` yang benar-benar dipakai, ke `public/lagakami/`. Jangan copy folder reference/video/screenshots ke public. Jangan publish file demo.
5. Review hasil lokal terlebih dahulu. Commit/push/deploy hanya setelah persetujuan terpisah.

## Isi paket
- `IMPLEMENTATION_PROMPT.md` — prompt utama Codex.
- `DESIGN_SPEC.md` — visual lock, copy, struktur, motion dan aturan integrasi.
- `QA_CHECKLIST.md` — acceptance criteria dan regresi.
- `assets/public/lagakami/` — hero WebP asli, logo SVG/PNG, favicon/app icon, grafik, motion logo, ikon olahraga. Tidak termasuk foto sumber atau file font.
- `reference/` — prototype asli, screenshot, video, motion CSS/JS reference-only, catatan brand kit dan tokens awal.
- `MANIFEST.json` — SHA-256 dan ukuran file, untuk memastikan integritas bahan.

## Prioritas dan keputusan
- Stage A baseline, B homepage/foundation, C list/detail/match center, D bagan/registrasi, E QA. Perbaikan kritis Phase 03 wajib dipertahankan; status aktual perlu diperiksa. Jika ingin hemat kuota, prioritaskan A dan B terlebih dahulu.
- Aset hero dan compact navbar logo telah dicocokkan dengan data URI asli prototype. Paket tidak membawa ilustrasi hero eksplorasi lama. Font Sora tidak tertanam pada master; integrasi font berlisensi dan QA diperlukan.
- HTML adalah simulasi, bukan kode produksi. Data, skor, pembayaran, status, format pertandingan dan auth menggunakan sistem asli. Jangan membuat fitur yang belum didukung hanya karena muncul di mockup.
- Paket ini tidak mengubah repo, database, aplikasi production atau deployment. Belum ada pemeriksaan source code repository pada tahap handoff; pengujian integrasi dilakukan di Codex.
