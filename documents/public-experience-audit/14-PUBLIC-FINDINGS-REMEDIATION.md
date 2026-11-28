# Public findings remediation

## Scope and status

Implemented code-level fixes for findings UP-01, BR-01, REG-02, ERR-01, EXP-01, EXP-02, BR-02, VIS-01, MOT-01, LIVE-01, DISC-01, COPY-01, SEO-01, SEC-01, SEC-02, PRIV-01, UX-01, PERF-01, A11Y-01, A11Y-02, and A11Y-03. AUTH-01 and REG-01 remain covered by [Phase 01](13-PHASE-01-REMEDIATION.md).

This is not a blanket closure. Browser and deployment evidence has not been repeated for every finding. The coverage matrix preserves its original baseline rows; follow-up rows below record the current implementation and verification level.

## Changes made

| Finding | Remediation |
|---|---|
| UP-01 | Upload API requires same-origin, authenticated active user, approved storage folders, bounded request size, raster signature checks and ownership-aware delete. SVG uploads are rejected. |
| BR-01 | Public bracket query is filtered to `PUBLISHED` in the database and returns a limited public projection. |
| REG-02 | Registration fields are trimmed; WhatsApp numbers are normalized and checked for valid digits. |
| ERR-01 | Detail and registration metadata call `notFound()` for unpublished/missing slugs and render local Indonesian not-found UI. HTTP status under streaming still needs runtime verification. |
| EXP-01/02 | QR poster carries the Liga Module SVG and tagline. Print CSS isolates the poster and hides dialog controls. New PDF/print output has not been opened in this pass. |
| BR-02 | Fit-to-screen has a higher readable minimum and explicitly offers an overview mode; users can select a match for detail. |
| VIS-01 | Existing local Sora assets are loaded on public routes; static font weights now match provided files; footer inherits Sora. |
| MOT-01 | Authentication motion and transitions are disabled under `prefers-reduced-motion`. Runtime preference switching still needs browser verification. |
| LIVE-01 | Public pages display connection, stale/error state, last update and manual refresh; refresh is periodic only while visible/online. |
| DISC-01 | Directory search/filter/sort/count and 12-row pagination run in Prisma; URL retains current filter state. Deadline/quota fields were not invented. |
| COPY-01 | Public labels map categories and formats to natural Indonesian; home shortcuts describe their actual destinations. |
| SEO-01 | Added conditional canonical/social metadata, published event JSON-LD, auth noindex, robots and dynamically rendered published-only sitemap. Real HTTPS base URL remains an environment setting. |
| SEC-01 | Current `npm audit --omit=dev --audit-level=low` returned zero production dependency vulnerabilities. No package update was needed. |
| SEC-02 | Added nosniff, frame denial, strict-origin referrer and restrictive permissions headers in Next config. CSP and HSTS at the HTTPS edge remain unverified. |
| PRIV-01 | Added a registration-adjacent privacy notice and public `/privasi` page; it explicitly avoids claiming an approved retention period or rights-request channel that does not exist yet. Prisma query logging of bound values is disabled. |
| UX-01 | Paid confirmation clearly says payment is pending/unpaid and provides an available organizer contact or tournament-information fallback. No payment gateway or invented bank details were added. |
| PERF-01 | Directory fetches are capped and filtered in the database; QR and poster libraries load on demand. Field performance still requires production-like throttled measurement. |
| A11Y-01/02/03 | Match dialog traps Tab focus; public layout has a keyboard skip link; long scoreboard names are clamped with a way to reveal the full name. |

## Validation performed

- `npx tsc --noEmit --incremental false`: passed.
- Targeted ESLint across public pages, tournament/bracket components, registration validation, upload API and SEO routes: passed with warnings only in legacy image preview and existing React Hook Form usage; no errors.
- Node regression tests: 10 passed (registration validation, live-score model, calendar dates, and bracket model).
- `npm audit --omit=dev --audit-level=low`: 0 vulnerabilities.
- `npx next build`: passed, including optimized compile, TypeScript, static generation and route manifest. `/sitemap.xml` remains dynamic to avoid a build-time database query.
- An earlier sandboxed test attempt failed with `spawn EPERM`; the same tests passed when rerun with the approved local process permission.

No browser/server smoke test was run against the configured `.env`, because it points to an external Supabase/Postgres project and the audit constraint forbids using production data for testing. No production database was intentionally queried or modified by these remediation checks. Do not infer current browser behavior from source-only checks.

## Follow-up coverage

| Finding / coverage | Current status | Evidence |
|---|---|---|
| B-07 / BR-01 | PARTIAL | Published-only query and limited projection reviewed; no fixture HTTP replay this pass. |
| R-04 / REG-02 | PASS | Three Node regression tests cover trim, valid local/international numbers and invalid digits. |
| X-06 / EXP-01 | PARTIAL | Print isolation CSS reviewed; actual new print PDF and QR decode not repeated. |
| X-07 / EXP-02 | PARTIAL | Official SVG/tagline in poster source; newly generated PNG not reopened. |
| D-04 / DISC-01 | PARTIAL | Prisma query pagination/filter/sort implementation reviewed; browser URL persistence not replayed. |
| S-01/S-02 / SEO-01 | PARTIAL | Source, typecheck and route manifest; production host and crawler fetch not verified. |
| S-04 / SEC-02 | PARTIAL | Header configuration reviewed; runtime HTTPS/edge response not verified. |
| S-05 / SEC-01 | PASS | Current npm registry audit returned zero production dependency findings. |
| S-06 / UP-01 | PARTIAL | Handler implementation, lint and typecheck; storage write/delete/RLS not tested against isolated Supabase. |
| Q-05 / MOT-01 | PARTIAL | Reduced-motion rule reviewed; browser preference switch not replayed. |
| Q-08 / A11Y-03 | PARTIAL | Clamp/disclosure source reviewed; long-name fixture not replayed. |

## Still requires decisions or isolated environments

- Verify Supabase Storage bucket policies/RLS and upload/delete using a dedicated nonproduction project.
- Configure the approved public HTTPS domain; fetch robots, sitemap, canonical and Open Graph using that host.
- Verify true 404 response behavior for missing slugs with the production server/streaming configuration.
- Print and open new QR poster outputs, confirm one-page A4/Letter and decode all target QR codes.
- Run visual browser matrix and keyboard/reduced-motion checks on 320–1920 px with synthetic tournament fixtures.
- Approve a retention period, data correction/deletion channel and responsible privacy contact before claiming complete privacy readiness.
- Provide payment instructions/SLA or approve an online payment workflow; no payment terms were fabricated.
- Add capacity/deadline schema only after product rules are defined.
- Verify CSP/HSTS and rate limits at the deployment edge; measure LCP/INP/CLS on a production-like throttled setup.
- Review trademark/artwork permissions before go-live.

## Remaining status

Source-level remediation is complete for listed code-addressable findings. Several findings remain **PARTIAL** because external configuration, approved policy, or browser/fixture evidence is required. None of those are marked CLOSED by this report.
