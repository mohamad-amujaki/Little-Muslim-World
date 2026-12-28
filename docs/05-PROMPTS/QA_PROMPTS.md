# Independent review prompt — Bun Edition v0.9.7

## Current environment contract — v0.9.7

Use the shared new village GLBs for hub and exploration. Preserve collision/navigation coordinates in `src/village-layout.json`, the inherited v1 save, EN/ID localization, child-safe curated learning, 2D fallback and reduced-motion mode. Environment controls remain optional/session-local; no reward farming, nagging, tracking, network AI, voice recording, ads or public deployment. Keep Detail under 70k triangles and Eco under 25k; verify compact byte vertex colors, collision footprint, raycast ground coverage and both LODs. Only one realtime shadow light, instanced fountain effects, no paid assets or remote dependencies. Audio starts only on deliberate click and pauses on hidden/dialog. Run `bun run world:verify`, `bun run assets:verify`, `bun run test`, `bun run build`, `bun run pwa:verify`, `bun run preview:html` and `bun run art:verify`. Actual mobile/iPad/laptop FPS, WebGL, sound and offline launch remain P0 manual checks; never claim measured FPS from triangle counts.


## Kamil and Maryam • v0.9.7

A07 is implemented in the prototype. Preserve stable zayd/maryam/noor asset URLs, the guest v1 save schema, both locales and illustrated fallback. Kamil and Maryam each retain 37 joints, 10 fingers and 7 facial morphs; both have eight authored rig clips (Idle, Walk, Wave, Run, Hop, Cheer, Share, Read). Noor uses seven joints (Root, Star, five weighted tips), seven facial morphs and five clips (Idle, Walk, Wave, Hop, Cheer). Review src/companion.ts, src/character-animation.ts, src/premium.tsx, src/explore.tsx, src/studio.tsx and src/story.tsx; the same deterministic, optional companion state runs in 3D and 2D, uses existing walkable/findRoute/follow and never changes saved rewards. No accounts, network AI, voice synthesis or personal data. Guide hints use curated stories and Arabic Adventure. Authored gestures and lightweight props are examples, not contact IK or full cloth simulation. Preserve all old game flows and reduced-motion/visibility pause. Use tools/kamil.py, tools/maryam.py and tools/noor.py for Blender exports; legacy generate_assets.py cannot overwrite them. See art/ecosystem/README.md, art/ecosystem/index.html and docs/06-OPERATIONS/COMPANION_PLAYTEST_V096.md. Run bun run assets:verify, bun run test, bun run build, bun run pwa:verify, bun run world:verify, bun run preview:html and bun run art:verify. P23 stays open for hardware, offline and qualified review.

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
