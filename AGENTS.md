# AGENTS.md — canonical repository instructions

## V0.10.3 contract — Creator Studio Cloud Edition

Read `docs/04-ENGINEERING/CREATOR_STUDIO_CLOUD_V0103.md`. Start from GitHub main 9ed44a8 (V0.10.2). Separate Fetch Worker and D1 singleton, Access JWT signature and strict founder/issuer/audience/expiry checks, session-bound CSRF, exact host/origin, no-store, rate limit and CAS; no unsigned header, local/dev bypass, real report import, telemetry or child IDs. Keep game Worker assets-only and all save/progression rules/GLBs; keep local admin separate and shared mutation policy. The private example config has no live route; configure Access before any hostname, disable previews/workers.dev, never commit secrets or provision paid resources. Founder approved V0.10.2 manual deployment; execution requires authenticated Cloudflare access. Cloud resources and deployment unverified. Run frozen install, build, test, creator:cloud:verify, creator:cloud:preview, existing local creator and PWA/asset/performance checks. Real edge/browser and independent review remain gates; do not mark readiness automatically.


## V0.10.2 contract — Premium Visual Fidelity, Cinematic Ramadan Dash & Adaptive Retina Rendering

Read `docs/04-ENGINEERING/PREMIUM_DASH_RETINA_V0102.md` and `docs/04-ENGINEERING/CREATOR_STUDIO_CLOUD_BLUEPRINT_V0102.md`. Preserve all 8 original GLBs, new original Dash collectible, save v1/42 aggregate counters/12-round scoring and both locales, all lazy boundaries, pause and accessible Illustrated fallback. Auto: Balanced on compact, HD on wide, sustained active samples downshift scenery/shadows before actor Detail; pixel budget and requested antialiasing, no override of manual modes. Reuse authored rig clips with presentation-only result state; no new reward or educational rules. Cloud blueprint only, no deploy, DNS, API, data collection, secrets or cloud resources. Run `bun run dash:art:verify` after preview, plus previous full Bun regression suite. Device/browser QA still a gate.

## V0.10.1 contract — Cross-Device Excellence & Performance Optimization

Read `docs/04-ENGINEERING/CROSS_DEVICE_PERFORMANCE_V0101.md`. Keep five lazy 3D module boundaries and interactive, bilingual illustrated fallbacks, with gameplay state outside Suspense; no Three/R3F in the initial static dependency graph. Auto uses Eco for compact displays and coarse-pointer tablets up to 1100px; only sustained active frame samples may downshift larger Auto scenes. Manual Eco/Detail/Illustrated always win. Keep all 8 GLBs, `bun.lock`, v1 saves, canonical layout, all 42 supervised counters, learning/quest content, local admin privacy/authentication and reviewed exports unchanged. No new tracking/dependencies or deploy. Run `bun run performance:verify` after build in addition to all existing checks; real device and browser regression remain gates.

## V0.10.0 contract — Creator Intelligence & Learning Insights

Founder reported V0.9.9 native browser 6/6 and normal login successful on 29 Dec 2026. Preserve exact hotfix policy. Read docs/04-ENGINEERING/CREATOR_INTELLIGENCE_V0100.md. Scope: local founder-only 25 derived metrics, A/B paired visuals, explicit small-sample withholding, both-round P0 action queue, adult-reviewed POST CSV export. No added capture, storage fields, dependency, child tracker, revenue or deployment. Preserve 42-counter report, workspace v1, guest v1, eight GLBs, gameplay, content and hosting config. Build/test via Bun 1.5.0 frozen; run creator:admin:verify, creator:admin:browser:verify, preview and all existing verifiers. Actual V0.10.0 browser layout/export regression and P23/P24/P26 physical devices/privacy/education/consent/security still required. No real evidence flags auto-marked.

## V0.9.9 local admin browser verification gate

After Login Hotfix 2, run `bun run creator:admin:verify` and `bun run creator:admin:browser:verify`. The second is an HTTP-only diagnostic fixture test, not browser evidence. Founder runs `bun run creator:admin:browser` in a fresh private browser session on the same computer; isolated random loopback port and temporary workspace, mark only the fictional Laptop flag, save once, logout. No real workspace, tracking, browser credentials or P0 readiness flags modified. Keep exact Host/Origin/CSRF. Only close the login gate when founder confirms the native browser run and normal admin login. No public deployment or further feature expansion while P0 gate remains open.

## Current V0.9.9 contract — Creator Studio Pro and local beta preparation

Continue from GitHub main adedcaca04dd4ece384252cbbaac3cbc6a73e2dd; preserve Cloudflare static config and never deploy without founder instruction. Admin is a separate loopback-only tool within this repo, not a rewrite. Read docs/04-ENGINEERING/CREATOR_STUDIO_PRO_V099.md and docs/06-OPERATIONS/PRIVATE_BETA_V099.md. Run Bun frozen install, test, build, pwa:verify, creator:admin:verify, preview:html, creator:preview, creator:pro:preview, creator:verify, art:verify, world:verify, assets:verify. Keep guest save, 8 GLBs, layout, 42 counters and learning content unchanged. Admin authenticates local founder via per-run secret, expiring memory session, strict Origin/Host/CSRF and no-store. No cloud, child IDs, raw tracking, feedback free text, auto-upload, revenue, AI or remote CMS. Store only reviewed aggregate A/B slots, fixed adult tallies, 10 manual readiness flags and allowlisted content pack. .creator-local ignored, admin never in dist. Pack import explicit adult review, tab only, curated links with no reward/save change. Do not claim compliance, verified consent, physical-device QA, actual beta or mastery. P0 gates require founder evidence.

## Current V0.9.8 contract — onboarding and local Creator Studio

Use the existing application, Bun 1.5.0 and unchanged lock, no public deployment. Preserve exact v1 save, all 8 GLBs and canonical layout, EN/ID, 2D and manual quality, reduced motion. Onboarding is optional/replayable, no reward or forced steps. Auto may self-downshift only in eligible active 3D scenes after two warmup and three consecutive <27 FPS windows; manual modes never overridden. Creator Studio remains a local adult reminder gate, not authentication/verified consent. The controller is off by default, records only fixed bounded aggregate counts after explicit Start, and stops via visible button, adult area entry or reload. Never add user/session IDs, raw event logs, PII, precise timestamps, location, answers, fingerprinting, network telemetry, tracking SDK, paid services or cloud AI. Adult-reviewed export fixed JSON/CSV; save/restore/delete explicit singleton IndexedDB; strict imports and duplicate warning. Fictional example is isolated, read-only and cannot export. No DAU/MAU/retention/revenue claims; completion is not mastery or real-world kindness. Read docs/04-ENGINEERING/CREATOR_ANALYTICS_V098.md and docs/06-OPERATIONS/PLAYTEST_V098.md. Run bun run test, build, preview:html, creator:preview, creator:verify, world:verify, assets:verify, pwa:verify and art:verify. Actual-device browser, storage, audio, performance, offline and qualified privacy/content review remain P0.


## Current environment contract — v0.9.7

Use the shared new village GLBs for hub and exploration. Preserve collision/navigation coordinates in `src/village-layout.json`, the inherited v1 save, EN/ID localization, child-safe curated learning, 2D fallback and reduced-motion mode. Environment controls remain optional/session-local; no reward farming, nagging, tracking, network AI, voice recording, ads or public deployment. Keep Detail under 70k triangles and Eco under 25k; verify compact byte vertex colors, collision footprint, raycast ground coverage and both LODs. Only one realtime shadow light, instanced fountain effects, no paid assets or remote dependencies. Audio starts only on deliberate click and pauses on hidden/dialog. Run `bun run world:verify`, `bun run assets:verify`, `bun run test`, `bun run build`, `bun run pwa:verify`, `bun run preview:html` and `bun run art:verify`. Actual mobile/iPad/laptop FPS, WebGL, sound and offline launch remain P0 manual checks; never claim measured FPS from triangle counts.


## Kamil and Maryam • v0.9.7

A07 is implemented in the prototype. Preserve stable zayd/maryam/noor asset URLs, the guest v1 save schema, both locales and illustrated fallback. Kamil and Maryam each retain 37 joints, 10 fingers and 7 facial morphs; both have eight authored rig clips (Idle, Walk, Wave, Run, Hop, Cheer, Share, Read). Noor uses seven joints (Root, Star, five weighted tips), seven facial morphs and five clips (Idle, Walk, Wave, Hop, Cheer). Review src/companion.ts, src/character-animation.ts, src/premium.tsx, src/explore.tsx, src/studio.tsx and src/story.tsx; the same deterministic, optional companion state runs in 3D and 2D, uses existing walkable/findRoute/follow and never changes saved rewards. No accounts, network AI, voice synthesis or personal data. Guide hints use curated stories and Arabic Adventure. Authored gestures and lightweight props are examples, not contact IK or full cloth simulation. Preserve all old game flows and reduced-motion/visibility pause. Use tools/kamil.py, tools/maryam.py and tools/noor.py for Blender exports; legacy generate_assets.py cannot overwrite them. See art/ecosystem/README.md, art/ecosystem/index.html and docs/06-OPERATIONS/COMPANION_PLAYTEST_V096.md. Run bun run assets:verify, bun run test, bun run build, bun run pwa:verify, bun run world:verify, bun run preview:html and bun run art:verify. P23 stays open for hardware, offline and qualified review.

This is Little Muslim World: Ramadan Adventures, original educational browser game prototype v0.9.8 for ages 5–12. Work on existing code, do not create a separate app. Scope: play, learning and social impact; solo founder with AI; budget IDR 1–5 million; EN/ID; browser-first and privacy-first.

## Read before changes
- `README.md` and `docs/README.md` (entry points)
- `docs/01-PRODUCT/PRODUCT_REQUIREMENTS.md`
- `docs/02-GAME-DESIGN/GDD.md`
- `docs/03-CREATIVE/ART_DIRECTION.md`
- `docs/04-ENGINEERING/ARCHITECTURE.md` and `docs/04-ENGINEERING/BUN_WORKFLOW.md`
- `docs/06-OPERATIONS/CHILD_SAFETY.md`
- `docs/06-OPERATIONS/TASKS.md`
- `docs/QA_REPORT.md` and `docs/UNIFIED_KIT_VALIDATION.md` (baseline and verification boundaries)

## Development contract — Bun Edition v0.9.8
- Work in small reversible increments. Build only accepted scope. Propose acceptance criteria, dependencies and risks before implementation.
- Use the existing React/TypeScript/Vite/Three.js/R3F/Zustand stack with the single canonical `bun.lock` and the Bun version declared in package.json. Bun is the package manager. Keep Node.js available for project tooling; do not force the Bun runtime or swap the Vitest test runner. TypeScript strict; functional components, typed state, small reusable modules. Avoid new dependencies unless justified.
- Preserve guest-first local save/schema, both locales, keyboard/pointer/touch alternatives, WebGL fallback, no tracking.
- No personal data, chat, purchases, religious ranking, forced devotional tasks, loot boxes, streak punishment or child-directed advertising.
- Do not introduce paid services, move access to public, or deploy publicly without founder authorization.
- Original assets only. Document source and licenses; mark educational/religious text for qualified human review.
- Do not edit generated `dist/` or `preview/` as source. Build from `src/` and `public/`. If code changes, regenerate dist with bun run build and standalone with bun run preview:html. Preserve avatar/quality, v1 saves and scene-local fallback.
- Use `bun install --frozen-lockfile`, `bun run build`, and `bun run test` as appropriate. Never use `bun test` for this Vitest suite. Use `bun add` / `bun remove` only for approved dependency changes and commit the lockfile. Do not introduce an additional lockfile or switch package managers. Run real checks. Distinguish unrun from passed. Inspect visual layout on small and large viewports if available. Never claim physical-device tests without devices.
- Update `docs/06-OPERATIONS/TASKS.md` and the QA log. Report verified findings, limitations, migration impact and next step.
- Do not rewrite the codebase or build all ten games at once. Do not delete existing functionality without justification.

## Verification boundary
- The application is now v0.9.8; V0.9.7, V0.8, V0.7, V0.6, V0.5, V0.4, V0.3 and V0.2 remain separately archived and the earlier Bun migration kit retained v0.1 gameplay. `docs/history/` contains historical npm-based evidence, not active engineering commands. Do not replay old setup steps.

## First assignment
Use `docs/05-PROMPTS/START_HERE.md`. Baseline evaluation first, one accepted bounded task next. Prefer P23 V0.9 physical-device/offline/private beta readiness, P21 V0.8 parent/export QA and P19 V0.7 Arabic learning QA and P17 V0.6 personalization QA and P16 story UX/translation, P14 actual-device exploration, with remaining WebGL performance verification of P05/P13, and record device testing limitations transparently.

## V0.3 asset contract
Read docs/07-ASSETS/PREMIUM_ASSETS_V03.md and docs/ASSET_METRICS_V03.json. Preserve GLB actor/LOD URLs, shared clip names Idle/Walk/Wave, morphs Blink/Smile/Surprise, skeleton instance independence and per-model fallback. Do not add external model/texture fetches or decoder dependencies without approval. Check bun run assets:verify after any asset edit; regenerate standalone with bun run preview:html. Use ?perf=1 on real devices and report measured results rather than infer FPS from triangles. Models are prototype-grade original assets, not final commercial assets.

## V0.4 world contract
Read docs/07-ASSETS/ENVIRONMENT_V04.md, docs/WORLD_METRICS_V04.json and docs/06-OPERATIONS/DEVICE_PLAYTEST_V04.md. Keep src/village-layout.json canonical for collision and Blender exports; run bun run world:verify after environment changes. Preserve shared simulation (3D/2D), bounds and route safety, fixed localized NPC scripts, explicit interaction/return to exploration, session position, touch/keyboard and reduced motion. Do not introduce a physics engine or backend without approved need.

## V0.5 quest contract
Read docs/02-GAME-DESIGN/QUEST_SYSTEM_V05.md, docs/06-OPERATIONS/DEVICE_PLAYTEST_V05.md and src/quests.ts. Preserve fixed bilingual stories, both choices safe, no shame/religious scores/timers, no externally generated chat or voice fetch, local v1 migration, atomic per-scene checkpoints and one-time unlocks. Resume incomplete stories; replay never mutates rewards; hides do not remove earned stamps. Preserve legacy star/lantern economy and shared 3D/2D map. New content IDs must be stable. Run quest tests via bun run test plus the existing checks. Do not overwrite saves using earlier builds.

## V0.6 progression contract
Read docs/02-GAME-DESIGN/PROGRESSION_V06.md and docs/06-OPERATIONS/DEVICE_PLAYTEST_V06.md. Inspect src/progression.ts, progression.test.ts, personalization.tsx, personalization-art.tsx, state.ts, premium.tsx and explore.tsx. Discoveries from unique completed activities/stories only (11 in V0.7); no tracking, loss, daily streaks, religious ranking or random monetization. Keep stable IDs, validated additive migration, one decoration per item across 8 fixed slots, unlocked-only mutations, sticky creative achievements and per-avatar looks. Preserve all previous systems. Inspect real-device ornament and bone attachment appearance before release.

## V0.7 learning contract
Read docs/02-GAME-DESIGN/ARABIC_ADVENTURE_V07.md, docs/06-OPERATIONS/DEVICE_PLAYTEST_V07.md, src/learning.ts, src/arabic.tsx, src/state.ts, src/progression.ts and src/learning.test.ts. Stable 28 letter IDs; 7 groups, resume after every correct answer, replay idempotent, only correct choices persist, no loss/time pressure, all study content accessible. Derived packs, badges and books decor; 11 discoveries and unchanged chapter thresholds. Preserve v1 migration, V0.6 badge meanings and previous rewards. Local licensed Noto font; no network audio, child tracking or claims of literacy/mastery. Qualified Arabic and Islamic education review required. Prioritize P19.

## V0.8 parent and export contract
Read docs/02-GAME-DESIGN/PARENT_DASHBOARD_V08.md, docs/06-OPERATIONS/DEVICE_PLAYTEST_V08.md, src/family.ts, src/family.test.ts, src/parent.tsx, src/postcard.ts and state.ts. Keep adult prompt separate from child play; it is not authentication or legal consent. No PII fields, free text, external share URLs, network upload or Web Share API. Reports derive existing evidence; family.tried is reversible validated fixed IDs and cannot alter stars, badge/unlock or export. PNG renderer takes only capped/allowlisted cosmetic model, uses local art, fixed greetings and themes; Blob URL same preview/download after explicit review, revoke on change/unmount. No quiz results, scores, device data or family notes in PNG. No public release, tracking or monetization without approval. P21 real-device and content/privacy QA next.

## V0.9 release readiness contract
Read docs/04-ENGINEERING/PWA_OFFLINE_V09.md, docs/06-OPERATIONS/DEVICE_PLAYTEST_V09.md, docs/06-OPERATIONS/PRIVATE_BETA_RAMADAN_2027.md. Run bun run pwa:verify after build. Preserve production-only explicit adult-triggered preparation, exact same-origin hashed integrity allowlist, no skipWaiting, no child data/cache or external request, standalone without service worker, same save key. Keep relaxed and timed Dash, text lane cues, visible focus/keyboard/touch and reduced motion. Do not claim physical device, educator/legal review or private beta completion without evidence. P23 is the next bounded release gate; no new games, monetization, recruitment or public deploy.
