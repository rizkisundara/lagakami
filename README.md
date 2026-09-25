# 🏐 Platform Manajemen Turnamen Olahraga (Multi-Sport Tournament Engine)

Aplikasi web modern untuk manajemen turnamen olahraga terstruktur skala enterprise. Dibangun menggunakan **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Prisma ORM**, dan **Supabase (PostgreSQL, Auth & Storage)** dengan pendekatan desain *Neo-brutalism Soft Colorful*.

---

## 🚀 Ringkasan Fitur Utama

### 1. Dashboard Operasional Admin Terpadu (`/admin/dashboard` & `/admin`)
- **Pusat Kendali Real-Time**: Ringkasan data operasional turnamen, bagan, jadwal, kas pendaftaran, dan log audit yang langsung terhubung ke database.
- **Banner Hero & Pintasan Cepat**: Menyapa admin sesuai akun login, menampilkan tanggal lokal hari ini, tombol utama `+ Buat Turnamen Baru`, dan deretan pintasan kerja 1-klik ke semua modul.
- **Peringatan Mendesak (Actionable Alerts)**: Mendeteksi pertandingan LIVE yang sedang bertanding, notifikasi bukti transfer pendaftaran yang menunggu verifikasi panitia, serta turnamen yang siap diundi bagannya.
- **4 Kartu Metrik Utama**: Total Turnamen, Master Data Tim & Klub, Total Kas Dana Masuk (Rp), dan Total Jadwal Pertandingan.
- **Tata Letak Bersih & Eksekutif**: Tampilan ringkas dan terfokus yang menyajikan informasi esensial tanpa kepadatan elemen yang berlebihan.

### 2. Manajemen Turnamen & Pendaftaran Publik
- **Pembuatan Turnamen Cepat**: Pengaturan nama, kategori (Putra/Putri/Campuran), cabor (Voli, Badminton, Futsal, dll.), tanggal, venue, biaya, serta aturan pertandingan (Best of 1, 3, 5, target poin set, deuce, perebutan juara 3).
- **Slug URL Publik Unik**: Halaman informasi turnamen dapat diakses tanpa login di `/turnamen/[slug]` dan formulir pendaftaran tim mandiri di `/turnamen/[slug]/daftar`.
- **Kontrol Buka/Tutup Pendaftaran**:
  - Tombol cepat 1-klik di kotak bagikan link (`PublicRegistrationShareBox`) dengan status tegas (`● Terbuka` / `● Ditutup`) dan modal konfirmasi penutupan.
  - Opsi status pendaftaran dan siklus turnamen (*Draft*, *Aktif*, *Selesai*, *Diarsipkan*) di form edit.
  - Proteksi server-side otomatis menolak pendaftaran baru dan mengganti tampilan publik menjadi banner penutupan resmi.
- **Penyelenggara & Kontak Panitia**:
  - Kolom nama penyelenggara opsional (*"Diselenggarakan oleh: [Nama]"*).
  - Integrasi kontak WhatsApp langsung dengan pesan ajakan otomatis.
- **Manajemen Logo & Penyimpanan Cloud**:
  - Terintegrasi dengan **Supabase Storage** (`tournament-assets`).
  - Fitur penghapusan logo permanen dari storage saat gambar diganti atau dihapus.
  - Notifikasi toast unggah foto temporary (3 detik auto-dismiss).

### 3. Master Data Tim (`/admin/clubs`)
- **Paginasi & Dropdown Ukuran Halaman**: Pilihan tampilan data **5**, **10**, **20**, **50**, atau **Semua data** per halaman.
- **Pencarian Cepat (Instant Filter)**: Pencarian instan berdasarkan Nama Tim, Nama PIC, No. WhatsApp, Wilayah, Grup/Afiliasi, maupun Nama Kapten.
- **Navigasi Lengkap**: Tombol Halaman Pertama (`«`), Sebelumnya (`‹ Prev`), angka halaman aktif, Selanjutnya (`Next ›`), dan Terakhir (`»`).
- **Pintasan Komunikasi**: Tombol langsung WhatsApp ke PIC tim.

### 4. Smart Bracket & Draw Engine (Sistem Bagan & Undian Cerdas)
- **Sistem Gugur Tunggal Otomatis**: Mendukung jumlah tim berapapun (4, 8, 10, 12, 16, 24, 32 tim, dst.).
- **Penempatan Bye Optimal**: Penempatan tim bye otomatis yang seimbang secara matematis jika jumlah tim bukan pangkat dua ($2^n$).
- **Smart Bracket Separation (Pemisahan Tim Sekandung)**:
  - Otomatis mendeteksi tim sekandung dari awalan nama (contoh: *Gresvo A* & *Gresvo B*) atau kolom grup.
  - Memisahkan mereka ke separuh bagan berlawanan (Pool Atas vs. Pool Bawah) agar hanya bisa bertemu di **Grand Final**.
- **Kunci & Publikasi Bagan**: Admin dapat mengocok ulang (*shuffle*), mengunci (*lock*), dan mempublikasikan bagan resmi ke publik.

### 5. Manajemen Pertandingan, Quick Result & Bagan Otomatis (`/admin/matches`)
- **Dashboard Pertandingan Terpadu**: Switcher turnamen, kartu metrik (Total, Terjadwal, Live dengan animasi detak merah, Selesai), serta filter berdasarkan babak, status, dan nomor lapangan.
- **Penjadwalan Fleksibel**: Pengaturan tanggal pertandingan, jam kick-off (format HH:MM WIB), dan nomor lapangan yang langsung terrefleksi ke kartu bagan dan jadwal publik.
- **Fitur Quick Result (1-Klik)**: Tombol instan penentu kemenangan (`Menang 2-0`, `Menang 2-1`, `3-0`, `3-1`, `3-2`) tanpa harus mengetik skor poin manual satu per satu. Rincian poin per set tetap dapat disesuaikan (*collapsible*).
- **Tampilan Skor Penuh di Bagan**: Kartu bagan menampilkan skor kedua belah tim (pemenang badge hitam kontras tinggi `[ 2 ]`, tim kalah badge putih `[ 0 ]`). Slot babak lanjutan yang belum bertanding dikosongkan secara elegan tanpa teks dummy.
- **Auto-Advancement Pemenang**: Tim pemenang otomatis melaju ke babak berikutnya dalam 1 transaksi database, dan babak final otomatis menetapkan Juara 1 dan Runner-up.
- **Dukungan Perebutan Juara 3**.

### 6. Administrasi Keuangan, Kas & Pembukuan LPJ (`/admin/payments`)
- **Pusat Navigasi 4 Tab Terintegrasi**:
  1. **Tab 1: Pemasukan Tim (Registrasi)**: Pelacakan 5 status pembayaran tim (`UNPAID`, `PENDING_VERIFICATION`, `PAID`, `WAIVED`, `REJECTED`), modal verifikasi bukti transfer dengan preview zoom, konfirmasi pelunasan tunai instan di meja panitia, pesan WhatsApp follow-up otomatis, dan ekspor data CSV.
  2. **Tab 2: Sponsor & Pemasukan Lain**: Pencatatan pemasukan di luar biaya registrasi, mencakup: Kemitraan/Sponsor, Donasi Tokoh Masyarakat, Hibah/Dana Pemerintah, Penjualan Tiket/Parkir Penonton, dan Sewa Tenda/Stan UMKM, lengkap dengan unggah bukti transfer/kwitansi ke cloud storage.
  3. **Tab 3: Pengeluaran Operasional**: Dokumentasi rincian belanja turnamen (Sewa Lapangan & Alat, Honor Wasit PBVSI & Perangkat Pertandingan, Konsumsi Panitia & Medis, Hadiah Uang Tunai & Trofi, Spanduk & Percetakan, serta Medis/P3K) disertai unggahan foto nota/bon fisik.
  4. **Tab 4: Rekapitulasi Kas & Cetak LPJ**: Dashboard neraca arus kas otomatis membandingkan Total Seluruh Pemasukan vs Total Pengeluaran, menghitung Saldo Kas Akhir (Surplus/Defisit), persentase serapan anggaran (*burn rate*), visual progress bar alokasi biaya per kategori, serta tombol cetak lembar LPJ resmi berstandar A4 dengan kolom tanda tangan Ketua Panitia dan Bendahara.
- **Audit Trail & Keamanan Transaksi**: Setiap pencatatan, perbaruan, maupun penghapusan pemasukan dan pengeluaran dicatat ke tabel `audit_logs` bersama identitas admin yang bertanggung jawab.

### 7. Generator Poster QR Code Resmi & Halaman Publik (`/turnamen/[slug]`)
- **Generator Poster Cetak (PNG 300+ DPI)**: Ekspor flyer poster lengkap menggunakan `html-to-image` (`pixelRatio: 3`), menyertakan Logo & Judul Turnamen, Badge Cabor & Kategori, Barcode QR Code Level H, Instruksi Scan, dan URL publik yang terbaca siap tempel di lapangan.
- **Tombol Pintas QR di 3 Titik Kunci**: Tersedia di Ringkasan Admin (`PublicRegistrationShareBox`), Toolbar Bagan Admin (`DrawManagementPanel`), dan Tab Navigasi Publik (`PublicTournamentTabs`).
- **Tab Navigasi Sticky Publik**: Tab interaktif mobile-first (*Semua Informasi*, *Bagan Resmi*, *Jadwal & Hasil*, *Tim Peserta*).
- **Proteksi Privasi Penuh**: Nomor kontak WhatsApp PIC, slip transfer, dan catatan internal admin 100% terlindungi dari akses publik.

---

## 🛠️ Tech Stack

| Komponen | Teknologi |
|---|---|
| **Framework** | Next.js 16 (App Router + Turbopack) |
| **Bahasa** | TypeScript (Strict Mode) |
| **Styling** | Tailwind CSS + Neo-brutalism Design Tokens |
| **Komponen UI** | Lucide Icons, ShadCN primitives, Custom Neo-brutalism Cards |
| **Form & Validasi** | React Hook Form + Zod Resolver |
| **Database** | PostgreSQL (Supabase Cloud) |
| **ORM** | Prisma ORM v6.19.3 |
| **Autentikasi** | Supabase Auth (Email & Password, Session Cookies) |
| **Penyimpanan File** | Supabase Storage (`tournament-assets`) |

---

## 📁 Struktur Folder Utama

```
app/
├── src/
│   ├── app/
│   │   ├── (admin)/admin/          # Panel kelola turnamen, master tim, bagan, pembayaran
│   │   │   ├── tournaments/        # Manajemen turnamen (list, new, detail, edit, teams)
│   │   │   ├── clubs/              # Master Data Tim dengan pagination & search
│   │   │   ├── draw/               # Modul pengundian bagan (live draw)
│   │   │   └── payments/           # Modul verifikasi pembayaran
│   │   ├── (public)/turnamen/      # Halaman publik tanpa login (overview, bracket, pendaftaran)
│   │   └── api/upload/             # API upload & delete file permanen dari Supabase Storage
│   ├── components/
│   │   ├── ui/                     # ImageUpload, Button, Modal, dsb.
│   │   └── tournaments/            # PublicRegistrationShareBox, BracketView, QRCode
│   ├── core/
│   │   └── sports/                 # Strategy pattern mesin aturan olahraga (VolleyballEngine)
│   ├── features/
│   │   ├── tournaments/            # Server actions & form turnamen
│   │   ├── teams/                  # MasterTeamsList, TeamModal, RegisterTeamModal
│   │   └── bracket/                # BracketDraw, MatchScoreModal
│   ├── lib/
│   │   ├── bracket-engine.ts       # Algoritma pembentukan pohon bagan & bye
│   │   ├── bracket-separation.ts   # Algoritma pemisahan tim sekandung
│   │   ├── storage.ts              # Helper interaksi Supabase Storage
│   │   └── prisma.ts               # Prisma singleton client
│   ├── services/                   # Data access layer (tournament, team, bracket, dsb.)
│   └── validators/                 # Skema validasi Zod
└── prisma/
    └── schema.prisma               # Definisi model & enum database
```

---

## 💻 Menjalankan Proyek Secara Lokal

1. **Clone repository & masuk ke direktori aplikasi**:
   ```bash
   cd app
   ```

2. **Pasang dependensi**:
   ```bash
   npm install
   ```

3. **Konfigurasi Environment Variables (`.env`)**:
   Salin atau buat file `.env` dengan konfigurasi Supabase Anda:
   ```env
   # Gunakan port 5432 (Session Mode Pooler) untuk performa kueri Prisma optimal (~300ms vs 1500ms di port 6543)
   DATABASE_URL="postgresql://postgres.[REF]:[PASS]@aws-0-[REGION].pooler.supabase.com:5432/postgres"
   DIRECT_URL="postgresql://postgres.[REF]:[PASS]@aws-0-[REGION].pooler.supabase.com:5432/postgres"

   NEXT_PUBLIC_SUPABASE_URL="https://[REF].supabase.co"
   NEXT_PUBLIC_SUPABASE_ANON_KEY="[ANON_KEY]"
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="[ANON_KEY]"

   NEXT_PUBLIC_APP_URL="http://localhost:3000"
   STORAGE_BUCKET="tournament-assets"
   ```

4. **Sinkronisasi Database**:
   ```bash
   npx prisma db push
   npx prisma generate
   ```

5. **Jalankan Server Development**:
   ```bash
   npm run dev
   ```
   Buka [http://localhost:3000](http://localhost:3000) pada browser Anda.
