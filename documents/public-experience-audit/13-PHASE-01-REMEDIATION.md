# Phase 01 — Critical security and data integrity remediation

Tanggal: 28 November 2026  
Scope: AUTH-01 dan REG-01 saja. Pengujian memakai akun, credential, serta record sintetis pada PostgreSQL lokal khusus `lagakami_phase01_test`. Tidak ada akses atau perubahan ke database produksi dan tidak ada migrasi.

## Status

| Temuan | Status | Dasar |
| --- | --- | --- |
| AUTH-01 | **CLOSED pada kode dan fixture lokal** | Build release, lint terarah, unit test, dan E2E Chromium membuktikan markup POST, field nonaktif tanpa JavaScript, login berhasil, error register generik, serta tidak ada credential pada query URL yang diuji. |
| REG-01 | **CLOSED pada kode dan fixture PostgreSQL lokal** | Duplicate, rollback kegagalan database, dan dua skenario delapan request konkuren lulus. Record tim serta pendaftaran diperiksa langsung. |

Status ini belum merupakan persetujuan rilis produksi. Log edge/proxy yang mungkin telah menyimpan URL historis, Supabase Auth hosted, serta perilaku operasional staging tidak termasuk verifikasi lokal.

## Root cause dan perubahan

### AUTH-01

Sebelum perbaikan, login dan register hanya mengandalkan `onSubmit` klien tanpa method eksplisit. Markup HTML memakai GET apabila handler tidak aktif. Browser audit sebelumnya mencegat request tersebut sebelum dikirim.

Form bersama pada `src/features/auth/AuthControls.tsx` sekarang mendeklarasikan POST. Field dan tombol berada dalam fieldset yang tetap disabled pada server render dan baru aktif setelah hidrasi. Jika JavaScript dinonaktifkan atau bundle gagal dimuat, browser tidak mengirim data form. Halaman memberi instruksi untuk mengaktifkan JavaScript. Ini merupakan fail-closed; autentikasi tanpa JavaScript belum didukung karena aplikasi memakai Supabase client SDK dan tidak memiliki handler server auth pada jalur ini.

Middleware menghapus field legacy `email`, `password`, `confirmPassword`, dan `fullName` dari query login/register yang sudah terlanjur terbentuk, menetapkan `Cache-Control: no-store` dan `Referrer-Policy: no-referrer`, serta menerapkan header privasi setelah header refresh session agar tidak tertimpa. Redirect autentikasi yang ada tetap menuju dashboard tetap, bukan membangun URL dari input. Form registrasi kini menampilkan pesan generik, bukan pesan upstream mentah. Login sudah memakai pesan generik.

Source scoped diperiksa untuk pemanggilan `console`/logger; tidak ditemukan logging credential pada form auth, middleware, atau service registrasi terkait. E2E memverifikasi redirect yang dibersihkan dan error provider tidak muncul pada antarmuka. Log reverse proxy/edge tidak tersedia untuk inspeksi.

Pengujian release fixture memeriksa login/register dengan JavaScript mati dan dengan request bundle diblokir. Kedua route memakai POST, field sensitif serta CTA nonaktif, dan `FormData` kosong. Pengujian login terhidrasi membuktikan provider menerima POST sintetis dan browser menuju dashboard tanpa query. Kasus signup error memastikan detail provider yang mengandung marker sintetis tidak muncul di UI. Permintaan URL legacy dibersihkan dari Location serta mendapat header privasi.

### REG-01

Sebelum perbaikan, service dapat memperbarui `Team` berdasarkan nama dan baru kemudian mendeteksi duplikasi di `TournamentTeam`. Saat duplikat ditolak, perubahan kontak pada master team telah tersimpan.

`registerTeamPublicly` sekarang memeriksa turnamen dan registrasi duplikat sebelum menulis. Lookup, pembuatan/pembaruan `Team`, dan pembuatan `TournamentTeam` berada pada satu transaksi PostgreSQL Serializable. Konflik serialisasi P2034 dicoba ulang terbatas. Constraint unik yang sudah ada pada `(tournamentId, teamId)` tetap menjadi pertahanan terakhir; konflik constraint tersebut dipetakan ke pesan duplikat yang ramah. Error lain dilempar agar transaksi membatalkan seluruh perubahan. Tidak ada perubahan schema atau migrasi.

Tes database membandingkan seluruh kolom Team dan TournamentTeam sebelum/sesudah duplikat, memaksa constraint fixture menolak pendaftaran untuk membuktikan rollback saat memakai Team yang sudah ada dan saat membuat Team baru, serta menjalankan delapan request bersamaan untuk nama baru dan Team yang sudah ada. Tiap balapan menghasilkan tepat satu pemenang, tujuh penolakan, satu Team, dan satu pendaftaran. Constraint compound unik diuji langsung.

## File yang diubah atau ditambahkan

- `src/features/auth/AuthControls.tsx` — form POST dengan kontrol fail-closed sebelum hidrasi.
- `src/features/auth/LoginForm.tsx`, `src/features/auth/RegisterForm.tsx` — memakai form bersama dan pesan signup generik.
- `src/lib/supabase/middleware.ts` — bersihkan query legacy dan pasang header privasi.
- `src/services/tournament-team.service.ts` — transaksi Serializable, cek duplikat sebelum write, retry konflik terbatas.
- `src/features/auth/AuthControls.test.tsx` — regression unit untuk method POST dan fieldset nonaktif saat server render.
- `src/services/tournament-team.integration.test.ts` — regression PostgreSQL untuk duplikat, rollback, constraint dan concurrency.
- `tests/phase01.e2e.mjs` — E2E build produksi lokal untuk tanpa/bundle JavaScript, query legacy, login, error signup, dan duplicate registration.
- `documents/public-experience-audit/02-COVERAGE-MATRIX.csv` — status coverage fase ini.
- `documents/public-experience-audit/13-PHASE-01-REMEDIATION.md` — laporan hasil.

Tidak ada file schema atau migration yang berubah. Constraint unik pendaftaran telah tersedia sebelum fase ini.

## Bukti pengujian aktual

| Pemeriksaan | Hasil |
| --- | --- |
| `next build` release dengan env Supabase loopback dan PostgreSQL fixture | Lulus. Compile, TypeScript, page data, dan static generation selesai. |
| `tsc --noEmit --incremental false` | Lulus. |
| Prisma schema validation | Lulus setelah menunjuk schema engine lokal. Schema tetap valid. |
| ESLint pada seluruh file implementasi dan regression fase ini | Lulus tanpa warning. |
| Unit dan regression terkait (auth + test utilitas existing yang dipilih) | 13 lulus, 0 gagal. Termasuk 5 test database PostgreSQL. |
| E2E Chromium pada production build lokal | 6 lulus, 0 gagal, 5 alur browser di dalam suite: tanpa/bundle JS, query legacy, login, signup, duplicate registration. |
| Database fixture | PostgreSQL 18, loopback `127.0.0.1:55439`, database `lagakami_phase01_test`; tidak ada migrasi atau koneksi produksi. |
| Migration | Tidak diperlukan. |

Run lint dan test terarah memakai file serta perintah lokal. E2E perlu build terbaru, PostgreSQL fixture yang sesuai, serta Playwright/Chromium terpasang. `tests/phase01.e2e.mjs` menolak URL fixture selain loopback dan nama database khusus.

Full-repository lint sebelumnya melaporkan enam error pada file admin yang tidak masuk scope fase ini (`admin/operators/page.tsx`, `AdminShell.tsx`, `Modal.tsx`). Lint terarah untuk seluruh file fase ini lulus. Prisma validation awal mencoba mengunduh engine dan ditolak proxy lokal; validasi diulang dengan binary engine repository dan lulus.

## Batas verifikasi dan risiko tersisa

- Browser tanpa JavaScript kini aman tetapi tidak dapat login atau registrasi. Implementasi server-side auth tidak ditambahkan karena perlu perubahan arsitektur dan validasi CSRF/session terpisah.
- Aplikasi tidak lagi menulis nilai sensitif ke URL. Log reverse proxy/edge yang menerima URL lama sebelum middleware tidak dapat dibersihkan atau dinilai dari lingkungan ini. Jika URL kredensial pernah benar-benar dikirim, pemilik deployment perlu meninjau retensi log dan merotasi kredensial yang relevan.
- Tes signup provider memakai stub loopback dengan credential sintetis, bukan proyek Supabase hosted. Konfigurasi callback, email, rate limit, dan deployment tetap perlu diuji pada staging nonproduksi.
- Keunikan nama tim per pemilik tidak dipaksakan oleh schema. Transaksi Serializable dan constraint compound registration menjaga race pada pendaftaran turnamen yang diuji. Flow admin atau worker lain yang mengubah master Team berada di luar scope dan perlu disertakan sebelum mengklaim seluruh writer terkoordinasi.
- Pendaftaran sukses dengan nama Team yang sudah ada tetap dapat memperbarui profil Team sesuai perilaku existing. Perubahan produk atas kepemilikan/otorisasi profil master tidak masuk cakupan; kasus gagal/duplikat kini tidak menulis.
- Tidak ada perubahan UX selain pesan fail-closed ketika JavaScript tidak tersedia dan pesan error yang lebih generik. Perubahan tampilan tidak dilakukan.

## Keputusan sebelum fase berikutnya

AUTH-01 dan REG-01 dapat dipindahkan dari backlog P0 untuk build lokal yang diuji. Jangan menutup PRIV-01 atau menyatakan kesiapan produksi dari hasil ini. Lanjutkan P1 backlog terpisah, dan verifikasi log edge serta alur Supabase pada staging tanpa data produksi sebelum rilis.
