# Audit visual dan komunikasi

| Surface | Selaras dengan master | Temuan |
| --- | --- | --- |
| Beranda | Logo Liga Module, CTA lime, Arena Black dan foto jersey/bola memberi hierarki editorial sesuai komposisi master. | VIS-01, COPY-01. Judul/fallback dan footer membuat bahasa tipografi tidak seragam. Tanda titik pada slogan master tidak dirender oleh markup hero. |
| Direktori | Grid kartu, status selain warna saja, hierarki nama, lokasi, biaya dan CTA. | VIS-01, DISC-01, COPY-01. Artwork fallback berbasis kategori. Logo organizer yang gagal jaringan belum diuji tersendiri. |
| Match Center | Headline besar, navigasi sticky, lima tab, cards bertekstur editorial. | LIVE-01, COPY-01. Panel informasi memakai enum dan label campuran. |
| Bagan | Kartu olahraga, alignment babak, jalur tipis dengan pemenang, status dan skor terbaca pada skala default. | BR-02. Fit ponsel mengurangi keterbacaan. |
| Pendaftaran | Dark hero, material ivory, layout dua kolom beralih ke satu kolom. | PRIV-01, UX-01. Petunjuk tindakan dan status bayar perlu lebih eksplisit. |
| Login/register | Locker Room, jersey depan berdasarkan crop desktop/mobile, logo resmi dan Sora lokal. | MOT-01, AUTH-01. |
| Not found | Pesan framework tampil. | ERR-01. Bahasa Inggris dan tipografi legacy keluar dari identitas publik. |
| Ekspor | Bagan digital dark/lime dan cetak hemat tinta. | EXP-01, EXP-02. Poster QR kurang atribusi visual dan tercetak dua kali. |

Perbandingan merujuk pada [spec Motion](../lagakami-handoff/DESIGN_SPEC.md), [spec Tournament](../lagakami-tournament-handoff/DESIGN_SPEC.md), SVG Liga Module dari kit, dan [spec auth](../lagakami-auth-v2.1/DESIGN_SPEC.md). Contoh visual ada di [Hasil QA](12-QA-RESULTS.md). Hierarki, contrast, foto, grid, spacing, border, radius dan ikon dinilai dari desktop/mobile serta inspeksi CSS terbatas. Penilaian bukan pixel-diff.

## Before dan after yang diusulkan

| Temuan | Before | After |
| --- | --- | --- |
| COPY-01 | Daftar tim | Cari turnamen untuk mendaftar |
| COPY-01 | Satu arena / Semua laga | Satu Arena. Semua Laga. |
| COPY-01 | Bagan (tujuan direktori) | Pilih turnamen untuk melihat bagan |
| COPY-01 | Semua pertandingan (tujuan direktori) | Cari jadwal turnamen |
| COPY-01 | Kompetisi Voli · PUTRA | Turnamen voli putra |
| COPY-01 | Best of 3 | Menang 2 set untuk memenangi laga |
| DISC-01 | Daftar Turnamen Olahraga | Daftar turnamen voli |
| LIVE-01 | Live | Sedang berlangsung · diperbarui pukul 14.32 WIB |
| LIVE-01 | Belum ada pertandingan berlangsung. | Belum ada laga live. Lihat jadwal laga berikutnya. |
| ERR-01 | This page could not be found. | Turnamen tidak ditemukan. Lihat semua turnamen. |
| REG-02 | Format nomor WhatsApp tidak valid | Masukkan nomor WhatsApp aktif, misalnya 08… atau +62…. |
| UX-01 | Instruksi hubungi panitia | Pendaftaran terkirim. Pembayaran belum dikonfirmasi. Hubungi panitia untuk langkah berikutnya. |
| PRIV-01 | Panitia memakai nomor WhatsApp ini untuk konfirmasi dan pengumuman turnamen. | Panitia menggunakan nomor ini untuk konfirmasi dan informasi turnamen. Lihat cara kami menangani data kontak. |
| BR-02 | Sesuaikan dengan layar | Lihat seluruh bagan |
| EXP-02 | Judul generik Bagikan turnamen saat memilih Pendaftaran | Bagikan tautan pendaftaran |
| SEO-01 | Metadata default untuk berbagai tipe halaman | Turnamen voli dan jadwal pertandingan · LAGAKAMI, dengan preview khusus setiap acara |

Gunakan angka waktu hanya jika tersedia. Copy privasi dan pembayaran menunggu proses operasional yang benar-benar tersedia. Jangan membuat klaim klub, jumlah pengguna, sponsor, atau testimonial tanpa bukti.

