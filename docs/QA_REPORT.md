# Hosting Cloudflare • 28 December 2026

Bun 1.5.0 frozen install; 241/241 Vitest tests, build, assets, world, pwa, art and creator verifiers passed. Offline shell revision unchanged (f0ac78de3c879fe21a7a, 25 files). Served through local `wrangler dev` 4.177.0 with the committed configuration: `/` and `/index.html` 200 without redirect, security headers present, `/_headers` 404. Headless Chromium with software WebGL: village canvas mounted at 1280x800 and with iPhone 13 emulation, no console errors, no external requests; service worker cached 25 files and the page reloaded offline. Emulation is not a physical-device test. P23 and P24 remain open.

Live at https://game-edukatif-anak.my.id since 28 December 2026 (static-assets Worker `little-muslim-world`, uploaded through the Cloudflare API from this build). All 27 files returned 200 with bytes identical to `dist/`; security headers present. Headless Chromium on the live site: onboarding, 3D village, 25-file service worker cache and offline reload worked with no console errors or external requests. Two early connection failures occurred in the first minutes after the DNS record was created; 12 of 12 later requests succeeded. Observations: the village is briefly empty while Auto switches from Detail to Eco and loads the second model set (seen with software rendering); `Always Use HTTPS` was off at launch and was turned on the same day (setting confirmed by the API; the redirect itself could not be requested from the test container); Cloudflare adds its default `NEL` response header, which lets browsers report connection failures to Cloudflare.

# v0.9.8 • 28 December 2026

Bun 1.5.0 frozen dependency install passed; bun.lock unchanged. Vitest: **241/241 tests passed across 18 files** (+38). TypeScript and Vite production build passed with the existing Three.js chunk advisory (749.84 kB minified). PWA integrity passed: 25 files, 10,265,095 bytes, revision f0ac78de3c879fe21a7a. Local production HTTP smoke verified all 26 files including sw.js, exact bytes and GLB/WebP MIME. Standalone playable and separate fictional Creator Studio preview regenerated; embedded resources and inline JavaScript checked, creator and art verifiers passed. All six actor and two village GLBs passed CPU asset checks; original assets, canonical layout, progress/economy/save implementation and dependency lock retained byte-for-byte.

New UX: three skippable/replayable bilingual onboarding steps with Noor, Kamil/Maryam selection, and exploration guidance; existing saves bypass first-run onboarding; responsive toolbar order and camera damping. Auto selects Eco on narrow/coarse small screens, and Detail can downshift after repeated slow frames; never automatically upshifts mid-scene or overrides manual modes. No new model or animation assets.

Creator analytics: 42 fixed aggregate counters, off by default. Explicit supervised local playtest only, aggregate memory or adult-reviewed IndexedDB snapshot/JSON/CSV, strict import and manual merge with duplicate warning, delete/reset. No personal identifiers, raw event histories, timestamps, third-party tracking, cloud transmission, real unique-user counts, revenue or cohort metrics. Sample data fictional and separate, cannot be exported. Adult gate is not authentication or legally verified parental consent. First-frame callback duration bins may include mount/visibility delays and are not full page load measurements. Kindness counts only in-game activities.

Local Chromium wrapper lacks its executable; no live browser/WebGL, physical-device FPS, touch/assistive technology, real IndexedDB persistence or PWA cold install/offline launch verified. SSR and pure logic tests do not substitute for real-device E2E. Founder supervised playtest and qualified Arabic/Islamic education and child-privacy review remain P0 before pilot/public release. See docs/06-OPERATIONS/PLAYTEST_V098.md and docs/04-ENGINEERING/CREATOR_ANALYTICS_V098.md. Historical validation follows.

# v0.9.7 • 28 December 2026

Bun 1.5.0 frozen install passed with the exact prior bun.lock. Vitest: **203/203 tests passed, 16 files** (+25). TypeScript and Vite production build passed; existing Three.js chunk warning 749.84 kB minified remains. PWA integrity passed for 25 files, 10,220,861 bytes, revision 917aa10b9abc906e84df. Local HTTP smoke passed 26 files (including sw.js), response bytes and GLB/WebP MIME. Standalone HTML regenerated. All six inherited character GLBs passed CPU asset checks and are byte-identical to v0.9.6; all three editable character masters and canonical layout are unchanged.

New environment GLB Detail: **67,336 triangles / 2,406,276 bytes**; Eco: **22,258 triangles / 695,832 bytes**; 10 mesh primitives each. Eco has 66.9% fewer triangles and 71.1% fewer bytes versus Detail. Compared to v0.9.6, Detail file decreased from 3,440,516 bytes (30.1%), Eco from 829,644 bytes (16.1%). Both models parsed successfully in Three GLTFLoader on CPU. Compact normalized byte colors, six collision obstacle footprints, 25 sample rays across playable ground per LOD (ground height within 0–.060), named emissive glazing and canopy mesh verified. Editable Blender master opened in Blender 4.3.2 and validated ten mesh objects. Separate still renders are from the actual imported GLBs; Blender area/point lights differ from game light rig. Some render grain remains because this Blender build has no OIDN support. Environment art is outside the web bundle.

New session-only features: atmosphere manual day/sunset/night or optional 180-second cycle, automatic emissive glazing or manual lantern override, fountain drops/ripples, flower watering, NPC patrol within collision-safe local route, Detail-only subtle tree sway and birds, opt-in synthesized wind/water/bird ambience. All controls localized EN/ID and available in illustrated mode; no new rewards, dependencies, accounts, save fields, microphone, data collection or network services. Reduced motion pauses auto cycle, patrol and procedural movement; modal or hidden document pauses clock and audio. No realtime weather, physics water/cloth, building interiors or per-lantern shadow-casting lights.

Local Chromium wrapper exists but its executable is missing. No live browser GPU/visual E2E, actual WebAudio playback, device touch/layout/AT, measured FPS, install, offline cold launch or asset overlap guarantee claimed. Existing single shadow light and device quality presets remain; 30 FPS Eco is a target, not evidence. Founder actual-device test and qualified child-privacy/content review remain P0 before private pilot/public release. See docs/06-OPERATIONS/VILLAGE_PLAYTEST_V097.md. Historical reports follow.

# v0.9.6 • 28 December 2026

Bun 1.5.0 installed frozen dependencies, single unchanged bun.lock. 178 Vitest tests passed across 15 files, including deterministic guide following, pause/greeting, curated suggestions, gesture/gaze mapping and both localized illustrated UI/Studio checks. TypeScript and Vite production build passed; advisory persists for Three.js chunk (749.83 kB minified). PWA integrity passed for 25 files, 11,483,964 bytes, revision 4b5c0c3343c6ea774d68. Local production HTTP smoke: 26 files (including sw.js) served with exact bytes and model/image types; not a real browser test. Standalone HTML regenerated and art verification passed.

All six actor and two world GLBs passed CPU parse, skin/morph, independent-clone, LOD and budget checks. Both Kamil and Maryam retain exact previous vertex/index/color/joint/weight and morph arrays in both LODs. Additional clips are actual skeletal tracks; eight total per human. All new clips sampled 13 times per LOD; finite deformed vertices, positive motion, sampled ground envelope and height passed. Maryam rear-head coverage: 595 rays per LOD across 17 poses after recalculating current-pose bounds. Existing Walk 48-sample sole envelope unchanged. Noor Detail: 12,176 triangles, 504,296 bytes, 7 bones, 7 morphs, 2 primitives and 5 clips; Eco: 3,948 triangles, 232,780 bytes, same features (67.6% triangle reduction). Each tip has at least 686/194 weighted vertices for Detail/Eco. All three Blender editable masters re-opened successfully. Separate CPU preview video uses actual Eco skinned models, stills from imported Detail GLBs.

Companion follows shared collision-aware path, can rest, greet and suggest fixed stories or open Arabic learning. Unit test simulated all seven village destinations with walkable segment/arrival checks. No progress/economy/schema changes; companion is session-local and optional. World GLBs unchanged; no new dependencies, network AI, general chat, accounts, external services or public launch. New GLB byte budget 1.45 MB due authored tracks; triangle budgets retained.

Local Chromium launcher exists but executable /usr/lib/chromium/chromium is missing; live browser/WebGL, physical touch/AT/viewport, actual GPU FPS, asset overlap, install and offline cold launch are unverified. Run/Hop and gestures are available in Studio; exploration retains walking speed/collision. Gift/book positions are approximate wrist-midpoint preview props; no contact IK, full terrain IK, simulated cloth, seated/clapping poses, recorded speech or phoneme lip sync. Story dialogue has curated response and expression still only. Do not infer physical device FPS from model metrics. P23 and qualified Arabic/Islamic education/child privacy review stay open. See docs/06-OPERATIONS/COMPANION_PLAYTEST_V096.md. Historical reports follow.

# v0.9.5 • 28 December 2026

Bun 1.5.0, frozen dependencies. All 165 Vitest tests passed across 12 files. New checks cover human avatar parity, Maryam's motion/face controls and localized Studio selection (SSR/mocked canvas, not live browser). TypeScript and Vite production build passed with the existing Three.js chunk warning (749.83 kB minified). PWA integrity passed for 23 files, 10,073,308 bytes, revision 42abbc04861396f63626. Standalone HTML regenerated.

CPU checks passed for six character and two environment GLBs. Maryam Detail: 21,604 triangles, 945,568 bytes, 2 mesh primitives, 37 bones, 7 facial morphs, 10 digits and 3 body clips. Eco: 12,856 triangles (40.5% reduction), 640,892 bytes, same rig, morphs and clips. Shoulder continuity checked at 542/352 edges (Detail/Eco); each Walk sampled 48 times, ground envelope 0.00249–0.00386 scene units. 245 rear-head coverage rays per LOD, across seven sampled poses, passed; this is a selective check, not a guarantee against all clipping. Blender 4.3.2 reopened Maryam's editable source and validated skeleton, shapes and meshes. Kamil, Noor and village assets unchanged. Actual reimported GLBs were used for the paired stills and Three.js CPU-skinned mesh for silent motion video, with separate preview lighting. Cloth is sculpted and weighted, not dynamically simulated.

Local Chromium executable absent, cloud browser connection to development server refused. No live WebGL, physical-device touch/layout, accessory collision, GPU speed, installation or cold offline results claimed. P23 and human review stay open. No new dependency, save-schema change, network service or publication. See docs/06-OPERATIONS/MARYAM_PLAYTEST_V095.md for manual checks. Art and packaging integrity verified during final packaging. Older reports follow.

# v0.9.4 • 28 December 2026

Bun 1.5.0 installed frozen dependencies. 160 Vitest tests passed across 11 files, including short-arc heading, reduced-motion snap, lighting profile and localized controls (mocked canvas). TypeScript and Vite production build passed. Three.js remains above Vite's 500 kB chunk warning threshold. The offline shell integrity check passed for 23 files (9,753,752 bytes), revision 9d4ecee37e0016e3e31a. Standalone HTML was regenerated from source.

All six actor and two environment GLBs passed CPU checks. Both Kamil variants retain 37 bones, ten fingers, seven face morphs, two mesh primitives and three body clips. Neck joint span is 0.110 units; cyclic quaternion endpoints and adjacent keyframes passed continuity checks. Walk ground envelope 0.00222–0.00322 units, 48 samples each. Detail 27,218 triangles / 1,117,816 bytes, Eco 17,606 triangles / 785,660 bytes. See ASSET_METRICS_V03.json for results. Blender 4.3.2 reopened editable source. Still renders are from reimported GLBs and silent motion video uses Three.js skinned vertices with separate CPU lighting.

The local Playwright attempt could not launch Chromium because its executable was absent. Live WebGL appearance, mobile and tablet layout, GPU shadows, frame rates, accessory intersects, offline cold launch and human review remain unverified. Lighting presets share one shadow-casting light, Eco shadows stay off; no GPU performance claim. Walk is authored motion with sampled sole height, without terrain IK or stride-speed locking. No new dependency, save change, network service or publication. See docs/06-OPERATIONS/KAMIL_PLAYTEST_V094.md and A03/P23 for remaining release checks.

# v0.9.3 • 28 December 2026

Kamil has four new facial controls, a timed gaze and blink cycle, a close-up studio camera and a still smile with reduced motion. The GLBs use tinted skin, tapered curls, continuous shoulder geometry and sculpted tunic folds. The original zayd save ID, asset paths, 37 joints and three body clips remain. Open art/kamil/index.html after extraction for the comparison and video.

Bun 1.5.0 with frozen dependencies. Vitest passed 157 tests across 10 files including animation logic and bilingual Studio controls with a mocked 3D canvas. TypeScript and Vite built successfully. Three.js remains above Vite’s 500 kB chunk warning threshold. PWA shell integrity passed for 23 files (9,727,363 bytes), revision 19ccbdbc8a93b91048b5. Standalone HTML was rebuilt. Art references and gallery links passed validation.

CPU checks passed for six actor and two environment GLBs. Kamil Detail and Eco have seven facial morphs, ten digits and two primitives each. Shoulder checks covered 541 and 354 edges respectively. Both Walk clips were sampled 48 times. See docs/ASSET_METRICS_V03.json. Blender reopened the editable source. Still images use reimported models and the movie uses CPU rendering. Live WebGL, accessory clearance, physical hardware, offline cold launch and frame rates remain unverified.

# v0.9.2 • 28 December 2026

Bun 1.5.0 installed frozen dependencies. 150 Vitest tests passed across 9 files. TypeScript and Vite built the app. Vite still warns about the Three.js chunk over 500 kB. The offline shell passed integrity checks with 23 files and 9,783,429 bytes. Revision 233344ec9cf418a930c6. Standalone HTML rebuilt, JS syntax checked and embedded Kamil GLBs plus portrait compared to source. Art validation passed.

All six actor GLBs and both environment GLBs passed CPU checks. In Detail and Eco, each Kamil finger has weighted vertices on both joints. All five right fingers open in Wave. At 48 Walk sample points per LOD the lowest sole was 0.00222–0.00322 scene units above the origin. Blender 4.3.2 reopened the source, checked three animation tracks and morphs, and rendered reimported GLBs. Measurements in docs/ASSET_METRICS_V03.json.

Pending: live browser, WebGL lighting, accessory intersections, actual device speed, offline installation and human review. No 30/60 FPS claim. No publication. Earlier reports follow.

# v0.9.1 • 28 December 2026

Bun 1.5.0. Build completed with the existing Vite large chunk advisory. Vitest passed 146 tests, including five checks on names, portrait references, the two Studio languages, wardrobe, retained progress and the name-free postcard model. CPU checks passed for six character and two village GLBs. Production PWA verification passed for 23 files (9,199,709 bytes, revision 4ca5ab71f02bde0b94c6). Standalone preview rebuilt. The Blender 4.3.2 reference board loaded 10 images, 10 camera markers and 16 materials. Art verification passed.

This update changes displayed names and adds a separate visual production kit. In-game meshes are unchanged. GPU performance, physical devices, accessibility sessions, installation, cold offline launch, updates, privacy and educational review still require P23. Older reports follow.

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
