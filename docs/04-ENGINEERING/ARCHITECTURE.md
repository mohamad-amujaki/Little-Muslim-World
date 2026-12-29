# Technical architecture

V0.10.3 Cloud Edition: [private Worker/D1/Access runbook](CREATOR_STUDIO_CLOUD_V0103.md). Game hosting unchanged; run `bun run creator:cloud:verify` after build and keep remote resources protected.

V0.10.2: `visual.ts` calculates graphics tiers and capped canvas DPR; `scene.tsx` measures actual CSS area and downshifts from active samples. `dash-presentation.ts` is pure camera/animation policy; `dash-art.tsx` renders instanced original environment and one optional collectible GLB. Only the 3D module graph imports Three. Creator Studio Cloud is a non-deployed blueprint (separate Worker + D1 + Access).

V0.10.1: the static shell contains bilingual navigation, save, gameplay logic and illustrated views. `lazy-visual.tsx` isolates loading and failures; `world.tsx`, `game-scenes.tsx`, `explore-scene.tsx`, `studio-scene.tsx` and `wardrobe-scene.tsx` are optional dynamic modules. `game-rules.ts` is renderer-free. 3D wearables/decorations live in `personalization-3d.tsx`, separate from the 2D map. Vite splits Three core/renderer/add-ons and R3F. Graph and byte report lives in ignored `.performance-local/`, never dist. See [V0.10.1](CROSS_DEVICE_PERFORMANCE_V0101.md).

Local-first modular SPA. V0.1 implemented React 19, TypeScript strict, Vite, Three.js, React Three Fiber, Zustand, CSS, Vitest. No server, authentication, third-party analytics or payment. Static hosting. Use actual locked versions in `bun.lock`. Prototype v0.9 extends the prior Bun Edition without changing dependency ranges or lockfile. Node.js remains the runtime for Node-oriented tooling and the local demo server.
Current files:
- src/main.tsx: application shell, navigation, settings, parent information, garden
- src/world.tsx: shared rounded geometry/materials, diorama and procedural characters
- src/scene.tsx: isolated scene error/context-loss fallback, camera fit, DPR/shadow profile, inactive/hidden/offscreen demand rendering
- src/visual.ts: avatar/quality types and pure controls
- src/games.tsx: Dash and Chef, pure logic helpers
- src/state.ts: guest storage schema and validation, store and rewards
- src/styles.css: responsive styling, WebGL2 fallback
- src/logic.test.ts: deterministic logic tests
- package.json / bun.lock / tsconfig.json / vite.config.ts
Commands: bun install --frozen-lockfile; bun run dev; bun run build; bun run test. Use Bun 1.5.0 as validated in `package.json`, a compatible LTS Node (tested v24), the single Bun lockfile and source control. Run Vitest through `bun run test`, never the native Bun test runner.
Future modularization: lazy-load games, split modules by shared typed GameDefinition and GameResult; central locale catalogs and tests; IndexedDB migration for more complex saves; service worker with explicit offline tests; performance profiling. Avoid Phaser/Rapier/Drei until justified.
Storage: schema version 1, stars, completed games, decorations, language, age range, reduced motion, avatar and quality (legacy v1 saves get safe defaults). Save locally; invalid older or unknown versions reset safely. Cross-device sync is not implemented. Do not use local storage for sensitive data.
Performance targets (not measured real-device): under 3MB compressed initial download, 30 FPS on low-end supported devices, 60 FPS aspirational; adapt DPR, light and shadows, batch meshes, lazy loads, test actual devices. Three requires WebGL2; CSS and HTML fallback preserve game loop. Auto selects Eco below 820px viewport, Detail otherwise; Eco DPR cap 1 and shadows off; Detail cap 1.5 and shadows on; Illustrated bypasses WebGL. Frame refs drive animations; no benchmark claimed. 
## Deployment
Local-first preview via node serve.mjs or bun run dev. Earlier private Site registration did not complete deployment; see docs/QA_REPORT.md. For future external deployment build dist and host statically only after founder approval. Do not publish publicly or introduce paid services without founder approval. Never commit secrets.


## V0.3 render architecture
- src/rig.ts: asset URL/portrait manifest, animation state and pure facial/LOD/time functions.
- src/premium.tsx: GLTFLoader (cached lod-specific URLs), SkeletonUtils.clone, per-instance AnimationMixer + crossfade, facial morph update, Eco mixer throttling (~24 Hz), cleanup and per-actor Suspense/error fallback. Geometry/materials are shared immutable, animation state is independent.
- src/studio.tsx: actual close-up model, manual orbit angle, motion/expressions, static Blender render if WebGL2 unavailable or asset errors. No external network/telemetry.
- src/scene.tsx: render context passes profile & active state; demand rendering for hidden/offscreen/paused/reduced motion; optional local ?perf=1 HUD; Eco shadows and antialias disabled, fewer decorative flowers.
- public/models has six self-contained GLBs (3 characters × 2 LODs), two vertex-colored meshes each. models/ contains the three editable Blender detail files.
- scripts/verify-assets.mjs runs Three.js CPU integration checks and emits measured asset metrics. GPU FPS is not inferred from these results.
- scripts/build-preview.mjs includes all six GLBs and three WebP actual renders in offline standalone HTML.

## V0.4 exploration architecture
- village-layout.json is the collision/landmark Blender export and UI source of truth. navigation.ts provides bounded circle-vs-AABB collision, substep sliding, bounded-delta movement, 8-way A* on 0.35-unit grid, segment checks, safe click snapping and waypoint following. navigation.test.ts covers invariants and all destinations.
- explore.tsx uses session position ref + bounded RAF; inputs keyboard (arrows/WASD/E), touch pointer capture and map tap; route and manual input are mutually exclusive. Scene uses actual GLB from Model, orthographic follow camera and three reusable PremiumActors. Error/context fallback is interactive map with same simulation.
- Scene active=false when modal open; motion preference reduces camera easing and character decorative animation without disabling movement. Visibility/blur clear input/routes. Navigation not persisted; activity progress remains schema v1.
- No new dependencies, physics backend, or network calls. Node checks GLBs with world:verify. Standalone embeds eight GLBs, four WebPs.

## V0.5 quest architecture
- src/quests.ts: fixed catalogue, typed identifiers, locale objects, pure state validation, daily suggestion, expected-scene/choice reducer, earned/displayed separation. The seven IDs match village landmarks.
- src/state.ts: backward-readable lmw-save-v1, additive quests {steps, displayed}; atomic progress/decoration grant through Zustand then localStorage; no server. Story completion derives stamp from completed checkpoint, so there is no second reward ledger to duplicate. Invalid IDs/locked displays filtered; no timestamps or choices persisted.
- src/story.tsx: journal, passport, storybook. Read from journal or visit via A*; open from NPC dialog; story from explore returns to exact session position. Replay uses in-memory index, never writes quest state.
- src/story-decor.tsx: seven original small runtime Three meshes and 2D markers at fixed nonblocking slots, free show/hide through Passport/Garden shelf. These are separate from old five purchasable (in-game stars only) lanterns. No added assets in GLB or new deps.
- src/quests.test.ts: validation, story completion/replay guards, both options, migration/local persistence, cosmetics/rewards separation, slot geometry coordinates. See QA.

## V0.6 progression architecture
- progression.ts: typed catalogs, 10 distinct discovery count, thresholds, badges and pure mutations. Achievement evidence is completion state plus sticky creative flags. No duplication of persisted derived unlocks.
- state.ts: same lmw-save-v1 key/version; additive personalization field with placements, independent looks, built/styled booleans; validate IDs/unlock on read after legacy evidence. Invalid/duplicate/locked placements dropped. Earlier builds may drop new fields on write; back up and avoid downgrading same origin.
- personalization.tsx: journey, builder, wardrobe, reward inventory; existing App navigation and Explore session position kept. Map uses canonical navigation coordinates; PADS outside colliders, dedicated tests.
- personalization-art.tsx: lightweight original procedural decoration meshes, 2D markers, original accessory geometry; PremiumActor uses R3F portal into cloned GLB Chest bone; existing GLB/LOD assets unchanged. No fresh dependency. 2D portrait icon is symbolic. Run CPU asset verifiers and real-device GPU QA separately.

## V0.7 learning architecture
- src/learning.ts: static typed letter/group catalogue, valid-ID normalization, pure practice reducer, deterministic distinct choices and resume queue. src/learning.test.ts verifies malformed save, mastery-neutral progress, replay, choices and integration.
- src/arabic.tsx: HTML accessible native buttons and local font; study, match, result, review and Journey summary. No WebGL required for this game. Local font at src/assets and license in public/licenses; standalone build embeds font.
- state.ts: add learning.practiced to lmw-save-v1, default empty for earlier saves; sanitize before personalization. progression.ts derives completed groups, Arabic discovery, 3 new badges, 7 card packs, books unlock; preserve old 3-game badge and chapter thresholds. Inventory filter and cards deep-link to lessons. Reading Nook uses existing runtime 3D art and 2D markers. No backend, no new dependencies.

## V0.8 adult companion architecture
- family.ts: fixed bilingual challenge catalogue, canonical validated tried IDs and idempotent mark/undo; report derives normalized prior evidence; postcardModel projects only locale, fixed theme/greeting, fictional avatar, unlocked accessory palette/type, allowed pad/decor IDs, capped lantern count. Never pass full save to renderer.
- state.ts: additive family.tried, persisted in existing key, empty for older/corrupt data, reset with rest of guest save. No time, names, text, verified consent or interactions logged.
- parent.tsx: separate screen behind adult-facing prompt, overview/report/activities/postcard navigation; no game incentives. Canvas uses local art only; review state nonpersistent and invalidated when frame/greeting/locale changes, generated Blob URL revoked on change/unmount. Explicit review before download link. No uploads, clipboard/social/share API or external URLs.
- postcard.ts: canvas 1200×900 PNG Blob, fixed text/branding/stickers, ready-to-save filename. Non-WebGL. Parent controls local file; browser handling is device-dependent. family.test.ts pure tests + browser checklist.

## V0.9 update
V0.9 production-only service worker exact same-origin shell allowlist, integrity/versioned caches and localStorage v1 separately. See PWA_OFFLINE_V09.md.

## V0.9.8
See [Creator Analytics](CREATOR_ANALYTICS_V098.md) for schema, controller, IDB snapshot, view, welcome and adaptive rendering. Existing v1 save unchanged, no network backend.

## V0.9.9 local admin
Game remains static dist; admin/server.mjs binds 127.0.0.1:4174, stores reviewed local aggregates in ignored .creator-local. Manual JSON only. Admin never in Cloudflare/PWA. See CREATOR_STUDIO_PRO_V099.md.

## V0.10.0 admin insights
admin/intelligence.ts derives 25 metrics from workspace v1; admin/intelligence-view.ts renders server-side HTML with textual paired A/B bars and native disclosures. POST /studio/export/insights is session/Origin/CSRF/revision/review guarded and returns fixed CSV without persistence. Admin module remains outside game/dist; no new tracking schema/dependency.
