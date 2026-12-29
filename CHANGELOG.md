# Unreleased — Ramadan Dash dusk

- Game sounds and letter names now play on iPhone and iPad (iOS 17 or later) even when the silent switch is on; Web Audio was muted by it. Arabic Adventure says so if a device cannot play a recording.
- Arabic Adventure letters move when tapped, dots land one by one, and all 28 letter names are spoken from an openly licensed human recording. No save or reward change.
- Dash sounds are now clearly audible: about 26 dB louder through one shared limiter, brighter for small speakers, with a short confirming chime on Play and when Effects is switched on.
- Dash score, start card, timed mode and 2D lane show the same gold lantern as the 3D collectible instead of the red emoji.
- Lanterns now glide the whole street from the mosque gate to the child. Relaxed 3D mode catches in the right lane without a button and waits otherwise; reduced motion and 2D keep the button.
- Effects sound: approaching jingle, 12 rising catch notes, footsteps, lane change, closing bells. Optional Evening and Drum layers start off.
- Lanterns travel with the road from the distance in both modes, with the next two visible; relaxed mode still waits without a time limit. Missed lanterns pass by.
- Auto starts at native sharpness (DPR 3) on phones within the existing pixel budget, then steps down 2 / 1.5 / 1.25 only on sustained slow frames.
- Closer low camera, dusk sky, crescent, mosque silhouette, lit lamps, catch flight with sparkles and an optional synthesized chime.
- No change to saves, counters, scoring, rewards, GLBs or dependencies. See docs/04-ENGINEERING/RAMADAN_DASH_DUSK.md.

# V0.10.2 — 29 December 2026

## 0.10.3 — 2026-12-29
- Separate private Fetch Worker, D1 singleton migration and CAS store, strict signed Access JWT gate, session-bound CSRF and bounded requests, rate-limit binding, cloud dashboard and reviewed exports.
- Shared pure admin mutation policy; local admin unchanged in functionality; fictional preview and signed fixture + SQLite regression tests.
- No player save/schema, aggregate counters, original assets, public game hosting configuration, telemetry or data migration changes. Cloud account, native sign-in and deployment remain unverified.

- Adaptive canvas resolution based on native DPR, actual scene area and bounded zoom; internal Performance/Balanced/HD/Ultra tiers, requested MSAA all tiers, progressive Auto downshift and unchanged manual settings/save.
- Dash visual-only Run/Share/Cheer, body lean, contact shadow, original GLB collectable, instanced modular market trail, camera Trail/Closer, reduced-motion and 2D fallback. Same 12-round gameplay and rewards.
- Blueprint for separate Access-protected Worker + D1 founder-only workspace (not deployed). No change to existing admin authentication, game hosting, counter schemas or original GLBs.

# V0.10.1 — 29 December 2026

- Defer Five optional 3D module boundaries (village/garden, games, explore, character studio, wardrobe) while keeping illustrated interaction and all game state in the shell.
- Three.js split into core, renderer and add-ons; initial static JS 425,291 bytes vs 1,387,131 bytes, approximately 69% smaller. No eager Three/R3F; maximum chunk 412,032 bytes. Full JS/PWA footprint modestly grows.
- Auto Eco for compact displays and coarse-pointer tablets through 1100px; existing warm-up/sustained low-FPS logic, manual overrides, hidden/offscreen pause, reduced motion preserved.
- Responsive local Creator Studio; no auth, data, save, content or asset change. New build-time graph/byte/integrity check and 5 regression tests. Browser and device sign-off still open.

# V0.10.0 — 29 December 2026

- Creator Intelligence: 25 derived metric cells, baseline/follow-up bars, data coverage, Learning Insights, two-round P0/P1 action queue and reviewed CSV export.
- Retains V0.9.9 login fixes and founder-reported 6/6 native check. No new collection, dependency, store schema, content, GLB or save changes.
- Actual V0.10.0 browser regression, physical devices and independent reviews remain required. No push or deployment.

# V0.9.9 — Creator Studio Pro (29 December 2026)

- Source: verified GitHub main archive adedcaca04dd4ece384252cbbaac3cbc6a73e2dd, static Cloudflare config preserved.
- Local founder login, bounded session, strict Host/Origin/CSRF, no-store and private aggregate store.
- Two reviewed aggregate slots, 7 descriptive rates and rule-based insights, manual adult feedback and 10 readiness flags.
- Reviewed curated JSON pack of existing theme/story/Arabic group; optional hub links in current tab only, no new content/reward/save changes.
- Fictional static preview; no new dependencies. Physical-device and qualified reviews remain open.

# v0.9.8 • 28 December 2026

Optional three-step illustrated cinematic Noor welcome with avatar selection, accessible skip/replay and guided exploration; short camera settle, responsive map → movement → world controls. Auto quality uses viewport hints and two warmup + three sustained slow windows for one Eco downshift, manual presets unchanged. Opt-in session-only supervised playtest counts, separate Creator Studio with zero state and isolated fictional sample. Strict aggregate schema, meaningful run metric, onboarding and activity completion, village actions, viewport and technical bins. Review-gated JSON/CSV, local import/merge, explicit IndexedDB snapshot save/restore/delete. No new GLB, dependency, guest save field, tracking SDK, user identities, network service, accounts or public release. See docs/04-ENGINEERING/CREATOR_ANALYTICS_V098.md.

# v0.9.7 • 28 December 2026

Shared premium village GLBs and editable Blender master, new soft clay environment, layered roofs, pavers, mosque, market, pergola, cottage, fountain and lanterns. Optional day/sunset/night/cycle, distance-aware fountain and watering interactions, lantern override, local friend patrol and opt-in procedural environmental audio. 2D control parity, reduced-motion handling, normalized byte vertex colors, two LODs and one shadow light. No new dependency or save schema. See art/village/index.html and docs/QA_REPORT.md.

# v0.9.6 • 28 December 2026

Noor is a rounded original star companion with seven joints and seven expressions. Kamil and Maryam retain the same meshes, rig and core locomotion; Run, Hop, Cheer, Share and Read are added. Studio offers a three-friend scene and preview props. The optional guide follows safe routes, can rest, greet and talk, and suggests curated stories/Arabic Adventure. The same controller works in the illustrated map. No new dependency or save fields. See art/ecosystem/index.html and docs/QA_REPORT.md.

# v0.9.5 • 28 December 2026

Maryam is rebuilt with the shared premium human anatomy, 37 joints, ten fingers, seven facial morphs, sculpted lavender hijab and peach dress, a shorter gait and independent facial timing. Both human actors have the same close-up, greeting, movement, lighting and reduced motion controls. Kamil, Noor, village assets, save schema and learning/gameplay content are unchanged. See art/maryam/index.html and docs/QA_REPORT.md.

# v0.9.4 • 28 December 2026

Kamil has a shorter neck, softer eye shapes, fuller iris color and sculpted hair grooves. Refined body clips, longer crossfades and shortest-arc facing in exploration. Warm/Daylight studio modes with a tighter shadow frustum and revised world lighting. No new dependencies or save changes. See art/kamil/index.html and docs/QA_REPORT.md.

# v0.9.3 • 28 December 2026

Kamil has four new facial controls, a timed gaze and blink cycle, a close-up studio camera and a still smile with reduced motion. The GLBs use tinted skin, tapered curls, continuous shoulder geometry and sculpted tunic folds. The original zayd save ID, asset paths, 37 joints and three body clips remain. Open art/kamil/index.html after extraction for the comparison and video.

# V0.9.2 — 2026-12-28

- New Kamil model, ten digits, 37-joint skeleton, face shape keys and animated poses. Both LODs and the illustration fallback updated.
- Close-up still pose and bilingual controls in Studio. Adjusted the wearable mount for Kamil. Old save keys and assets for other characters retained.
- Added four unit tests plus CPU skin, finger, foot and demo embedding checks. No new runtime packages.

# V0.9.1 — 2026-12-28

- Kamil appears in both languages. Existing avatar saves, accessory mappings and asset paths are unchanged.
- Added a 19-page art bible, ten reference plates, a Blender board, palettes, art validation and artist handoff. No new runtime meshes or clips.
- Added five identity tests and rebuilt the production and standalone versions.

# V0.9.0 — 2026-12-28
- Production-only parent-controlled PWA/offline shell, manifest and icons, integrity/revision/cache status, local server headers.
- Relaxed default Dash option and optional timed mode, touch/focus/screen responsive polish, storage warning.
- Private beta readiness documentation and PWA tests. No new game, backend, trackers or deployment.

# Prototype V0.8 — Parent Dashboard & Safe Sharing System (Bun Edition)
- Adult-facing entry prompt and local dashboard / detailed learning report for 28 letters, 7 groups, 4 activities and 7 stories; no scores or proficiency claims.
- Six bilingual optional adult-guided family activity invitations with reversible fixed-ID local notes, no game rewards.
- Three postcard frames × three fixed greetings, original local village art and fictional avatar, selected decoration stickers, PNG 1200×900 with explicit preview/review and local-only download.
- Additive V1 family.tried; 28 new unit tests (132 total); prior 4 games, 11 achievements, 28 collectibles and lockfile unchanged. No accounts, direct posting, uploads, ads or paid services. Real-device, qualified content and privacy review pending.

# Prototype V0.7 — Mini-Game Expansion & Learning System (Bun Edition)
- Arabic Adventure: 28 isolated Hijaiyah letters in seven four-letter groups, study cards and age-adapted matching; gentle retry and optional hint.
- Validated local per-letter progress and repeat-safe unlocks; first completed group counts as the fourth mini-game discovery.
- Journey 11 discoveries, 11 badges, four existing chapters. Inventory 28 rewards: seven letter packs and new Reading Nook decoration plus prior 20.
- Local OFL Arabic font, bilingual UI, no new dependencies, 28 additional unit tests (104 total), additive v1 save and rebuilt offline HTML. Actual-device and qualified educational review pending.

# Prototype V0.6 — Gamification, Progression & Village Personalization (Bun Edition)
- 4 journey chapters, 10 distinct discoveries, 8 achievement badges.
- 8 fixed builder spots, 6 ornaments; move/replace/remove free.
- 3 wearable accessories, 4 accessory colours, independent Zayd/Maryam looks; actual 3D Chest attachments and portrait fallback.
- Unified inventory of 20 collectibles, legacy lantern count retained, additive v1 save.
- No new dependencies; 24 new progression tests; refreshed documentation and preview. Physical-device and content review pending.

# V0.5 (Bun Edition) — Quest System & Interactive Storytelling
- Seven original EN/ID chapters, 14 story scenes, two thoughtful choices per scene, contextual feedback.
- Quest journal with optional local-date suggestion, direct access or A* visit, location-linked NPC entry and exact session return.
- Kindness Passport with seven one-time stamps, seven unlockable cosmetic motifs; free reversible display in 3D exploration and 2D fallback.
- Additive v1 guest save migration preserves old data; 21 new tests total 52. Replay never grants additional rewards.
- No new dependency, backend, external share or public deployment. Actual-device and human content review pending.

# V0.4 (Bun Edition) — Interactive World & Exploration
- Added original environment GLB Detail and Eco, editable Blender scene, deterministic generator and world metric checks.
- Added player-controlled exploration, 2D interactive fallback, follow camera, shared collision/A* navigation, seven destinations and localized NPC dialogue.
- Existing mini-games remain available through hub and exploration; restore session position on return, v1 progress unchanged.
- 13 navigation tests added; no dependency changes. Real-device review remains open.

# Changelog

## Unified Starter Kit v0.2 — Bun Edition
- Bun 1.5.0 package manager and single bun.lock, migrated from the previous locked dependency tree. All 128 identities and integrity hashes retained.
- Node.js remains available for tooling; keep Vitest through bun run test.
- Updated canonical agent instructions and all active setup/prompt documentation; moved old npm setup material into docs/history/.
- Rebuilt and revalidated clean dependency install, normal install, production build, six unit tests and local HTTP servers.
- No gameplay or source changes; application prototype remains version 0.1.0.

## Unified Starter Kit v0.1
- Combined founder material, prototype source, prebuilt production distribution and standalone HTML in one repository.
- Validated using npm-based tooling; retained historical evidence in docs/history/.

## Prototype v0.2 — Bun Edition — 27 Dec 2026
- App advances from 0.1 to 0.2; dependency ranges and bun.lock preserved.
- Layered village geometry, cozy detailed buildings, arches, fountain, lanterns, garden and original Zayd/Maryam/Noor procedural characters.
- Avatar choice, idle/wave/stride/water/cloud/ingredient animations and optional reduced motion.
- Auto/Eco/Detail/Illustrated graphics, camera fit, shared material/geometry cache, offscreen/inactive/hidden demand rendering and scene-local WebGL fallback.
- Direct lane buttons, pointer filtering, keyboard 1–3, settings pause, frozen difficulty, guarded rewards and atomic garden changes.
- Responsive layouts, generated illustrated fallback, updated docs, dist and reproducible standalone HTML.
- WebGL rendering, real-device FPS and full accessibility require verification; no public deployment.

## Prototype v0.3 — 27 Dec 2026
- Original Zayd/Maryam/Noor GLB models with editable Blender source + generator, Eco and Detail geometry.
- Real armature skin weights, Idle/Walk/Wave clips, Blink/Smile/Surprise morphs. GLTFLoader and independent runtime skeletal clones, crossfade, automatic blink and optional studio expression/rotation controls.
- Vertex-color batching: two primitives per model excluding extra shadow render pass. Eco LOD, 24Hz approximate mixer update, fewer environment flowers, no AA in Eco, per-actor failure fallback. Local performance HUD via ?perf=1.
- No dependency changes, no backend or new game rules. Local guest saves kept. Standalone asset embedding + CPU asset QA.
