# Pemulihan kata sandi LAGAKAMI

Di halaman masuk, pilih **Lupa kata sandi?**, masukkan email akun, lalu buka tautan dari email di browser yang sama dengan saat meminta reset. Setelah kata sandi tersimpan, aplikasi kembali ke halaman masuk dan menampilkan konfirmasi. Minta tautan baru jika tautan sebelumnya sudah kedaluwarsa atau sudah digunakan.

## Konfigurasi Supabase

1. Setel `NEXT_PUBLIC_APP_URL` ke origin aplikasi yang dipakai pengguna, misalnya `http://localhost:3000` untuk lokal. Untuk deployment, pakai origin HTTPS.
2. Di Supabase **Authentication → URL Configuration → Redirect URLs**, tambahkan origin tersebut diikuti `/auth/recovery`. Contoh lokal adalah `http://localhost:3000/auth/recovery`. Gunakan host yang sama saat membuka aplikasi.
3. Template email **Reset Password** menggunakan tautan `{{ .ConfirmationURL }}` agar Supabase mengirim balik kode PKCE ke callback. Jika template sudah dikustomisasi, periksa tautannya.
4. Konfigurasikan SMTP sendiri untuk pengiriman ke alamat pengguna di luar tim proyek. Uji alur dengan akun uji di proyek nonproduksi sebelum go-live.

Callback menukar kode lewat Supabase dan mengarahkan pengguna ke formulir kata sandi baru. Sesi pemulihan memakai cookie tersendiri. Formulir memakai sesi tersebut untuk memperbarui kata sandi akun.

## Jika pengiriman dibatasi

Periksa log Auth proyek untuk membedakan batas permintaan akun atau IP dari kuota pengiriman email proyek. Supabase menerapkan jeda default 60 detik untuk permintaan reset pada akun yang sama. Pengirim email bawaan memiliki kuota 2 email per jam untuk seluruh proyek, termasuk email autentikasi lainnya. Untuk pengiriman rutin, siapkan SMTP sendiri lalu tinjau kuota di **Authentication → Rate Limits**. [Batas Supabase Auth](https://supabase.com/docs/guides/auth/rate-limits)

[Konfigurasi Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls) · [SMTP Supabase](https://supabase.com/docs/guides/auth/auth-smtp)
