# Audit responsive dan aksesibilitas

| Pemeriksaan | Hasil |
| --- | --- |
| 390, 1440 px | Beranda, direktori, detail, daftar, login/register dan state Not Found. Empat hash detail dibuka di kedua viewport. |
| 320, 360, 430, 768, 1024, 1920 px | Enam route dasar dan bagan. Lebar document sama dengan viewport pada kasus terukur. |
| 844 × 390 px | Landscape bagan lulus document width. |
| Nama tim panjang dan skor 5 set | Fixture sintetis 390 px menjaga document width. Nama tanpa spasi membuat kartu dan tabel sangat tinggi, A11Y-03. Tabel skor memiliki region tersendiri. |
| Navbar mobile | Enter membuka summary. Link tersedia. Fokus skip-navigation belum diberi shortcut, A11Y-02. |
| Detail dan QR | Modal dapat ditutup dengan Esc. Fokus pemicu pulih pada detail; native wrap melewati browser chrome, A11Y-01. |
| Form auth | Label, tombol visibility berlabel, invalid dan fokus diuji. Risiko sebelum hidrasi dan reduced motion dicatat AUTH-01/MOT-01. |
| Bagan mobile | Scroll internal, zoom, reset dan fit bekerja. Fit hanya 28%, BR-02. |
| Semantik | Satu main terlihat di sampel targeted. Heading utama ada. Tabel Set dan status tekstual membantu. |
| WCAG 2.2 AA | Pemeriksaan manual terbatas pada perilaku dan source. Belum ada axe, screen reader, zoom browser 200%/400% atau audit setiap pasangan kontras/touch. |

Tindak lanjut WCAG mencakup 1.4.3/1.4.11 untuk warna dan indikator, 1.4.10 untuk reflow, 2.1.1/2.4.3 untuk keyboard dan fokus, 2.4.7/2.4.11 untuk visibility dan obstruction, 2.5.8 target minimum, serta 3.3.1 dan 4.1.3 untuk error dan status. Reduced motion dinilai sebagai kebutuhan desain. Pemeriksaan native modal berhasil mencegah fokus pindah ke kontrol di belakangnya.

Pemeriksaan DOM otomatis di 390 px menemukan satu landmark main per route dan label untuk input/select yang hadir pada route default. Tidak ada button atau summary yang terukur di bawah 24 px pada sampel itu. Dialog, tautan dan exception target spacing memerlukan pemeriksaan terpisah. Perhitungan warna statis menghasilkan 15,49:1 untuk Lime Sport pada Arena Black, 5,60:1 untuk muted auth pada Ivory, dan sekitar 1,43:1 antara border input auth dan isi field. Batas field perlu diperiksa sebagai indikator non-teks dalam konteks render. Teks di atas foto belum dihitung karena tiap area memiliki gradien dan gambar berbeda.

[Bukti breakpoint](browser-evidence.json) · [Pemeriksaan DOM](browser-navigation-evidence.json) · [Fokus/motion](browser-targeted-evidence.json) · [WCAG 2.2 W3C](https://www.w3.org/TR/WCAG22/)

