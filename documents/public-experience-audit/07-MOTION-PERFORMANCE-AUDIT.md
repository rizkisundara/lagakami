# Audit motion dan performa

Hero Beranda dan detail memakai reveal CSS, opacity/transform, serta fallback langsung bila preferensi reduced berlaku. Reveal teks auth tetap aktif pada preferensi reduce karena specificity (MOT-01). Kontrol bagan dan outline membedakan pertandingan terpilih. Perubahan skor dengan data aktif berbeda waktu, beban GPU, kedipan jangka panjang, dan reset scroll saat refresh belum direkam. Pointer parallax acuan bukan prasyarat akses dan belum dibuktikan pada seluruh desktop. Trace frame, memory, dan animasi offline belum dilakukan.

| Sampel browser | LCP ms | TTFB ms | JS tertransfer byte |
| --- | ---: | ---: | ---: |
| Dev 1440 · Beranda | 336 | 103 | 817286 |
| Dev 1440 · Direktori | 340 | 214 | 816052 |
| Dev 1440 · Detail aktual | 2600 | 342 | 895389 |
| Dev 1440 · Login | 376 | 181 | 1230019 |
| Release fixture 390 · Beranda | 724 | 450 | 330038 |
| Release fixture 390 · Direktori | 200 | 86 | 146478 |
| Release fixture 390 · Detail BO5 | 408 | 126 | 181949 |
| Release fixture 390 · Form daftar gratis | 352 | 192 | 261913 |
| Release fixture 390 · Login | 160 | 17 | 328354 |
| Release fixture 390 · Register | 148 | 29 | 328354 |

Chromium lokal satu sampel per route, tanpa throttling, context browser yang dipakai lintas halaman. Navigasi diikuti observasi LCP, resource transfer dan akumulasi pergeseran tanpa input baru pada dev (detail sekitar 0,056). Angka cache/transfer terpengaruh urutan navigasi. Build release Next.js dijalankan dengan Prisma tiruan, hasil tidak sebanding langsung dengan dev yang mengakses backend konfigurasi aplikasi. Tidak ada Lighthouse/CrUX, INP representatif, pengujian lapangan, atau profile memori. Hero memanfaatkan WebP dan preload yang diperiksa dari source, gambar daftar memakai lazy loading pada jalur yang mendukung. Sora tidak termuat pada cold home/direktori.

Kandidat biaya dengan bukti source meliputi filter seluruh katalog di memori (DISC-01), query relasi bagan/detail, pengiriman library QR di jalur tab dan refresh RSC 30 detik (LIVE-01). PDF sudah memakai import dinamis saat tindakan. Prioritaskan ukur payload RSC, cache, dan latency backend staging sebelum optimasi. [Bukti dev](browser-evidence.json) · [Bukti release](production-fixture-evidence.json)

