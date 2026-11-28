# Inventaris route dan komponen

Didasarkan pada App Router aktual di src/app, referensi import aktif, tautan, dan interaksi browser. Admin diperiksa hanya untuk boundary anonim.

| Route atau tujuan | Layout / komponen aktif | State, interaksi, akses |
| --- | --- | --- |
| / | PublicLayout, PublicNavbar, RallyMotion, Suspense, hero dan kartu | Hero, CTA direktori/login, akses cepat, #pertandingan, #turnamen, #tentang, live card, daftar acara, empty, skeleton, fallback data. |
| /turnamen | DirectoryHeader, TournamentCard, loading | q, kategori PUTRA/PUTRI/CAMPURAN, status buka/berlangsung/selesai, GET search, active filter, zero results, kartu dan detail slug, fallback visual saat logo kosong. Urutan fixed createdAt desc. |
| /turnamen/[slug] | PublicTournamentOverviewPage, PublicTournamentTabs | Filter isPublished, hero, statistik, daftar, jadwal, lokasi, status, hash tabs, QR, state loading/error/not found. Tanpa hash memilih ringkasan. |
| #ringkasan | MatchScoreboard, MatchListButton | Live, poin/set menang, hasil, upcoming, empty, match dialog, daftar tim, QR turnamen. |
| #jadwal-hasil | MatchSchedule, MatchListButton, MatchCenterDialog | Status dan tanggal, daftar pertandingan, no result, dialog detail dan tabel skor, Esc/backdrop/focus restore. |
| #bagan | RallyBracket, model rally-bracket, lazily imported export-rally-bracket | Babak, pool, laga, BYE, slot kosong, juara, skor, winner connector, zoom, reset, fit, scroll, fullscreen native/overlay, pilihan PDF Digital/Cetak, loading/notice, share bagan. |
| #peserta | PublicTournamentTabs | Pencarian nama dan wilayah, logo atau inisial, empty daftar dan empty pencarian. |
| #informasi | InformationFacts | Deskripsi, penyelenggara, jadwal, tempat, biaya, kontak, aturan best-of, deuce, poin, lapangan. |
| Dialog QR | MatchCenterShare, MatchCenterDialog | Tujuan turnamen, bagan bila ada, daftar. QR generator, teks URL, salin/status, QR PNG, poster PNG/fallback, cetak, buka baru, WA. |
| /turnamen/[slug]/daftar | PublicLayout, PublicRegistrationForm | Link kembali, formulir terbuka, informasi biaya/jadwal, input tim/PIC/WA, kapten dan logo opsional, pending, error, konfirmasi, reset form, kontak dan tutup. Gratis dan berbayar. |
| /login | AuthLayout, AuthFrame, LoginForm, AuthControls | Email, password, toggle, invalid, loading, error, navigasi daftar/beranda, dashboard setelah sesi. |
| /register | AuthLayout, AuthFrame, RegisterForm, AuthControls | Nama/email/password/konfirmasi, toggle independen, invalid, loading, provider error, konfirmasi email atau sesi langsung, kembali ke login. |
| /admin/dashboard | Boundary middleware | Anonim dari luar mendapat 307 ke /login. Sesi aktif di /login atau /register diteruskan ke dashboard menurut source/checkpoint. |
| /api/upload | Route handler | POST unggah dan DELETE aset. Tidak ditautkan dari navbar. GET 405. Pemeriksaan tulis/hapus dibatasi ke source. |
| /favicon.ico dan /lagakami/icons/favicon.svg | Root file convention dan metadata | Ikon aplikasi/root dan aset brand. |
| /robots.txt dan /sitemap.xml | Tidak ada route | Keduanya 404 ketika diperiksa. |
| Slug invalid dan URL tidak ada | Next notFound dan boundary detail | Not Found default, noindex pada sampel. Fixture error detail tersedia. |

Komponen legacy yang ditemukan di tree mencakup BracketView, TournamentQrModal, PublicRegistrationShareBox, dan renderer ekspor lama. Entry point publik saat ini memakai RallyBracket dan MatchCenterShare, sementara BracketView juga dipakai sebagai sumber tipe dalam detail. Pemeriksaan ini tidak menyimpulkan komponen legacy aman dihapus karena pemakaian admin berada di luar scope.

Tidak ditemukan route publik terpisah untuk klasemen, profil tim, jadwal, hasil, pembayaran, reset password, arsip khusus, atau callback autentikasi. Berbagi pertandingan belum memiliki deep link per nomor laga. Form pendaftaran tidak menyediakan upload lokal, melainkan tautan logo opsional. Tidak ditemukan drawer atau toast global aktif, feedback utama memakai inline status dan dialog.

Rujukan — [Master Motion](../lagakami-handoff/reference/LAGAKAMI-Ivory-Rally-Motion.html) · [Master Match Center](../lagakami-tournament-handoff/reference/LAGAKAMI-Tournament-Match-Center.html) · [Coverage](02-COVERAGE-MATRIX.csv)

