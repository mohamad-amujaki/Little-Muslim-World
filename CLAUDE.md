# CLAUDE.md — Claude Code entry point

## Current V0.9.8 contract — onboarding and local Creator Studio

Use the existing application, Bun 1.5.0 and unchanged lock, no public deployment. Preserve exact v1 save, all 8 GLBs and canonical layout, EN/ID, 2D and manual quality, reduced motion. Onboarding is optional/replayable, no reward or forced steps. Auto may self-downshift only in eligible active 3D scenes after two warmup and three consecutive <27 FPS windows; manual modes never overridden. Creator Studio remains a local adult reminder gate, not authentication/verified consent. The controller is off by default, records only fixed bounded aggregate counts after explicit Start, and stops via visible button, adult area entry or reload. Never add user/session IDs, raw event logs, PII, precise timestamps, location, answers, fingerprinting, network telemetry, tracking SDK, paid services or cloud AI. Adult-reviewed export fixed JSON/CSV; save/restore/delete explicit singleton IndexedDB; strict imports and duplicate warning. Fictional example is isolated, read-only and cannot export. No DAU/MAU/retention/revenue claims; completion is not mastery or real-world kindness. Read docs/04-ENGINEERING/CREATOR_ANALYTICS_V098.md and docs/06-OPERATIONS/PLAYTEST_V098.md. Run bun run test, build, preview:html, creator:preview, creator:verify, world:verify, assets:verify, pwa:verify and art:verify. Actual-device browser, storage, audio, performance, offline and qualified privacy/content review remain P0.


## Current environment contract — v0.9.7

Use the shared new village GLBs for hub and exploration. Preserve collision/navigation coordinates in `src/village-layout.json`, the inherited v1 save, EN/ID localization, child-safe curated learning, 2D fallback and reduced-motion mode. Environment controls remain optional/session-local; no reward farming, nagging, tracking, network AI, voice recording, ads or public deployment. Keep Detail under 70k triangles and Eco under 25k; verify compact byte vertex colors, collision footprint, raycast ground coverage and both LODs. Only one realtime shadow light, instanced fountain effects, no paid assets or remote dependencies. Audio starts only on deliberate click and pauses on hidden/dialog. Run `bun run world:verify`, `bun run assets:verify`, `bun run test`, `bun run build`, `bun run pwa:verify`, `bun run preview:html` and `bun run art:verify`. Actual mobile/iPad/laptop FPS, WebGL, sound and offline launch remain P0 manual checks; never claim measured FPS from triangle counts.


## Kamil and Maryam • v0.9.7

A07 is implemented in the prototype. Preserve stable zayd/maryam/noor asset URLs, the guest v1 save schema, both locales and illustrated fallback. Kamil and Maryam each retain 37 joints, 10 fingers and 7 facial morphs; both have eight authored rig clips (Idle, Walk, Wave, Run, Hop, Cheer, Share, Read). Noor uses seven joints (Root, Star, five weighted tips), seven facial morphs and five clips (Idle, Walk, Wave, Hop, Cheer). Review src/companion.ts, src/character-animation.ts, src/premium.tsx, src/explore.tsx, src/studio.tsx and src/story.tsx; the same deterministic, optional companion state runs in 3D and 2D, uses existing walkable/findRoute/follow and never changes saved rewards. No accounts, network AI, voice synthesis or personal data. Guide hints use curated stories and Arabic Adventure. Authored gestures and lightweight props are examples, not contact IK or full cloth simulation. Preserve all old game flows and reduced-motion/visibility pause. Use tools/kamil.py, tools/maryam.py and tools/noor.py for Blender exports; legacy generate_assets.py cannot overwrite them. See art/ecosystem/README.md, art/ecosystem/index.html and docs/06-OPERATIONS/COMPANION_PLAYTEST_V096.md. Run bun run assets:verify, bun run test, bun run build, bun run pwa:verify, bun run world:verify, bun run preview:html and bun run art:verify. P23 stays open for hardware, offline and qualified review.

Read root `AGENTS.md` for canonical engineering and safety rules. Read the documentation listed there using exact relative paths. Use the existing source and `bun.lock` (Bun 1.5.0 validated, declared in package.json); do not create a separate application.

As builder, execute only one accepted bounded task from `docs/06-OPERATIONS/TASKS.md`, run actual checks, and report changed files and limitations. As independent reviewer, inspect actual source and reproduce defects; avoid rewriting working features.

Run `bun install --frozen-lockfile`, `bun run build` and `bun run test` (Vitest). Do not use `bun test` or switch package managers. Read `docs/04-ENGINEERING/BUN_WORKFLOW.md`.

Start with `docs/05-PROMPTS/START_HERE.md`. Never claim deployment or passing tests without executed evidence. Do not enable paid services or publish.

Current gameplay version: prototype 0.9.8. Read docs/06-OPERATIONS/DEVICE_PLAYTEST_V09.md first. Regenerate standalone using bun run preview:html after build. Preserve legacy saves, avatar and graphics.

For any rig, GLB or runtime change, run bun run assets:verify and use the current asset contract in docs/07-ASSETS/PREMIUM_ASSETS_V03.md. Read docs/QA_REPORT.md before making performance claims.

For exploration, inspect src/explore.tsx, src/navigation.ts, src/village-layout.json, navigation.test.ts and docs/07-ASSETS/ENVIRONMENT_V04.md. Run bun run world:verify as well as the existing checks.

For quest changes inspect src/quests.ts, quests.test.ts, story.tsx, story-decor.tsx, state.ts and main/explore integration; read QUEST_SYSTEM_V05.md. Keep the same v1 key and never duplicate stamps or alter old star-based decorations.

For V0.6 read PROGRESSION_V06.md and progression.test.ts; verify one-time discovery unlocks, builder move/remove/replace, inventory, per-avatar accessory style, additive local v1 save and 3D/2D consistency. Retain P17 real-device QA; never add monetization or deploy without explicit approval.

For V0.7 read ARABIC_ADVENTURE_V07.md, DEVICE_PLAYTEST_V07.md and learning.test.ts. Retain P19; verify both age bands, both locales, resume/replay, one-time learning unlocks, local font, Journey and Inventory integration, V0.6 migration, actual-device layout and qualified content review. No new mini-games or services without approval.

For V0.8 read PARENT_DASHBOARD_V08.md, DEVICE_PLAYTEST_V08.md and family.test.ts. Start P21: verify adult prompt limitations, local report accuracy, reversible fixed-ID notes, canonical cosmetic-only exported PNG, approval and invalidation, local browser save behavior (including iOS fallback), no network transfer, no PII or recorded consent. Physical/device, educator and privacy review gates remain.

V0.9: prioritize P23. Read PWA_OFFLINE_V09.md and PRIVATE_BETA_RAMADAN_2027.md. Run bun run pwa:verify. Follow AGENTS.md V0.9 contract; maintain versioned offline cache, standalone, relaxed Dash, local-only save; no launch, new game, or monetization. Distinguish actual QA from targets.
