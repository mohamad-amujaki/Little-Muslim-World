# QA report — Prototype v0.2 Bun Edition
Date: 27 Dec 2026. The app is now v0.2.0; this is an incremental development prototype, not a public release.
## Executed checks
- Bun 1.5.0 / Node 24.24.0. Clean frozen install: 77 applicable packages installed. Repeated frozen install after app version/script changes: no changes.
- bun.lock SHA-256 unchanged: 66f27b221b771fa75a201cd02366cafdeb5342d9f1d386014e65bbb57f1ffc28. No new dependencies.
- bun run test: PASS, Vitest 3.2.7, 13/13 tests. Coverage: invalid saves, clamping, deduplication, valid preferences, old save migration, profile presets, lane/swipe bounds, recipe sequencing, reward floor and garden atomic charge/refund/cap.
- bun run build: PASS, strict TypeScript + Vite 6.4.6, 55 modules. Chunk sizes: application 251.80 KB, R3F 191.06 KB, Three.js 704.93 KB, CSS 22.47 KB (~328 KB combined gzip excluding HTML and 316.6 KB fallback illustration). Vite warning for Three.js chunk >500 KB is non-blocking; lazy-loading and profiling are follow-up tasks.
- Final production local HTTP smoke: index, four bundled assets, WebP all HTTP 200. Server stopped after smoke.
- bun run preview:html: PASS; independent 1.6 MB standalone review HTML produced from source. Inline CSS/JS, embedded WebP, no separate asset URLs; extracted JS passed node --check. File:// browser execution not verified.
## Browser smoke — desktop cloud Chrome (1363x936 CSS px)
Environment did not initialize WebGL2; displayed illustrated mode. Tested an intermediate v0.2 build with all core user-facing changes, before final offscreen-render and swipe-click refinements; final refinements rebuilt and unit tested.
- Hub: no horizontal overflow; original generated village illustration visibly displayed. Prior v1 guest save loaded (24 stars and three completed activities).
- Selected Maryam; opened settings and selected Eco/5–7. Settings displayed all four quality choices. Illustration fallback remained active.
- Chef: incorrect banana at first step left 0/4 and showed gentle feedback. Correct dates, dates, apple, banana completed 4/4. Reward added 15 stars exactly once (24→39). Visual fallback plate inspected.
- Garden: add 1 lantern charged 5 stars (39→34); undo refunded 5 (34→39, 0 lanterns).
- Dash: start, direct Right control selected right lane; settings opened and closed, game paused; resume, keyboard 1 selected left, manual pause worked. Full 12-round finish was not exercised in this run (reward formula unit tested).
- Reload: Maryam selection, Indonesian language, previous completion state and 39 stars retained. Browser logs included cloud browser extension metadata errors, not an observed app exception.
## Important limitations
No WebGL2 scene rendering or actual iPhone, iPad, Android or laptop hardware FPS verified in this environment. New 3D art is procedural geometry, not rigged GLB; the generated illustration is not a WebGL screenshot. CSS media queries and render profiles implement responsive design, but mobile viewport and real-device visual QA are pending. No full accessibility/religious/education/legal review, music, PWA, monetization or public deployment. See 06-OPERATIONS/DEVICE_PLAYTEST_V02.md for next checks. Do not expose this prototype publicly before appropriate review.
