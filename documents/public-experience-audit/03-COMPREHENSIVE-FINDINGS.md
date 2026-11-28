# Temuan audit publik LAGAKAMI

## Pembaruan status Phase 01

Remediasi lanjutan temuan yang dapat ditangani pada kode dicatat di [14-PUBLIC-FINDINGS-REMEDIATION.md](14-PUBLIC-FINDINGS-REMEDIATION.md) dan coverage follow-up ditambahkan dengan prefix `POST-` pada matriks. Kode sudah diperbaiki, tetapi item yang memerlukan fixture browser baru, Supabase nonproduksi, domain HTTPS, keputusan privasi/pembayaran, atau verifikasi edge tetap berstatus PARTIAL dan tidak ditandai CLOSED.

AUTH-01 dan REG-01 telah diperbaiki dan berstatus **CLOSED pada kode dan fixture lokal** berdasarkan browser E2E, unit, dan PostgreSQL integration test sintetis. Detail root cause, bukti, batas validasi, serta risiko sisa ada pada [laporan Phase 01](13-PHASE-01-REMEDIATION.md). Deskripsi tiap finding berikut merekam baseline saat audit.

Severity mengikuti definisi P0–P4. Status browser, source, fixture, dan risiko bersyarat dicatat per temuan. Uraian keamanan menggunakan data sintetis dan bukti yang telah dibatasi.

## AUTH-01 · P0 · Kredensial dapat masuk ke URL saat JavaScript belum aktif

- **Route** — /login, /register
- **Komponen** — Formulir autentikasi
- **Viewport** — 390 px
- **Kondisi** — Chromium dengan JavaScript dimatikan. Nilai sintetis. Request dicegat sebelum jaringan.
- **Reproduksi** — Isi field dengan data uji lalu tekan CTA dan periksa metode serta nama parameter yang hendak dikirim.
- **Expected** — Kata sandi tidak pernah berada di URL atau dikirim dengan GET.
- **Actual** — Browser membentuk navigasi GET dengan parameter password. Registrasi juga menyertakan confirmPassword.
- **Bukti** — [Intercept nama parameter](browser-targeted-evidence.json)
- **Source** — src/features/auth/{LoginForm,RegisterForm}.tsx
- **Root cause** — Submit ditangani klien. Markup form tanpa method memakai GET ketika handler JavaScript belum tersedia.
- **Dampak** — Kredensial berpotensi tertinggal di histori, log HTTP, atau telemetry.
- **Rekomendasi** — Amankan jalur HTML sebelum hidrasi. Pastikan fallback tidak menerima secret dalam query dan jangan log nilai yang sensitif.
- **Acceptance criteria** — Uji tanpa JavaScript, hidrasi lambat, keyboard Enter, dan autofill. Tidak ada nilai kredensial di URL, log, atau request GET. Submit normal tetap berhasil.
- **Verifikasi** — Terverifikasi browser melalui intercept sintetis. Tidak ada penggunaan nilai nyata.

## REG-01 · P0 · Pendaftaran yang ditolak dapat mengubah data tim existing

- **Route** — /turnamen/[slug]/daftar
- **Komponen** — Service registrasi
- **Viewport** — Server, lintas viewport
- **Kondisi** — Prisma tiruan di memori, satu tim sintetis sudah terdaftar.
- **Reproduksi** — Jalankan service registrasi dengan kondisi duplikat pada fixture dan amati perubahan model tim.
- **Expected** — Penolakan duplikat tidak menyimpan perubahan. Kontak tim hanya diubah oleh pihak yang berwenang.
- **Actual** — Service menulis team.update sebelum menemukan registrasi duplikat dan mengembalikan error. Kontak sintetis berubah.
- **Bukti** — [Urutan write terisolasi](isolated-service-evidence.json)
- **Source** — src/services/tournament-team.service.ts, registerTeamPublicly
- **Root cause** — Pencocokan berdasarkan nama dan perubahan record terjadi sebelum pemeriksaan duplikat, tanpa transaksi atomik pada alur tersebut.
- **Dampak** — Kontak dan atribut tim bisa kehilangan integritas. Panitia berpotensi mengirim konfirmasi ke kontak yang salah.
- **Rekomendasi** — Pisahkan profil master dari data kiriman pendaftar. Validasi kepemilikan dan putuskan duplikat sebelum mutasi. Gunakan transaksi dan pembatasan unik.
- **Acceptance criteria** — Duplikat, penolakan, dan balapan dua permintaan meninggalkan profil serta pendaftaran konsisten. Pengujian DB nonproduksi mencakup rollback.
- **Verifikasi** — Terverifikasi di service dengan fixture. Tidak ada mutasi database aktual.

## UP-01 · P1 · Otorisasi API aset belum diberlakukan pada handler

- **Route** — /api/upload
- **Komponen** — Route Handler POST dan DELETE
- **Viewport** — Server
- **Kondisi** — Audit source dan GET baca-saja.
- **Reproduksi** — Periksa boundary middleware dan handler untuk pemeriksaan sesi, peran, kepemilikan, dan validasi file.
- **Expected** — Operasi perubahan aset memerlukan pengguna berizin dan akses ke aset tertentu.
- **Actual** — Handler tidak memeriksa identitas atau kepemilikan. MIME bergantung pada tipe yang dilaporkan file. GET memberi 405, yang tidak menguji operasi tulis.
- **Bukti** — [GET dan redirect](browser-evidence.json)
- **Source** — src/app/api/upload/route.ts, src/lib/storage.ts, src/lib/supabase/middleware.ts
- **Root cause** — Pemeriksaan aplikasi belum ada. Storage client memakai kunci publishable. Efek aktual bergantung pada kebijakan bucket/RLS.
- **Dampak** — Aset dapat berisiko disalahgunakan bila policy storage terlalu longgar. Pesan upstream juga dapat terekspos.
- **Rekomendasi** — Lakukan auth dan otorisasi per aset, validasi konten dan kebijakan SVG, batas request, serta pesan generik. Verifikasi RLS pada staging.
- **Acceptance criteria** — Pengguna anon dan user tanpa kepemilikan selalu ditolak sebelum storage. Hanya format yang diizinkan tersimpan. Respons tidak membawa detail upstream.
- **Verifikasi** — Gap source terverifikasi. Efek mutasi dan policy RLS terblokir untuk audit read-only.

## BR-01 · P1 · Status publikasi bagan tidak menyaring data di halaman detail

- **Route** — /turnamen/[slug]#bagan
- **Komponen** — Query detail dan bagan
- **Viewport** — 390 px dan server
- **Kondisi** — Turnamen dipublikasikan, status bagan terpisah.
- **Reproduksi** — Bandingkan syarat getBracketByTournamentId pada detail dengan query kartu live di Beranda. Verifikasi data hasil pada fixture.
- **Expected** — Dokumen undian hanya dikirim ke publik jika status sesuai kebijakan publikasi yang disetujui.
- **Actual** — Build release terisolasi merender tiga kartu dan tombol unduh untuk bagan DRAFT. Beranda mewajibkan bracket PUBLISHED.
- **Bukti** — [Fixture dan status terkait](production-fixture-evidence.json)
- **Source** — src/app/(public)/turnamen/[slug]/page.tsx, src/services/bracket.service.ts, src/app/(public)/page.tsx
- **Root cause** — Service internal dipakai oleh halaman publik tanpa query atau projection khusus untuk status publik.
- **Dampak** — Jadwal, pasangan, dan unduhan bisa terlihat sebelum panitia siap jika DRAFT bukan status publik yang diizinkan.
- **Rekomendasi** — Tegaskan izin untuk DRAFT, LOCKED, PUBLISHED per fitur. Terapkan filter sebelum serialize data atau menampilkan ekspor.
- **Acceptance criteria** — Fixture seluruh status membuktikan bagan yang belum diizinkan tidak dikirim melalui HTML/RSC, jadwal, share atau ekspor.
- **Verifikasi** — Terkonfirmasi pada release fixture dan inspeksi source.

## REG-02 · P1 · Validasi menerima nama spasi dan nomor tanpa digit

- **Route** — /turnamen/[slug]/daftar
- **Komponen** — Zod dan normalisasi
- **Viewport** — Server, lintas viewport
- **Kondisi** — Pemeriksaan schema asli dengan nilai sintetis.
- **Reproduksi** — Validasi nama berisi spasi dan nomor berisi pemisah tanpa digit.
- **Expected** — Input dinormalisasi dan diperiksa berdasarkan isi bermakna sebelum menyimpan.
- **Actual** — Kedua input lolos schema. Pemeriksaan panjang dan regex memakai string mentah.
- **Bukti** — [Hasil schema](isolated-service-evidence.json)
- **Source** — src/validators/public-registration.schema.ts, src/services/tournament-team.service.ts
- **Root cause** — Trim dan normalizeWhatsApp dilakukan sesudah pemeriksaan bentuk dasar, tanpa validasi digit hasil normalisasi.
- **Dampak** — Pendaftaran bisa menyimpan nama kosong atau nomor yang tidak dapat dihubungi.
- **Rekomendasi** — Validasi nilai yang telah di-trim dan nomor setelah normalisasi. Gunakan pesan yang menjelaskan format.
- **Acceptance criteria** — Spasi saja dan nomor tanpa digit ditolak di klien dan server. Format lokal dan internasional yang valid tetap diterima.
- **Verifikasi** — Terverifikasi melalui schema asli.

## ERR-01 · P2 · Halaman turnamen tidak ditemukan tampil default dengan HTTP 200

- **Route** — /turnamen/[slug] dan /daftar
- **Komponen** — 404 dan streaming
- **Viewport** — 390 dan 1440 px
- **Kondisi** — Slug fiktif yang tidak ada.
- **Reproduksi** — Buka slug fiktif dan lihat status HTTP, locale, dan jalan kembali.
- **Expected** — Slug tidak ditemukan punya status dan UI konsisten, bahasa Indonesia, serta link kembali ke daftar.
- **Actual** — Detail dan nested memberi HTTP 200 pada localhost dev untuk slug fiktif. Detail menampilkan halaman default berbahasa Inggris dan meta noindex.
- **Bukti** — [Bukti HTTP](browser-evidence.json) · [Mobile](screenshots/not-found-390.png)
- **Source** — src/app/(public)/turnamen/[slug]/page.tsx, src/app/(public)/turnamen/[slug]/loading.tsx, src/app/(public)/turnamen/[slug]/daftar/page.tsx
- **Root cause** — notFound terjadi di jalur async. Streaming dapat membuat status dikirim sebelum hasil lookup. Route tidak punya not-found lokal.
- **Dampak** — Pengguna kehilangan konteks navigasi. Mesin pencari atau monitoring dapat menilai halaman hilang sebagai berhasil.
- **Rekomendasi** — Pastikan jalur lookup/status menangani slug invalid dan sediakan state 404 berbahasa Indonesia.
- **Acceptance criteria** — Detail dan daftar untuk slug tidak ada mengembalikan status yang disepakati, noindex, dan CTA Semua turnamen. Uji streaming production-like.
- **Verifikasi** — Terverifikasi di dev. Lihat data produksi terisolasi untuk pembanding.

## EXP-01 · P2 · Poster QR tercetak dua kali

- **Route** — /turnamen/[slug]#bagan
- **Komponen** — Cetak QR
- **Viewport** — 1440 px ke A4
- **Kondisi** — Dialog QR target pendaftaran, Chromium menggunakan media print.
- **Reproduksi** — Cetak dari dialog dan buka PDF preview A4.
- **Expected** — Satu poster QR yang utuh per tindakan cetak.
- **Actual** — PDF browser menghasilkan dua halaman. Kedua halaman berisi QR yang sama dan bisa didekode.
- **Bukti** — [PDF preview](exports/qr-print-preview.pdf) · [Halaman kedua](screenshots/qr-print-preview-page-2.png) · [Decoder](export-evidence.json)
- **Source** — src/components/tournaments/MatchCenterShare.tsx, src/app/(public)/turnamen/[slug]/match-center.css
- **Root cause** — Konten belakang disembunyikan dengan visibility sehingga tetap memengaruhi jumlah halaman. Poster position fixed ikut berulang.
- **Dampak** — Memboroskan halaman dan menambah langkah pemilihan halaman.
- **Rekomendasi** — Isolasi satu halaman cetak poster dan keluarkan struktur belakang dari alur print.
- **Acceptance criteria** — Preview A4 dan Letter memberi satu poster, tidak terpotong, QR bisa didekode, serta tidak membawa tampilan di belakang dialog.
- **Verifikasi** — Terverifikasi PDF aktual dari Chromium print media. Printer fisik belum diuji.

## EXP-02 · P3 · Poster dan cetak QR belum memakai logo resmi

- **Route** — /turnamen/[slug]
- **Komponen** — Poster QR dan preview
- **Viewport** — 1440 dan 390 px
- **Kondisi** — Unduhan PNG poster dan print preview aktual.
- **Reproduksi** — Unduh poster, buka hasilnya, lalu bandingkan dengan PDF bagan dan brand kit.
- **Expected** — Poster yang dibagikan memberi atribusi LAGAKAMI dengan Liga Module dan tidak mengganggu pemindaian.
- **Actual** — PNG poster memuat nama, tujuan, URL dan QR. Logo Liga Module tidak dirender.
- **Bukti** — [Poster bagan](exports/Poster-QR-voli-antar-desa-2026-bracket.png)
- **Source** — src/components/tournaments/MatchCenterShare.tsx, .mc-share-poster
- **Root cause** — Renderer poster hanya mengambil konten tekstual dan QR dari dialog.
- **Dampak** — Aset lepas kurang mudah dikenali sebagai dokumen resmi LAGAKAMI.
- **Rekomendasi** — Gunakan logo Liga Module di header poster dan pertahankan quiet zone QR.
- **Acceptance criteria** — Semua varian poster menampilkan logo dengan rasio asli. QR, judul panjang, dan URL tetap terbaca.
- **Verifikasi** — Terverifikasi visual dan struktur komponen.

## BR-02 · P2 · Fit seluruh bagan menghasilkan teks kecil pada ponsel

- **Route** — /turnamen/[slug]#bagan
- **Komponen** — Zoom dan fit
- **Viewport** — 390 px
- **Kondisi** — Bagan aktual 16 slot, zoom default, lalu pilih Sesuaikan dengan layar.
- **Reproduksi** — Tekan fit lalu baca identitas tim, nomor, dan status.
- **Expected** — Fit memberi orientasi dan menyediakan cara yang jelas untuk kembali ke ukuran terbaca.
- **Actual** — Skala fit 28% pada ponsel. Reset dan scroll berfungsi, tetapi dari kondisi fit teks menjadi sangat kecil.
- **Bukti** — [Kontrol dan ukuran viewport](browser-evidence.json) · [Bagan ponsel](screenshots/bagan-390.png)
- **Source** — src/components/bracket/RallyBracket.tsx, src/app/(public)/turnamen/[slug]/rally-bracket.css
- **Root cause** — Seluruh pohon diperkecil secara seragam agar masuk ke lebar viewport.
- **Dampak** — Penonton mudah kehilangan konteks dan perlu reset untuk membaca laga.
- **Rekomendasi** — Jelaskan mode ikhtisar dan sediakan pembesaran/scroll ke laga aktif serta alternatif daftar yang ringkas.
- **Acceptance criteria** — Pada 320–430 px, tombol fit mengomunikasikan mode ikhtisar. Pengguna dapat membuka laga pilihan pada ukuran terbaca lewat satu tindakan.
- **Verifikasi** — Terverifikasi browser pada bagan aktual. Batas ekstrem merujuk QA terdahulu.

## VIS-01 · P2 · Sora tidak termuat pada kunjungan awal Beranda dan direktori

- **Route** — /, /turnamen
- **Komponen** — Heading, body dan footer
- **Viewport** — 390 px, cold navigation
- **Kondisi** — Sampel dan konfigurasi yang dicatat pada bukti tertaut.
- **Reproduksi** — Periksa font computed dan FontFaceSet setelah fonts.ready.
- **Expected** — Sora lokal termuat pada semua route publik, termasuk footer.
- **Actual** — Beranda/direktori menyebut Sora tanpa face termuat. Footer memakai Archivo Black. Match Center dan auth punya face Sora yang termuat.
- **Bukti** — [FontFaceSet](browser-targeted-evidence.json)
- **Source** — src/app/(public)/rally.css, src/app/(public)/layout.tsx, src/app/(public)/turnamen/[slug]/match-center.css, src/app/(auth)/auth.css
- **Root cause** — Definisi face tersedia di CSS route detail dan auth. Footer default memakai font-heading global.
- **Dampak** — Tipografi dan ritme visual berbeda antarhalaman dan saat deep link.
- **Rekomendasi** — Pusatkan font publik, pakai inheritance konsisten pada heading/footer, ukur transfer dan render.
- **Acceptance criteria** — Face Sora lokal termuat di kunjungan dingin Beranda dan direktori. Footer konsisten pada semua route. Long title tetap reflow.
- **Verifikasi** — Terverifikasi di Chromium.

## MOT-01 · P2 · Reveal judul autentikasi tetap bergerak saat reduced motion aktif

- **Route** — /login, /register
- **Komponen** — Masked typography reveal
- **Viewport** — 390 px
- **Kondisi** — Sampel dan konfigurasi yang dicatat pada bukti tertaut.
- **Reproduksi** — Ubah preferensi reduced motion dan lihat computed animationName.
- **Expected** — Gerakan non-esensial berhenti untuk preferensi reduced motion.
- **Actual** — Dua heading art login masih mempunyai lk-auth-reveal. Register menggunakan aturan CSS yang sama.
- **Bukti** — [Computed animationName](browser-targeted-evidence.json)
- **Source** — src/app/(auth)/auth.css, .lk-auth-headline strong dan media reduced motion
- **Root cause** — Specificity selector reduced motion lebih rendah dari selector animasi judul.
- **Dampak** — Pengguna yang sensitif terhadap gerak masih menerima reveal vertikal.
- **Rekomendasi** — Gunakan aturan reduced motion yang mengatasi specificity judul dan audit komponen serupa.
- **Acceptance criteria** — Semua elemen non-esensial pada kedua route computed animation-name none saat reduce, termasuk setelah preferensi diubah tanpa reload.
- **Verifikasi** — Terverifikasi langsung pada login. Register mengikuti sumber yang sama.

## LIVE-01 · P2 · Skor yang tertunda atau offline tidak diberi konteks

- **Route** — /, /turnamen/[slug]
- **Komponen** — Live score dan refresh
- **Viewport** — 390 dan 1440 px
- **Kondisi** — Sampel dan konfigurasi yang dicatat pada bukti tertaut.
- **Reproduksi** — Audit alur render dan refresh, cek pertandingan aktif sintetis serta data aktual tanpa live.
- **Expected** — Penonton tahu kapan skor diperbarui dan ketika jaringan putus.
- **Actual** — Detail memakai polling 30 detik saat terlihat dan online. Tidak ada sinyal koneksi, umur data, atau retry eksplisit. Beranda tidak punya polling panel.
- **Bukti** — [Fixture live dan benchmark](production-fixture-evidence.json)
- **Source** — src/components/tournaments/PublicTournamentTabs.tsx, src/components/tournaments/MatchCenterScores.tsx, src/app/(public)/page.tsx
- **Root cause** — Refresh dipicu router tanpa state transport. Cache bagan memakai revalidate 60 detik dan invalidasi dari tindakan admin.
- **Dampak** — Penonton dapat mengira skor lama masih terkini.
- **Rekomendasi** — Tampilkan waktu pembaruan, offline/stale dan tindakan muat ulang. Ukur invalidasi dan polling di staging.
- **Acceptance criteria** — Simulasi skor berubah dan offline/online menunjukkan state jelas. Scroll dan dialog tetap stabil. Ukur p95 keterlambatan pada jaringan venue.
- **Verifikasi** — Source dan state dasar diverifikasi. Latensi perubahan skor end-to-end belum diukur.

## DISC-01 · P2 · Filter dan pagination belum siap untuk arsip besar

- **Route** — /turnamen
- **Komponen** — Pencarian, status, daftar
- **Viewport** — 390 dan 1440 px
- **Kondisi** — Sampel dan konfigurasi yang dicatat pada bukti tertaut.
- **Reproduksi** — Daftar aktual, query tidak cocok dan seleksi filter.
- **Expected** — Hasil tepat dan jumlah row per request terkendali. Identitas produk dan filter konsisten.
- **Actual** — Search nama/lokasi, kategori, status dan empty state ada. Query memuat semua turnamen terbit sebelum filter JS. Urutan fixed terbaru dibuat. Tidak ada paging, deadline atau kapasitas terstruktur.
- **Bukti** — [Hasil pencarian browser](browser-evidence.json) · [Empty state](screenshots/directory-empty-390.png)
- **Source** — src/app/(public)/turnamen/page.tsx, prisma/schema.prisma
- **Root cause** — Query published tunggal, status prioritas registrasi, dan tidak ada model tenggat/kuota.
- **Dampak** — Pencarian menjadi lebih berat saat arsip tumbuh. Tim sulit menilai sisa kesempatan daftar.
- **Rekomendasi** — Pindahkan filter dan pagination ke query, definisikan sorting dan cara menampilkan status acara vs registrasi.
- **Acceptance criteria** — Query fixture besar dibatasi, pagination mempertahankan filter, edge case nama/lokasi tetap cocok. Tambahkan kuota/deadline hanya setelah aturan produk disetujui.
- **Verifikasi** — Fitur aktual teruji dan ketiadaan pagination teridentifikasi. Beban besar belum diukur.

## COPY-01 · P3 · Label memberi kesan tujuan yang lebih spesifik daripada tautan

- **Route** — /, /turnamen/[slug], /turnamen
- **Komponen** — Pintasan dan label kompetisi
- **Viewport** — 390 dan 1440 px
- **Kondisi** — Sampel dan konfigurasi yang dicatat pada bukti tertaut.
- **Reproduksi** — Periksa href Beranda dan teks Match Center.
- **Expected** — Label menamai tujuan aktual dan memakai istilah voli yang familiar.
- **Actual** — Daftar tim, Bagan dan Semua pertandingan mengarah ke direktori. Raw PUTRA dan Best of tampil di area publik. Judul direktori memakai Daftar Turnamen Olahraga.
- **Bukti** — [Beranda](screenshots/home-390.png) · [Informasi](screenshots/informasi-390.png)
- **Source** — src/app/(public)/page.tsx, src/app/(public)/turnamen/page.tsx, src/app/(public)/turnamen/[slug]/page.tsx
- **Root cause** — Beberapa pintasan menunjuk ke tujuan generik. Enum dan istilah internal dipakai langsung.
- **Dampak** — Pengunjung perlu langkah tambahan dan kategori kurang natural.
- **Rekomendasi** — Ubah copy agar jujur terhadap tujuan. Pilih mapping kategori dan perjelas format set serta status.
- **Acceptance criteria** — Pengguna memahami apa yang dibuka sebelum klik. Enum tidak tampil mentah. Jumlah set menang selalu dilabeli dengan jelas.
- **Verifikasi** — Terverifikasi browser dan inspeksi sumber.

## SEO-01 · P2 · Metadata dan aturan indeks publik belum lengkap

- **Route** — /, /turnamen, /turnamen/[slug], /login, /register
- **Komponen** — Head dan crawler
- **Viewport** — 1440 px
- **Kondisi** — Sampel dan konfigurasi yang dicatat pada bukti tertaut.
- **Reproduksi** — Ambil metadata dan cek robots.txt/sitemap.xml.
- **Expected** — URL canonical, preview sosial, dan aturan indexing jelas per tipe halaman.
- **Actual** — Canonical dan JSON-LD tidak ditemukan pada sampel. Beranda/direktori tidak memiliki OG. Detail punya OG dan Twitter tetapi tidak canonical. robots.txt/sitemap.xml 404. Auth tidak memiliki noindex eksplisit.
- **Bukti** — [Hasil metadata](browser-evidence.json)
- **Source** — src/app/layout.tsx, src/app/(public)/layout.tsx, src/app/(public)/turnamen/[slug]/page.tsx, konfigurasi routing
- **Root cause** — Metadata publik masih set parsial per route. Belum ada route sitemap/robots.
- **Dampak** — Distribusi acara dan preview berbagi tidak konsisten. Pencarian dapat menampilkan halaman utilitas atau variasi filter.
- **Rekomendasi** — Tetapkan domain canonical, metadata dan gambar fallback. Sediakan sitemap hanya untuk konten publik. Putuskan kebijakan noindex auth/varian query.
- **Acceptance criteria** — Metadata crawler lulus untuk URL publik, variasi filter dan slug invalid. OG memakai host HTTPS aktif. Sitemap menolak draft dan halaman utilitas sesuai kebijakan.
- **Verifikasi** — Terverifikasi di localhost. Index dan preview platform sosial aktual belum diuji.

## SEC-01 · P1 · Registry melaporkan advisori pada dependensi produksi

- **Route** — Semua route
- **Komponen** — Dependensi
- **Viewport** — Server
- **Kondisi** — npm audit --omit=dev. Tidak ada reproduksi ofensif.
- **Reproduksi** — Bandingkan lockfile dengan advisori registry dan periksa kecocokan jalur runtime.
- **Expected** — Dependensi berisiko ditangani dan mitigasi cocok dengan runtime/deployment.
- **Actual** — Registry melaporkan 22 paket dengan advisori, termasuk kategori kritis pada next. Keterjangkauan tiap advisori pada aplikasi belum dinilai.
- **Bukti** — [Daftar advisori](dependency-evidence.json)
- **Source** — package.json, package-lock.json
- **Root cause** — Versi terpasang berada dalam rentang advisori registry. Sebagian paket transitif mungkin hanya dipakai tooling.
- **Dampak** — Risiko go-live sampai advisori relevan ditriase dan versi operasi diverifikasi.
- **Rekomendasi** — Triase Next.js dan dependensi runtime dulu. Uji patch dalam build dan staging. Dokumentasikan pengecualian tooling.
- **Acceptance criteria** — Advisori kritis/tinggi yang dapat dijangkau diselesaikan atau dimitigasi dengan bukti. Uji ulang boundary auth dan public APIs.
- **Verifikasi** — Terverifikasi registry. Eksploitabilitas tidak diuji.

## SEC-02 · P2 · Header proteksi tidak terlihat pada server dev

- **Route** — Route publik sampel
- **Komponen** — HTTP headers
- **Viewport** — Server
- **Kondisi** — Respons localhost port 3000.
- **Reproduksi** — Periksa CSP, Referrer-Policy, frame policy, MIME dan kebijakan transport di respons.
- **Expected** — Header sesuai ancaman dan lingkungan deploy. HTTPS diperkuat pada host publik.
- **Actual** — Header proteksi yang diperiksa tidak terlihat di respons dev. next.config.ts tidak mengatur headers.
- **Bukti** — [Respons tersaring](browser-evidence.json)
- **Source** — next.config.ts, konfigurasi reverse proxy deployment
- **Root cause** — Aplikasi tidak mengirim header dari konfigurasi lokal. Edge atau proxy produksi bisa memiliki kebijakan sendiri.
- **Dampak** — Klikjacking, kebocoran URL melalui referrer atau konten pihak ketiga belum punya kontrol yang terverifikasi.
- **Rekomendasi** — Periksa edge produksi di staging HTTPS. Tetapkan header bertahap dengan allowlist logo/storage dan mode report-only bila diperlukan.
- **Acceptance criteria** — Header terverifikasi pada respons HTTPS dan preview sosial/print/export tidak mengalami regresi.
- **Verifikasi** — Terverifikasi dev. Header edge produksi belum diverifikasi.

## PRIV-01 · P2 · Penjelasan data pendaftaran hanya mencakup kontak operasional

- **Route** — /turnamen/[slug]/daftar
- **Komponen** — Formulir penanggung jawab dan data publik
- **Viewport** — 390 px/fixture
- **Kondisi** — Sampel dan konfigurasi yang dicatat pada bukti tertaut.
- **Reproduksi** — Inspeksi form dan server action. Sampel halaman peserta read-only.
- **Expected** — PIC mengetahui tujuan, pihak yang dapat melihat, dan cara meminta koreksi atau penghapusan.
- **Actual** — Form menjelaskan penggunaan nomor WA untuk konfirmasi. Tidak ada tautan kebijakan, informasi retensi, atau kanal permintaan data. Output publik peserta yang diperiksa berisi identitas tim, bukan kolom PIC.
- **Bukti** — [Panel pendaftaran aktual](screenshots/registration-390.png) · [Fixture](production-fixture-evidence.json)
- **Source** — src/features/tournaments/PublicRegistrationForm.tsx, src/features/tournaments/public-actions.ts, src/app/(public)/turnamen/[slug]/page.tsx
- **Root cause** — Tidak ada halaman atau komponen informasi privasi di inventaris publik.
- **Dampak** — Pendaftar kurang memahami penggunaan dan pengelolaan kontaknya.
- **Rekomendasi** — Setujui kebijakan data minimal, tampilkan pemberitahuan pada form, dan tetapkan kanal koreksi/penghapusan.
- **Acceptance criteria** — Info tepat di dekat submit. Hanya atribut tim yang disetujui lolos payload publik. Kebijakan bucket, log, dan retensi teruji di staging.
- **Verifikasi** — UI, projection peserta dan hasil action ditinjau. RLS dan log produksi belum diuji.

## UX-01 · P2 · Pendaftaran berbayar bergantung pada percakapan manual

- **Route** — /turnamen/[slug]/daftar
- **Komponen** — Konfirmasi dan pembayaran
- **Viewport** — 390 px/fixture
- **Kondisi** — Sampel dan konfigurasi yang dicatat pada bukti tertaut.
- **Reproduksi** — Biaya lebih dari nol, status hasil service UNPAID.
- **Expected** — Tim tahu tindakan, waktu tindak lanjut, dan jalur bantuan. Panitia dapat melacak progres.
- **Actual** — Konfirmasi mengarahkan tim menghubungi panitia. Tidak ada instruksi rekening terstruktur, bukti bayar publik, atau status tindak lanjut mandiri yang ditemukan.
- **Bukti** — [Kasus gratis dan berbayar](isolated-service-evidence.json) · [Browser fixture](production-fixture-evidence.json)
- **Source** — src/features/tournaments/PublicRegistrationForm.tsx, src/services/tournament-team.service.ts
- **Root cause** — Konfirmasi bergantung pada informasi kontak opsional dan alur pembayaran manual.
- **Dampak** — Tim dapat mengira pendaftaran berarti pembayaran terverifikasi atau tidak tahu siapa yang harus dihubungi.
- **Rekomendasi** — Perjelas status dan SLA panitia, serta tampilkan kanal dukungan bila ada. Tentukan kebutuhan status berbayar publik sebelum menambah gateway.
- **Acceptance criteria** — Konfirmasi gratis dan berbayar beda status dan CTA. Jangan menampilkan status lunas untuk UNPAID. Ada fallback saat nomor panitia kosong.
- **Verifikasi** — Status layanan terverifikasi di fixture. Transfer, WhatsApp aktual, dan verifikasi operasional belum dilakukan.

## PERF-01 · P2 · Biaya pemuatan detail dan katalog perlu anggaran terpisah

- **Route** — /, /turnamen, /turnamen/[slug]
- **Komponen** — Jaringan, RSC, aset
- **Viewport** — 1440 px dev dan 390 px release lokal
- **Kondisi** — Sampel dan konfigurasi yang dicatat pada bukti tertaut.
- **Reproduksi** — Observasi Chromium. Satu sampel per route, aset lokal, fixture untuk release.
- **Expected** — Critical path detail terukur, asset nonkritis ditunda, dan biaya data katalog dibatasi.
- **Actual** — Dev detail mencatat LCP 2600 ms dan 895389 byte JS transfer pada sampel. Data detail memakai query turnamen dan relasi bagan, serta QR dipaketkan pada komponen tab. Data release terisolasi memiliki karakter berbeda.
- **Bukti** — [Dev trace ringkas](browser-evidence.json) · [Release fixture](production-fixture-evidence.json)
- **Source** — src/app/(public)/turnamen/[slug]/page.tsx, src/components/tournaments/PublicTournamentTabs.tsx, src/components/tournaments/MatchCenterShare.tsx, src/app/(public)/turnamen/page.tsx
- **Root cause** — Biaya SSR/database, Next dev dan bundle klien tidak dipisahkan oleh satu hasil pengamatan. Ekspor PDF sudah memakai dynamic import.
- **Dampak** — Pengguna jaringan venue dapat melihat shell sebelum data dan interaksi tersedia.
- **Rekomendasi** — Ukur cold/warm dengan throttling dan backend staging. Lazy-load fitur share, tinjau query/projection, serta tetapkan budget per route.
- **Acceptance criteria** — Tiga run cold/warm dan p75 produksi tercatat. Target LCP 2,5s, INP 200ms, CLS 0,1 pada sampel representatif. Tidak ada regresi tombol ekspor.
- **Verifikasi** — Snapshot terukur. Bottleneck end-to-end belum dipastikan.

## A11Y-01 · P2 · Tab native dialog melewati browser chrome sebelum kembali

- **Route** — /turnamen/[slug]#jadwal-hasil
- **Komponen** — Fokus modal laga
- **Viewport** — 390 px
- **Kondisi** — Sampel dan konfigurasi yang dicatat pada bukti tertaut.
- **Reproduksi** — Buka detail via Enter lalu tekan Tab berulang, Escape untuk menutup.
- **Expected** — Fokus tetap pada kontrol dialog saat navigasi dan kembali ke pemicu setelah tutup.
- **Actual** — Fokus mencapai kontrol dan region skor. Pada wrap, activeElement BODY dan document.hasFocus false sebentar, lalu fokus kembali ke tombol dialog. Latar tidak menerima fokus. Escape mengembalikan fokus.
- **Bukti** — [Jejak fokus](browser-targeted-evidence.json)
- **Source** — src/components/tournaments/MatchCenterDialog.tsx, src/components/tournaments/MatchCenterScores.tsx
- **Root cause** — showModal membuat latar inert. Wrap browser native dapat memasukkan chrome browser.
- **Dampak** — Navigasi keyboard mempunyai satu langkah ekstra. Dampak screen reader belum diketahui.
- **Rekomendasi** — Validasi dengan keyboard dan screen reader pada beberapa browser. Tambah pengelolaan wrap bila pengalaman pengguna membutuhkannya.
- **Acceptance criteria** — Tidak ada fokus yang jatuh ke konten belakang. Tutup mengembalikan fokus. Pengujian manual menjelaskan perilaku wrap dan pengumuman dialog.
- **Verifikasi** — Terverifikasi browser. Temuan usability, bukan klaim pelanggaran WCAG.

## A11Y-02 · P2 · Tautan lewati navigasi belum disediakan

- **Route** — Route publik dengan navbar
- **Komponen** — Landmark dan keyboard
- **Viewport** — 390 dan 1440 px/source
- **Kondisi** — Sampel dan konfigurasi yang dicatat pada bukti tertaut.
- **Reproduksi** — Inspeksi layout bersama dan landmark.
- **Expected** — Pengguna keyboard dapat menavigasi langsung ke konten utama.
- **Actual** — Ada main dan nav berlabel. Layout tidak mencantumkan tautan Lompat ke konten.
- **Bukti** — [Inventaris source](01-ROUTE-COMPONENT-INVENTORY.md)
- **Source** — src/app/(public)/layout.tsx, src/components/layout/PublicNavbar.tsx
- **Root cause** — Layout punya landmark tanpa mekanisme lewati navbar eksplisit.
- **Dampak** — Pengguna keyboard harus melewati navigasi berulang untuk setiap halaman.
- **Rekomendasi** — Tambahkan tautan fokus-visible menuju main dan uji urutan fokus.
- **Acceptance criteria** — Tab awal menunjukkan Lompat ke konten. Enter memindah fokus ke main tanpa menutupi heading oleh sticky navbar.
- **Verifikasi** — Terverifikasi source. Penilaian manual pembaca layar belum dilakukan.

## A11Y-03 · P2 · Nama tim sangat panjang menguasai kartu skor mobile

- **Route** — /turnamen/[slug]#ringkasan
- **Komponen** — MatchScoreboard dan tabel skor per set
- **Viewport** — 390 px
- **Kondisi** — Fixture BO5 dengan nama sintetis tanpa spasi yang panjang dan set kelima berjalan.
- **Reproduksi** — Buka ringkasan fixture, lihat susunan nama tim, skor berjalan, dan tabel set.
- **Expected** — Skor dan status set segera ditemukan. Nama lengkap tetap dapat diakses.
- **Actual** — Halaman tidak melebar. Nama panjang membungkus menjadi banyak baris dan membesarkan scoreboard serta tabel secara signifikan.
- **Bukti** — [Screenshot live BO5](screenshots/fixture-live-390.png) · [Hasil fixture](production-fixture-evidence.json)
- **Source** — src/components/tournaments/MatchCenterScores.tsx, src/app/(public)/turnamen/[slug]/match-center.css
- **Root cause** — Overflow-wrap mencegah overflow horizontal tanpa batas ruang untuk nama yang tidak memiliki pemisah.
- **Dampak** — Skor dan rincian membutuhkan lebih banyak scroll di ponsel.
- **Rekomendasi** — Tetapkan ruang nama di panel ringkas dan sediakan nama lengkap pada detail yang dapat dicapai keyboard.
- **Acceptance criteria** — Nama 255 karakter, dengan dan tanpa spasi, diuji di 320–430 px. Poin berlangsung segera terlihat dan nama lengkap dapat dibaca melalui detail.
- **Verifikasi** — Terkonfirmasi di fixture release Chromium.

