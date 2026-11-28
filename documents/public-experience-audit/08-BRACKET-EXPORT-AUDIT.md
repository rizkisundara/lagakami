# Audit bagan, download, QR, dan cetak

## Bagan aktual

- Target `/turnamen/voli-antar-desa-2026#bagan` pada Chromium. Empat babak, 15 laga, 10 tim, 6 BYE. Slot yang belum terisi tetap kosong. Final tersedia tanpa juara karena laga final belum selesai.
- Kontrol pemilihan laga, zoom, fit/reset, scroll dan fullscreen diperiksa. Viewport bagan pada lebar 390 px adalah 330 px dengan scrollWidth 1042 px dan scrollLeft 180 px setelah digeser. Fit turun ke 28%. Tiga pilihan pool termasuk Semua tersedia pada data.
- Bagan kosong direproduksi di build fixture. Bagan DRAFT terpapar pada fixture turnamen published, BR-01. Final dan pengumuman juara belum tersedia pada event aktual. Final selesai dan tampilan juara diuji di fixture.

## Ukuran 32 dan 64 slot

Kedua fixture memakai build release di 390 px, dengan nama tim panjang, laga final selesai, diagram internal yang tetap dapat digeser dan halaman tanpa overflow. Unduhan Edisi Cetak dari browser memuat 31 dan 63 nomor laga lengkap pada ikhtisar. PyMuPDF membaca 7 dan 11 halaman tanpa kata keluar dari bounds ikhtisar.

- [PDF 32 slot](exports/fixture-32-slot-print.pdf) · [Render ikhtisar](screenshots/fixture-32-slot-pdf-overview.png) · [A4 final](screenshots/fixture-32-slot-pdf-a4.png)
- [PDF 64 slot](exports/fixture-64-slot-print.pdf) · [Render ikhtisar](screenshots/fixture-64-slot-pdf-overview.png) · [A4 final](screenshots/fixture-64-slot-pdf-a4.png)
- [Metrik viewport](bracket-fixture-evidence.json) · [Bounds PDF](bracket-fixture-pdf-evidence.json)

## File yang dihasilkan browser

| File | Atribut aktual | Putusan |
| --- | --- | --- |
| [Bagan Digital](exports/turnamen-voli-antar-desa-cup-2026-bagan-digital-lagakami.pdf) | 836213 byte, 1 halaman, 1066 × 1201 pt, 15 laga pada halaman pertama. | PASS. Logo, Sora, identitas, status, vektor, peserta, timestamp dan footer sesuai. |
| [Bagan Cetak](exports/turnamen-voli-antar-desa-cup-2026-bagan-print-lagakami.pdf) | 843410 byte, ikhtisar 1066 × 1201 pt dan 4 halaman 595 × 842 pt. | PASS. 15 laga pada ikhtisar dan rincian A4. |
| [QR Turnamen](exports/QR-voli-antar-desa-2026-tournament.png), [QR Bagan](exports/QR-voli-antar-desa-2026-bracket.png), [QR Daftar](exports/QR-voli-antar-desa-2026-registration.png) | Masing-masing 480 × 480 px. | PASS decoding dan target localhost yang relevan. |
| [Poster Turnamen](exports/Poster-QR-voli-antar-desa-2026-tournament.png), [Poster Bagan](exports/Poster-QR-voli-antar-desa-2026-bracket.png), [Poster Daftar](exports/Poster-QR-voli-antar-desa-2026-registration.png) | Masing-masing 1132 × 594 px. | PASS decoding. PARTIAL brand, EXP-02. |
| [Preview cetak QR](exports/qr-print-preview.pdf) | Chromium print A4, dua halaman, QR sama pada kedua halaman. | FAIL, EXP-01. |

PDF Digital dan Cetak diambil setelah memilih pool. Keduanya memuat laga 1–15, daftar peserta, pemenang, status, nomor lapangan/jadwal jika tersedia, dan 97 path vektor pada halaman pertama. Teks footer sesuai `LAGAKAMI • A Product By Rizki Sundara`. Kontrol UI tidak ikut. Audit bounds halaman pertama tidak menemukan kata di luar kanvas. Visual dirender menggunakan PyMuPDF untuk halaman utama dan detail pertama. Uji kompatibilitas lintas penampil dan printer belum dilakukan.

Salin URL teruji pada dua viewport. URL buka dan WhatsApp diperiksa, tanpa pengiriman eksternal. Decoder ZXing membaca tiga tujuan termasuk hash #bagan. Semua menggunakan origin lokal sesuai URL yang dibuka. Validasi domain publik dan HTTPS terpisah sebelum go-live.

[Bukti ekspor terstruktur](export-evidence.json) · [Render Digital](screenshots/turnamen-voli-antar-desa-cup-2026-bagan-digital-lagakami-page-1.png) · [Render Cetak](screenshots/turnamen-voli-antar-desa-cup-2026-bagan-print-lagakami-page-1.png) · [Rincian A4](screenshots/turnamen-voli-antar-desa-cup-2026-bagan-print-lagakami-page-2.png) · [QA ukuran terdahulu](../phase-04-tournament-refinement.md)

