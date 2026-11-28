# Galeri bukti visual LAGAKAMI

Chromium lokal, viewport desktop 1440 × 900 dan ponsel 390 × 844 piksel. PNG merupakan tangkapan browser pada aplikasi Next.js dalam mode pengembangan. Di portal admin, konten menggulir di dalam panel sehingga gambar merekam bagian panel yang terlihat. Badge pengembangan dan overlay diagnostik berasal dari runtime lokal.

Data berasal dari PostgreSQL audit terpisah dengan seed proyek dan contoh tambahan. Halaman privat menggunakan alur masuk aplikasi melalui layanan autentikasi simulasi di localhost dengan peran super admin. Dua ukuran memakai data uji. Angka dapat berbeda antartangkapan karena skenario bagan dan turnamen ditambahkan selama audit. Pengujian validasi dan sukses hanya mengirim data ke database audit.

| Halaman atau keadaan | Desktop | Ponsel |
|---|---|---|
| Beranda | [Lihat PNG](beranda-desktop.png) | [Lihat PNG](beranda-mobile.png) |
| Masuk panitia | [Lihat PNG](login-desktop.png) | [Lihat PNG](login-mobile.png) |
| Daftar akun panitia | [Lihat PNG](registrasi-desktop.png) | [Lihat PNG](registrasi-mobile.png) |
| Daftar turnamen publik | [Lihat PNG](turnamen-desktop.png) | [Lihat PNG](turnamen-mobile.png) |
| Detail publik, semua bagian | [Lihat PNG](turnamen-detail-desktop.png) | [Lihat PNG](turnamen-detail-mobile.png) |
| Detail publik, filter bagan | [Lihat PNG](bagan-publik-desktop.png) | [Lihat PNG](bagan-publik-mobile.png) |
| Detail publik, filter jadwal dan hasil | [Lihat PNG](jadwal-hasil-desktop.png) | [Lihat PNG](jadwal-hasil-mobile.png) |
| Daftar tim | [Lihat PNG](pendaftaran-tim-desktop.png) | [Lihat PNG](pendaftaran-tim-mobile.png) |
| Daftar tim, kesalahan isian | [Lihat PNG](form-validasi-desktop.png) | [Lihat PNG](form-validasi-mobile.png) |
| Daftar tim, berhasil pada acara berbayar | [Lihat PNG](form-sukses-desktop.png) | [Lihat PNG](form-sukses-mobile.png) |
| Dashboard super admin | [Lihat PNG](dashboard-desktop.png) | [Lihat PNG](dashboard-mobile.png) |
| Daftar turnamen internal | [Lihat PNG](kelola-turnamen-desktop.png) | [Lihat PNG](kelola-turnamen-mobile.png) |
| Buat turnamen | [Lihat PNG](turnamen-baru-desktop.png) | [Lihat PNG](turnamen-baru-mobile.png) |
| Detail pengelolaan acara | [Lihat PNG](kelola-detail-desktop.png) | [Lihat PNG](kelola-detail-mobile.png) |
| Edit acara contoh tanpa tanggal | [Lihat PNG](edit-turnamen-desktop.png) | [Lihat PNG](edit-turnamen-mobile.png) |
| Edit acara bertanggal, galat render lokal | [Lihat PNG](edit-galat-desktop.png) | [Lihat PNG](edit-galat-mobile.png) |
| Tim pada turnamen | [Lihat PNG](tim-turnamen-desktop.png) | [Lihat PNG](tim-turnamen-mobile.png) |
| Master tim | [Lihat PNG](master-tim-desktop.png) | [Lihat PNG](master-tim-mobile.png) |
| Pengundian dan bagan | [Lihat PNG](pengundian-desktop.png) | [Lihat PNG](pengundian-mobile.png) |
| Pertandingan dan skor | [Lihat PNG](pertandingan-desktop.png) | [Lihat PNG](pertandingan-mobile.png) |
| Keuangan | [Lihat PNG](keuangan-desktop.png) | [Lihat PNG](keuangan-mobile.png) |
| Wasit dan operator | [Lihat PNG](wasit-desktop.png) | [Lihat PNG](wasit-mobile.png) |
| Pengguna | [Lihat PNG](pengguna-desktop.png) | [Lihat PNG](pengguna-mobile.png) |
| Log audit | [Lihat PNG](audit-log-desktop.png) | [Lihat PNG](audit-log-mobile.png) |

Tiga route pengarah memakai tampilan tujuan. Pintu masuk admin menuju dashboard. Bagan dan pertandingan dalam satu turnamen meneruskan ID turnamen ke halaman pengundian dan pertandingan. Seluruh 19 tampilan halaman dari 22 entri route terwakili, disertai lima keadaan tambahan.
