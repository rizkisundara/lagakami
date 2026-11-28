# Audit SEO, keamanan, dan privasi

## Metadata dan distribusi

| Kontrol | Hasil |
| --- | --- |
| Title dan deskripsi | Ada pada sampel. Halaman detail memakai nama turnamen nyata dan disertai OG/Twitter. |
| Canonical, JSON-LD, sitemap, robots | Canonical/JSON-LD tidak teramati. Dua endpoint crawler 404. |
| Preview sosial | OG detail ada. Beranda dan direktori tidak ditemukan OG. Pengujian crawler sosial belum dilakukan. |
| Host publik | Metadata detail memakai konfigurasi site/app URL. QR memakai origin browser. HTTPS/canonical produksi perlu cek staging. |
| Indeks utilitas/draft | Slug tidak ditemukan mempunyai noindex tetapi mengirim 200. Auth belum memiliki noindex eksplisit. Turnamen unpublished disaring pada query publik dan fixture tidak tampil. |
| Favicon | Root .ico dan SVG Liga Module via metadata. Verifikasi pilihan browser/platform masih terbatas. |

Posisi produk voli jelas pada hero dan Match Center. Judul katalog olahraga dan pintasan generik melemahkan relevansi halaman. Tidak ada klaim konversi tanpa analytics. Bukti kepercayaan yang tersedia ialah nama penyelenggara, aturan, lokasi, kontak dan status. Penamaan dan trust signals disarankan di COPY-01 dan SEO-01.

## Boundary dan kontrol

- AUTH-01 menghalangi go-live akun. Browser membentuk GET untuk form saat JavaScript tidak jalan. Data uji dicegat dan nilai tidak terekam dalam laporan.
- REG-01 dan REG-02 menghalangi penggunaan pendaftaran nyata sampai integritas profil dan schema ditangani. Fixture di memori menguji alur tanpa menggunakan DB asli.
- BR-01 mengungkap draft bagan pada fixture. Data turnamen yang belum published disaring. Kebijakan LOCKED perlu keputusan eksplisit bersama panitia.
- UP-01 memerlukan pemeriksaan handler dan RLS. GET memberi 405 dan akses dashboard anonim 307 ke login, tanpa pengujian upload/delete, bypass, brute force atau tindakan destruktif.
- SEC-01 melaporkan paket terdampak lewat registry, termasuk next. Rekomendasi triase segera dan validasi konfigurasi per advisori. Satu entri paket kritis dapat menunjuk beberapa advisori. Pengujian exploitability dikecualikan.
- SEC-02 mencatat header yang absen pada dev. Proxy dan header produksi tidak diinspeksi.
- PRIV-01 mencatat data PIC yang dikumpulkan dan payload publik yang disederhanakan. Contact resmi event dapat ditampilkan oleh desain; masker diterapkan pada bukti. Tidak ada kredensial atau data PIC asli disalin ke laporan. Jika kredensial privileged telah dibagikan melalui kanal kerja, rotasi dan verifikasi catatan akses sebelum go-live.
- Belum diverifikasi melalui staging: RLS/bucket, rate limiting, retensi, akses operator lintas event, log redaction, kebijakan CSRF end-to-end dan assurance keamanan edge.

[Bukti navigasi/HTTP](browser-evidence.json) · [Registry](dependency-evidence.json) · [Temuan](03-COMPREHENSIVE-FINDINGS.md)

