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

# Unified Development Kit validation — V0.9 Bun Edition
- One root Little-Muslim-World: source, single Bun lockfile, founder documentation, AGENTS.md/CLAUDE.md, original GLBs/editable Blender assets, production dist, standalone HTML. Version 0.9.0 and bun@1.5.0; no additional dependency.
- 141 tests passed, TypeScript/Vite/PWA build, both GLB validators, PWA manifest/integrity and standalone generation passed. QA_REPORT.md distinguishes actual browser smoke from pending release testing. 
- Save key/version stable (lmw-save-v1), no new persisted data fields. Storage availability warning is runtime only. Four activities, 7 stories, 28 letters, 11 badges, 28 rewards retained. Dash relaxed optional time-free play default, timed remains.
- PWA installation explicitly adult-initiated; production localhost/HTTPS only, dedicated root origin. Cache holds public versioned game assets, not player data. Cloud browser readiness attempt failed; **offline end-to-end and physical devices remain unverified**. Do not publicly deploy.
- Private beta preparation: DEVICE_PLAYTEST_V09.md, PRIVATE_BETA_RAMADAN_2027.md, PWA_OFFLINE_V09.md; P23 gate and prior educator/privacy review remain. No recruitment, consent claim or launch.
- ZIP root, CRC, embedded-vs-separate preview equality, source archive identity/lock, no node_modules or extra lockfile validated during packaging.
