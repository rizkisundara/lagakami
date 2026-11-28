# Acceptance criteria — Tournament Match Center

Catat PASS/FAIL/NOT RUN beserta bukti dan kondisi fixture. Gunakan data tes/isolasi yang aman, bukan mutasi produksi.

- [ ] Identitas: logo dan hero sama dengan master, tidak ada logo lama atau elemen demo. Sora terintegrasi atau fallback terdokumentasi.
- [ ] Route dinamis bekerja untuk minimal dua turnamen berbeda jika fixture tersedia. Slug tidak ditemukan/draft/private mengikuti aturan akses existing; akses langsung dan endpoint registrasi tidak dapat melewati izin.
- [ ] Hero, ringkasan, tab dan scoreboard sesuai screenshot; 320, 360, 390, 430, 768 dan 1440 px; tidak ada horizontal overflow halaman. Nama panjang/metadata kosong tidak clipping; tab dan bagan scroll internal.
- [ ] Tab, filter tanggal/status, jadwal, hasil, pencarian peserta, detail match dan semua fungsi sebelumnya berfungsi. Deep link/refresh/back sesuai perilaku existing.
- [ ] State tanpa peserta, tanpa jadwal, tanpa bagan, loading/error, tidak ada live, satu/beberapa live, selesai, registrasi buka/tutup/kuota penuh, gratis/berbayar. Tidak ada status/data fiktif.
- [ ] Poin set berjalan berbeda dari skor set. Rincian set sesuai format aktual; uji minimal format yang sudah didukung. Tidak ada aksi ubah skor dari publik. Realtime dan reconnect/update tidak rusak.
- [ ] Bagan mengikuti format nyata; jalur dan pemenang benar; pilih pertandingan/zoom/reset/geser jika diimplementasikan; fitur bracket existing tidak hilang.
- [ ] QR turnamen dan bagan terdecode dan menuju URL aktual dengan konteks yang benar; unduh/salin bekerja atau fallback jelas. Tidak ada example.org, QR statis demo, token privat, atau alamat localhost pada deploy publik. Quiet zone memadai.
- [ ] Form pendaftaran, validasi, instruksi dan konfirmasi Phase 03 tetap bekerja; status pembayaran dari data. Data pribadi tidak bocor di daftar publik.
- [ ] Keyboard, fokus, Esc dialog, label, semantik tab, kontras, target sentuh, reduced motion; tidak ada informasi yang disampaikan hanya lewat warna.
- [ ] Animasi tidak mengganggu navigasi, load awal, scroll, update realtime atau form; tidak ada hydration/browser error. Hero teroptimasi dan tidak diganti dengan gambar berukuran besar tak perlu.
- [ ] Homepage dan layout admin tidak mengalami regresi styling. Lint/type check/test/build existing dilaporkan dengan command dan hasil aktual.
- [ ] Screenshot desktop/mobile aktual dan checkpoint `documents/phase-04-tournament-detail.md` tersedia. Tidak ada commit/push/deploy/schema change di luar scope.
