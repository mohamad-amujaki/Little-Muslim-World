# QA report — Prototype V0.9 Bun Edition
Date: 28 December 2026. V0.8 archive untouched. **Implemented prototype, NOT a beta-ready/release-certified product.**
## Executed checks (final source)
| Check | Result |
|---|---|
| Bun 1.5.0, Node v24.24.0 | Version verified |
| bun install --frozen-lockfile | PASS; 77 packages; no new dependencies |
| bun run build | PASS; strict TypeScript + Vite + generated PWA |
| bun run test | PASS; 7 files, 141/141 (132 retained + 9 new worker tests) |
| bun run assets:verify | PASS; 6 rigged character GLBs, CPU validation |
| bun run world:verify | PASS; 2 environment GLBs, collision/LOD/CPU checks |
| bun run pwa:verify | PASS; manifest sizes, revision/integrity/all 23 shell files, 9,199,758 bytes (~8.77 MiB), b3cb384d22f5d75da683 |
| bun run preview:html | PASS; standalone 11,742,680 bytes; embedded assets |
| Local production HTTP server | PASS on pre-final UI revision: HTTP bytes match 23 shell files and sw.js; SW no-cache, webmanifest MIME, CSP, HEAD, POST 405 |
| Unit test PWA scenarios | PASS: successful precache mock; rejected incomplete cache; own old-cache deletion; root and assets; ignore foreign/unknown/non-GET; status and repair; fallback integrity; repair failure and version changes |
## Actual browser smoke
Cloud Chrome desktop 1363 px viewport, illustrated fallback (no actual mobile GPU). Pre-final build (same gameplay/accessibility; final edits improve install failure handling and storage warning).
- Existing V0.8 test fixture displayed 39 stars, Maryam, 5/28 letters, 1/7 story, activities 4/4. No data changed: game rewards not claimed. Hub no horizontal overflow at measured desktop width.
- Settings dialog opened with background inert, dialog focus, Escape closed and restored focus to Pengaturan. 
- ID relaxed Dash default selected; lane text clue and Catch Lantern. Round stayed at 1/12 while waiting; chose all twelve matching lanes; 12/12, result +17 stars. Returned to hub without claiming to preserve old fixture, 39 stars still displayed. 
- Adult dashboard opened → Instal & offline → Siapkan file offline. Status progressed to Menyiapkan file game, then Persiapan belum selesai after timeout. Ready status was NOT achieved; offline reload and native install NOT verified. No cause isolated from cloud browser. VM unit and HTTP checks don't establish real-world offline success. Final changes detect redundant install and wait for actual controlling worker; not re-tested in actual browser.
- Local headless Chromium unavailable (installed wrapper has no binary). No simulated mobile viewport or file:// browser test claimed this turn. Standalone built and validated statically.
## Open release blockers
1. **P0:** PWA real end-to-end install, interruption/retry, offline reload, update, repair and actual home-screen install on Android/iOS/iPad/laptop; if not robust, keep online-only beta with offline disabled until fixed.
2. Actual phone/tablet/laptop devices including portrait/landscape, touch, keyboard, AT, 3D/WebGL GPU and performance, all flows. Vite Three.js chunk warning 749.83 kB minified /194.70 kB gzipped persists; no FPS benchmark.
3. Human qualified Arabic/Islamic educational review, bilingual translations, child safety/privacy review and guardian-supervised private pilot. No claim of legal compliance or consent verification. Private beta plan is preparation only.
4. Postcard file handling and standalone file:// behavior vary by device (prior V0.8 desktop smoke documented, not revalidated in V0.9).
No additional mini-games, accounts, PII, tracking, advertisements, payment, public deployment, recruitment or sharing integration. All V0.8 original assets and dependencies retained.
