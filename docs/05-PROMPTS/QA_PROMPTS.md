# Independent review prompt — Bun Edition v0.9.5

## Kamil and Maryam • v0.9.5

A02, A04, A05 and A06 are implemented in the prototype. Preserve all seven face morphs and the reduced motion setting. Review src/kamil-face.ts, src/kamil-motion.ts, src/lighting.ts, src/studio.tsx and art/kamil/index.html. Preserve studio lighting comparison, shortest-arc avatar turn and reduced motion. Start with `art/kamil/README.md` and `art/kamil/concept.png` from the root. Kamil and Maryam each use 37 joints, including two per digit, and seven facial morphs. Noor retains 2 joints. Maryam uses independent facial timing, a sculpted lavender hijab, peach dress and reduced motion compatibility. Retain the zayd ID, save compatibility and both GLB URLs. Use tools/kamil.py for Kamil and tools/maryam.py for Maryam. Read art/maryam/README.md, inspect art/maryam/index.html, and run bun run maryam:render or friends:render for asset review. Legacy tools/generate_assets.py only regenerates Noor. Run bun run assets:verify, bun run test, bun run build, bun run pwa:verify, bun run world:verify, bun run preview:html and bun run art:verify. P23 real-device validation remains open. Earlier instructions for A02 or the 17-joint Kamil rig are historical.

Use the canonical Bun lockfile. Never switch test runners; `bun run test` executes the project Vitest suite.
You are a reviewer who did not write the code. Inspect actual repository. Run bun run build and bun run test. Review security, save schema, runtime errors, accessibility, responsive layouts, child privacy, manipulative patterns, asset/dependency licensing, localization and 3D resource disposal. Classify P0 safety/security, P1 blocker, P2 improvement, P3 optional. Every finding needs evidence, file/line, reproduction, impact, smallest fix and verification. Separate verified defects from risks. Do not report unexecuted tests as passed.
# Browser QA
Test viewports 360x800, 390x844, 768x1024, 1366x768, 1920x1080 and actual iOS Safari, Android Chrome, desktop if available. Test opening hub, selecting scenes, keyboard and touch, age switch, en/id, pause/resume, hidden tab, result, spend/undo, reload, bad local data, WebGL unavailable, settings, parent area, no external requests, and reduced motion. Offline/PWA only when implemented. Record device, OS/browser, result and evidence. Release blocked until critical and major issues addressed. Never authorize public release automatically.

## V0.4 exploration QA
Run the DEVICE_PLAYTEST_V04.md checklist; test route accessibility to all landmarks, actual controls, collision, blocked input, NPC dialogue and back/finish position continuity. Record actual device coverage rather than generalizing CPU tests. Run bun run world:verify in addition to assets:verify, build and test.

## V0.5 quest QA
Use DEVICE_PLAYTEST_V05.md. Reproduce checkpoint reload and replay without duplicate reward; compare old v1 save values, hidden earned state, language switch, quest→NPC→story→return and 3D/2D decoration visibility. Run actual build/tests plus both GLB validators. Mark device and qualified-review gaps.

## V0.6 QA
Follow DEVICE_PLAYTEST_V06.md. Validate upgrade, distinct discovery count, collection unlocks, placement ownership, removing/replacing, locked items, sticky badges, independent style, filter counts, map consistency, real GPU attachment and context-loss fallback. Report exact device/viewport and results; no implied physical testing.

## V0.7 QA
Follow DEVICE_PLAYTEST_V07.md. Cover all 28 IDs, two/four options and hint, wrong retry, reload mid-lesson, replay, 7 packs, first discovery, 3 learning badges, books decor ownership, old save and local font/offline standalone. Record qualified content and physical-device gaps. Test actual mobile portrait and landscape before release.

## V0.8 QA
Follow DEVICE_PLAYTEST_V08.md. Check adult prompt from settings/footer, no direct child route to export, EN/ID report for empty and migrated V0.7 saves, family mark/undo/reload/reset and zero effects on game rewards. Generate all frames/greetings; verify preview dimensions and image content, disabled download before review, reset on options change/exit, local-only anchor and Blob disposal, actual Android/iOS/iPad/laptop save behavior. Record failures/untested cases and educator/privacy review.

## Next: P23 actual-device and supervised beta readiness
Read PWA_OFFLINE_V09.md, DEVICE_PLAYTEST_V09.md, PRIVATE_BETA_RAMADAN_2027.md, QA_REPORT.md. Inspect offline.tsx, games.tsx, main.tsx, styles.css, state.ts, scripts/build-pwa.mjs and pwa-worker.mjs. Verify cold start online, parent-triggered cache, offline reload and four activities on actual iPhone/Android/iPad/laptop, interrupted install, update without mixed builds, blocked storage, standalone, relaxed/timed Dash, keyboard/focus, reduced motion, bilingual UI, qualified educational and safety/privacy review. Run bun install --frozen-lockfile, bun run build, bun run test, bun run assets:verify, bun run world:verify, bun run pwa:verify, bun run preview:html. Use real measurements, distinguish simulated and physical devices. Fix one approved blocker; no child data, accounts, tracking, new game, payments, recruitment or public deployment.
