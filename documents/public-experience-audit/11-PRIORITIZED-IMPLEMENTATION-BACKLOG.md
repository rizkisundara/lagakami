# Backlog implementasi Phase A–G

Pembaruan 28 November 2026: AUTH-01 dan REG-01 telah ditangani untuk kode dan fixture lokal pada [Phase 01](13-PHASE-01-REMEDIATION.md). Gerbang Phase A berikutnya mencakup REG-02, UP-01, BR-01, dan SEC-01. Verifikasi staging/produksi untuk dua P0 tetap belum dilakukan.

| Fase | Finding ID / prioritas | Dependency | Acceptance criteria fase |
| --- | --- | --- | --- |
| A — Critical Functional and Security Fixes | P0 AUTH-01, REG-01. P1 REG-02, UP-01, BR-01, SEC-01. | Backend staging, akun berperan, kebijakan publikasi bagan, registry, pemilik storage. | Submit pre-hydration tidak mengirim kredensial lewat URL. Gagal/duplikat tidak mengubah profil. Handler aset memeriksa izin dan RLS. Status draft dicegah sesuai aturan. Patch atau mitigasi advisori kritis yang relevan teruji. |
| B — Visual and UX Consistency | P2 VIS-01, ERR-01, DISC-01, UX-01, PRIV-01, SEO-01. P3 COPY-01. | Master terkunci, aturan biaya/privasi, domain canonical, data event. | Sora termuat lintas route, status/CTA konsisten, error lokal dapat dipulihkan, metadata sesuai tujuan. Pendaftar mengerti tindakan selanjutnya. Query katalog dibatasi. |
| C — Bracket and Export Refinement | P2 BR-02, EXP-01. P3 EXP-02. | A menyelesaikan BR-01. Model render bersama. Perangkat uji dan printer. | Ikhtisar ponsel jelas dan mudah dibesarkan, semua laga diekspor terlepas dari pool, QR A4 satu poster dan bisa didekode, logo/rasio benar. |
| D — Motion and Performance | P2 MOT-01, PERF-01, LIVE-01. | Build release, baseline staging, jadwal dan data uji refresh. | Reduced motion mematikan animasi non-esensial. Pembaruan skor stabil pada offline/reconnect. Budget p75 dan latency terukur pada jaringan venue. |
| E — Accessibility and Responsive | P2 A11Y-01, A11Y-02, A11Y-03, BR-02, MOT-01. | WCAG 2.2, NVDA/VoiceOver, perangkat mobile, data nama panjang. | Fokus/keyboard/zoom/target dan kontras diuji manual. Nama panjang tidak mendominasi scoreboard. Layar kecil dan landscape tetap bisa menyelesaikan tugas. |
| F — Product Feature Enhancement | P4 FEAT-01–08. | A–E stabil, riset pengguna, kebijakan data dan prioritas panitia. | Lakukan pilot satu fitur per kebutuhan tervalidasi. Ukur indikator per fitur dengan data minimum. |
| G — Production Readiness | AUTH-01, REG-01, UP-01, BR-01, SEC-01, SEC-02, PRIV-01, SEO-01, LIVE-01. | Hosting HTTPS, DNS, staging realistis, backup/monitoring, izin artwork dan PIC operasional. | Seluruh P0 dan P1 relevan selesai. Header, RLS, email, pembayaran, QR domain publik dan rollback diuji. Operator punya runbook. Izin logo pihak ketiga dan pengelolaan data dikonfirmasi. |

Urutan pengerjaan dimulai dari AUTH-01 dan REG-01 secara independen. Lanjutkan validasi REG-02, kebijakan BR-01, dan triase SEC-01 serta UP-01 sebelum publik mengandalkan sistem. P2 dapat dikerjakan paralel setelah acceptance criteria P0 disepakati. Tidak ada perbaikan yang diterapkan dalam audit ini.

