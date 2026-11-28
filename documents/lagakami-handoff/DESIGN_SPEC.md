# LAGAKAMI — Ivory Rally / Volleyball / Motion Edition

## 1. Design lock dan urutan sumber

1. `reference/LAGAKAMI-Ivory-Rally-Motion.html` adalah master visual dan interaksi yang disetujui. Jalankan di browser, bukan sebagai halaman produksi.
2. `reference/visual/LAGAKAMI-Motion-desktop.png`, `LAGAKAMI-Motion-mobile.png` dan `LAGAKAMI-Motion-Preview.mp4` adalah bukti tampilan/motion final. Screenshot `LAGAKAMI-Volleyball-*` menunjukkan halaman dan layout sebelum penambahan motion terakhir; gunakan untuk referensi sekunder. Jika berbeda, ikuti HTML Motion Edition.
3. Source code aktual, aturan bisnis, permission, database dan kontrak API yang sudah berjalan menjadi sumber kebenaran fungsi. Desain tidak boleh membatalkan perbaikan Phase 03.
4. Aset dalam `assets/public/lagakami/` adalah bahan integrasi. Jangan gunakan hero atau logo dari eksplorasi lama. Tidak boleh redesain lagi tanpa persetujuan.

## 2. Identitas dan aset

- Fokus produk: pengelolaan turnamen bola voli saja. Nama merek dan simbol tetap netral cabang olahraga; jangan menambahkan modul badminton/futsal atau selector multi-sport.
- Logo Liga Module: batang diagonal dominan, bagian bawah lime ramping. Navbar gelap memakai `logos/logo-horizontal-dark.svg` (identik dengan file yang tertanam di HTML master); latar terang memakai `logos/logo-horizontal-light.svg`. Varian primary dengan tagline, vertikal, mono dan simbol tersedia. Jangan merekonstruksi logo dengan font atau CSS.
- Hero: `ivory-rally-hero.webp` identik secara byte dengan gambar dalam master. Pemain tampak dari belakang, jersey ivory LAGAKAMI nomor 10 dengan aksen brush biru/oranye/lime. Jangan mengganti gambar, komposisi atau jersey. Gunakan crop CSS/Next Image responsif; jangan menaruh foto asli pengguna di public.
- Favicon: `icons/favicon.svg` (identik dengan master), tersedia ICO dan ukuran PNG. Ikon aplikasi tersedia 192/512 px; jangan menambah PWA hanya karena ada aset.
- Grafik: `graphics/` dan `sport-icons/` sebagai pendukung opsional sesuai master, bukan alasan menambah dekorasi. `motion/` berisi animated logo SVG opsional; jangan jadikan splash screen yang menunda akses.
- Hero merupakan aset hasil generasi AI berdasarkan referensi pengguna. Pastikan pemilik foto menyetujui penggunaan komersial/publik sebelum rilis. Tidak ada pemeriksaan clearance merek dagang atau hak pihak ketiga. Foto sumber tidak disertakan.

## 3. Design tokens

| Peran | Nilai |
|---|---|
| Arena Black | `#0B0F14` |
| Lime Sport | `#A6FF00` |
| Ivory | `#F5F6F7` |
| Surface | `#FFFFFF` |
| Muted text | `#68737C` |
| Border | `#E0E4E7` |
| Hero dark overlay | `#07121F` (komposisi gradient mengacu master) |
| Focus indicator | `#286BCE` |
| UI dan display | Sora, fallback Inter, Arial, sans-serif |
| Skor | tabular-nums; ukuran proporsional dengan layar |
| Container desktop | max-width 1392 px; padding 48 px pada desktop besar |
| Tombol | radius sekitar 8 px, tinggi minimum 44 px |
| Kartu utama | radius 13 px, border tipis, shadow ringan |
| Nav | 74 px desktop / sekitar 65 px mobile |
| Motion easing | `cubic-bezier(.22,1,.36,1)` |
| Motion snap | `cubic-bezier(.2,.75,.2,1)` |

CSS token awal dari brand kit tersedia dalam `reference/brand-tokens-original.css`. Nilai layout, komponen dan breakpoint final mengikuti master HTML. Jangan override token global dashboard; scope pada layout publik, gunakan konvensi styling yang ada. Sora tidak disematkan pada prototype; pakai integrasi font berlisensi yang sudah ada atau next/font jika tersedia. Bila Sora gagal dimuat saat build, gunakan fallback yang terdokumentasi dan cek ulang layout. Jangan mengunduh font dari sumber tidak resmi. File font tidak disertakan.

## 4. Layout dan konten final

### Beranda
- Navbar: logo kembali ke beranda, Beranda, Turnamen, Pusat pertandingan, Tentang (hanya jika route/section tersedia), Portal panitia. Menu ponsel responsif. Replay intro di prototype adalah kontrol preview; bila dipertahankan, tempatkan secara diskret dan hormati reduced motion.
- Hero desktop: foto arena menyatu di kanan, judul besar putih/lime di kiri, gradient gelap untuk kontras. Bukan split image terpisah.
- Hero mobile <=760 px: foto, headline dan CTA adalah satu komposisi, bukan foto penuh lalu teks di bawah. Pertahankan subjek/jersey terlihat di kanan. Eyebrow satu baris, judul dua baris, setiap baris tidak terpecah. Sesuaikan ukuran font dengan viewport, bukan mengecilkan seluruh halaman. Hindari duplikasi h1 untuk pembaca layar; gunakan satu semantic h1 dan responsive spans.
- Copy desktop: eyebrow “Platform turnamen bola voli”; headline “Satu arena.” / “Semua laga.”; subheadline “Kelola turnamen voli. Daftarkan tim, pantau laga hingga final.”; CTA “Temukan turnamen” dan “Portal panitia”.
- Mobile tampil tepat tiga baris: `PLATFORM TURNAMEN BOLA VOLI` / `Satu Arena` / `Semua Laga`. Jangan ubah kembali menjadi tumpukan empat baris. Periksa 320/360/390/430 px dan zoom/reflow; pada zoom ekstrem prioritaskan keterbacaan daripada nowrap yang menyebabkan clipping.
- Kartu pertandingan hero: hanya data live nyata dari turnamen yang dipublikasikan. Jika tidak ada laga live, tampilkan pertandingan terjadwal yang valid atau empty state “Belum ada pertandingan berlangsung” dengan tautan jadwal. Jangan menyatakan LIVE ketika tidak live.
- Akses cepat: Daftar tim, Live score, Jadwal & hasil, Bagan. Arahkan ke route/query/section yang benar. Jika tidak ada turnamen terpilih, bawa ke daftar pemilihan turnamen; jangan hardcode slug demo.
- Pusat pertandingan: “Voli hari ini.”; “Semua pertandingan”. Pisahkan status live, akan datang dan selesai sesuai data. Bila tidak ada agregasi global pada sistem aktual, reuse daftar publik yang ada atau tampilkan section kosong yang jujur; dokumentasikan gap.
- Daftar turnamen: “Temukan lagamu.”; “Cari turnamen voli yang sesuai dengan timmu. Lihat jadwal, kuota, dan batas pendaftaran dalam satu tempat.”; filter status. Gunakan poster upload bila tersedia, fallback grafis olahraga konsisten dari aset brand. Tidak perlu menciptakan statistik atau testimoni.
- Section manfaat: “Fokus pada laga. Kami bantu kelola turnamennya.”; “Dari pengundian hingga final.”; “Jangan lewatkan setiap poin.”; “Daftarkan tim lebih mudah.”
- CTA akhir: “Siap menggelar laga berikutnya?” / “Masuk sebagai panitia”. Footer memakai tautan yang benar-benar ada.

### Turnamen, match center, detail
- List: search nama/lokasi, filter status dan kategori putra/putri jika didukung model saat ini. Kuota, deadline, biaya dan lokasi hanya jika tersedia; jangan menambahkan enum/skema demi desain.
- Detail: identitas turnamen, status publikasi/pendaftaran yang akurat, jadwal & hasil, bagan, peserta dan informasi. Navigasi sticky, state aktif semantik, share sebagai aksi terpisah. Tampilkan QR yang ada tanpa menghilangkan fitur asli. Pada ponsel nama tim panjang wrap dengan baik.
- Match center: poin set berjalan terpisah dari jumlah set dimenangkan; rincian per set, status live/terjadwal/selesai dan waktu update yang nyata. Jangan mengasumsikan format best of 3: ikuti format/aturan turnamen aktual, termasuk best of 5 jika ada. Jangan menghitung hasil dari contoh prototype. Gunakan data nyata dan real-time mechanism yang ada. Jangan ada tombol tambah poin/reset pada halaman publik.
- Bagan: gunakan data drawing/bracket aktual, termasuk format dan babak yang sudah didukung. Aksi pilih pertandingan nyata, highlight jalur sesuai data, scroll horizontal internal pada layar kecil. Jangan menebak jumlah babak atau pemenang. Pertahankan QR, ekspor, dan kontrol existing jika tersedia.
- Pendaftaran: pertahankan field, validasi, consent dan server action existing. Label yang mudah dipahami: “Nama klub atau grup (opsional)” hanya jika sesuai fungsi afiliasi; tetap jelaskan kegunaannya untuk pengundian. Berikan instruksi konfirmasi sesuai Phase 03. Status pendaftaran bukan status pembayaran. Turnamen gratis: “Pendaftaran gratis”. Berbayar: nominal, status pembayaran hanya dari data, instruksi pembayaran resmi. Tombol WhatsApp hanya jika kontak valid, teks/ikon gelap pada hijau. Tidak ada klaim pendaftaran berhasil sebelum server mengonfirmasi.
- Portal panitia: arahkan ke login sebenarnya; jangan salin halaman placeholder demo atau ubah dashboard admin.

## 5. Motion choreography

Referensi persis terdapat dalam `reference/motion-reference.css`, `reference/motion-reference.js` dan video. Port sesuai React/Next.js; jangan menyalin DOM mutation observer, hash router atau simulasi secara mentah. Prioritaskan CSS, transform/opacity, IntersectionObserver yang di-cleanup, dan requestAnimationFrame jika diperlukan. Jangan menambah library berat.

| Elemen | Durasi/delay desktop dari master |
|---|---|
| Hero camera | 1850 ms, scale 1.085 -> 1, tanpa loop; mobile 1500 ms |
| Eyebrow | 640 ms / 80 ms delay |
| Headline pertama | 950 ms / 150 ms delay |
| Headline kedua | 950 ms / 290 ms delay |
| Headline mobile | 780 ms, delay sama |
| Copy | 780 ms / 450 ms delay |
| CTA | 780 ms / 580 ms delay |
| Hero scoreboard | 950 ms / 720 ms delay |
| Diagonal sweep | 1750 ms / 40 ms delay, sekali |
| Scroll reveal | 650 ms (mobile 500 ms), stagger 75 ms, dibatasi 4 item |
| Hover | 260 ms lift, 650 ms artwork zoom; hanya perangkat fine pointer |
| Score update | 480 ms pop, 750 ms sweep, 640 ms active set cell |
| Bracket | connector 800 ms, mini line 1100 ms |
| Navbar | transisi 320 ms; indikator scroll 2 px |
| Success | checkmark 650 ms |

- Jangan replay intro setiap render atau realtime update; sekali per kunjungan beranda, replay opsional. Jangan menyembunyikan seluruh konten jika JS gagal. Animation state tidak boleh menahan CTA, scroll, input atau update skor.
- Pointer parallax halus desktop saja; tidak ada parallax di ponsel. Reduced motion mematikan animasi/scroll smooth, termasuk saat preferensi berubah. Tidak ada loop glow berlebihan, auto-carousel atau video berat sebagai background.
- Trigger skor berdasarkan perubahan data aktual; jangan menciptakan skor atau waktu pertandingan palsu.

## 6. Batasan handoff

Master adalah HTML interaktif berisi data demo, bukan implementasi Next.js. Screenshot dan video adalah referensi visual, bukan bukti kualitas aplikasi produksi. Route/komponen aktual, konfigurasi framework, data dan hak akses perlu diverifikasi di repository. Tidak ada perubahan repo, database, branch maupun deploy pada tahap pembuatan paket ini.
