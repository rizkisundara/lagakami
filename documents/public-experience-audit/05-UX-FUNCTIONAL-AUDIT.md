# Audit perjalanan dan fungsi publik

| Pengguna | Journey yang tersedia | Hambatan yang teramati |
| --- | --- | --- |
| Pengunjung | Beranda → direktori → filter → detail → informasi | Pintasan generik dan banyak langkah menuju jadwal spesifik. COPY-01, DISC-01. |
| Penonton | Detail → ringkasan/jadwal → laga → bagan → share | Data live dan set terbaca. Umur skor, deep link laga, dan fit ponsel perlu perbaikan. LIVE-01, BR-02. |
| Peserta | Detail → daftar → isi → konfirmasi → pantau jadwal | Pendaftaran tutup aktual jelas. Form gratis/berbayar lulus fixture. Integritas duplikat, input, dan status bayar menjadi risiko. REG-01, REG-02, UX-01. |
| Manajer tim | Cari turnamen → cek lokasi, biaya dan aturan → kirim pendaftaran → hubungi panitia | Informasi dasar tersedia. Kuota, tenggat dan pelacakan pembayaran belum terstruktur. DISC-01, PRIV-01. |
| Panitia | Navbar/CTA → login/register → dashboard | Validasi dan visibility berjalan ketika JS aktif. Fallback sebelum hidrasi menjadi blocker. AUTH-01. |

Search direktori menerima nama, lokasi, venue, kategori dan tipe olahraga. Query tidak cocok tampil dengan aksi reset. Filter status aktif berdasar link dan tidak menyediakan sort pilihan. Akses langsung turnamen tidak publik diuji fixture, dengan HTTP 200 + UI Not Found sebagai isu terpisah. Publikasi bagan perlu dikontrol independen.

Pada Match Center, rincian set dan status dipisahkan; final yang belum terisi tidak diberi teks TBD di bagan. State kosong peserta, bagan, live dan pendaftaran tertutup dipetakan. Error sintetis memunculkan Coba lagi dan pesan generik. Retry setelah server pulih, data offline, history lengkap, dan interaksi tiap pemicu share belum seluruhnya direkam.

Fixture terisolasi melewati formulir dan aksi server existing untuk gratis dan berbayar. Status PAID gratis dan UNPAID berbayar diperiksa pada service. Alur transfer, pesan WhatsApp, dan verifikasi panitia sungguhan berada di luar percobaan. Tidak ada fungsi pemulihan akun di inventaris.

Lihat [matriks](02-COVERAGE-MATRIX.csv), [bukti fixture](production-fixture-evidence.json), dan [bukti service](isolated-service-evidence.json).

