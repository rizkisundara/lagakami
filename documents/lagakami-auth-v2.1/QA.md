# QA — Prototype V2.1

Chromium headless; HTML dimuat langsung, seluruh aset tertanam.

- login 1440px: no horizontal overflow; form and embedded image visible
- register 1440px: no horizontal overflow; form and embedded image visible
- login 1024px: no horizontal overflow; form and embedded image visible
- register 1024px: no horizontal overflow; form and embedded image visible
- login 768px: no horizontal overflow; form and embedded image visible
- register 768px: no horizontal overflow; form and embedded image visible
- login 430px: no horizontal overflow; form and embedded image visible
- register 430px: no horizontal overflow; form and embedded image visible
- login 390px: no horizontal overflow; form and embedded image visible
- register 390px: no horizontal overflow; form and embedded image visible
- login 360px: no horizontal overflow; form and embedded image visible
- register 360px: no horizontal overflow; form and embedded image visible
- login 320px: no horizontal overflow; form and embedded image visible
- register 320px: no horizontal overflow; form and embedded image visible
- Login: empty/invalid email, visibility toggle, disabled submit/loading, simulated success and password clearing PASS
- Register: short password, mismatch, correction, simulated success PASS
- prefers-reduced-motion: animation disabled PASS
- Normal motion: camera animation present PASS
- JavaScript page errors: 0 selama pengujian.

Screenshot menggunakan reduced motion. Pengujian hanya prototype, bukan backend, browser fisik, screen reader atau autentikasi aktual.

## Asset verification
- Embedded desktop/mobile WebP match packaged files byte for byte.
- All five SVG files match original Brand Kit V2 byte for byte.
- Four actual browser screenshots visually reviewed: jersey front, chest logo, tagline, no jersey number.
- Concept-only PNG files are not screenshots of the running prototype.
- Font uses fallback when Sora is unavailable.
