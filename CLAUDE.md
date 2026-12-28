# CLAUDE.md — Claude Code entry point

## Kamil and Maryam • v0.9.5

A02, A04, A05 and A06 are implemented in the prototype. Preserve all seven face morphs and the reduced motion setting. Review src/kamil-face.ts, src/kamil-motion.ts, src/lighting.ts, src/studio.tsx and art/kamil/index.html. Preserve studio lighting comparison, shortest-arc avatar turn and reduced motion. Start with `art/kamil/README.md` and `art/kamil/concept.png` from the root. Kamil and Maryam each use 37 joints, including two per digit, and seven facial morphs. Noor retains 2 joints. Maryam uses independent facial timing, a sculpted lavender hijab, peach dress and reduced motion compatibility. Retain the zayd ID, save compatibility and both GLB URLs. Use tools/kamil.py for Kamil and tools/maryam.py for Maryam. Read art/maryam/README.md, inspect art/maryam/index.html, and run bun run maryam:render or friends:render for asset review. Legacy tools/generate_assets.py only regenerates Noor. Run bun run assets:verify, bun run test, bun run build, bun run pwa:verify, bun run world:verify, bun run preview:html and bun run art:verify. P23 real-device validation remains open. Earlier instructions for A02 or the 17-joint Kamil rig are historical.

Read root `AGENTS.md` for canonical engineering and safety rules. Read the documentation listed there using exact relative paths. Use the existing source and `bun.lock` (Bun 1.5.0 validated, declared in package.json); do not create a separate application.

As builder, execute only one accepted bounded task from `docs/06-OPERATIONS/TASKS.md`, run actual checks, and report changed files and limitations. As independent reviewer, inspect actual source and reproduce defects; avoid rewriting working features.

Run `bun install --frozen-lockfile`, `bun run build` and `bun run test` (Vitest). Do not use `bun test` or switch package managers. Read `docs/04-ENGINEERING/BUN_WORKFLOW.md`.

Start with `docs/05-PROMPTS/START_HERE.md`. Never claim deployment or passing tests without executed evidence. Do not enable paid services or publish.

Current gameplay version: prototype 0.9.5. Read docs/06-OPERATIONS/DEVICE_PLAYTEST_V09.md first. Regenerate standalone using bun run preview:html after build. Preserve legacy saves, avatar and graphics.

For any rig, GLB or runtime change, run bun run assets:verify and use the current asset contract in docs/07-ASSETS/PREMIUM_ASSETS_V03.md. Read docs/QA_REPORT.md before making performance claims.

For exploration, inspect src/explore.tsx, src/navigation.ts, src/village-layout.json, navigation.test.ts and docs/07-ASSETS/ENVIRONMENT_V04.md. Run bun run world:verify as well as the existing checks.

For quest changes inspect src/quests.ts, quests.test.ts, story.tsx, story-decor.tsx, state.ts and main/explore integration; read QUEST_SYSTEM_V05.md. Keep the same v1 key and never duplicate stamps or alter old star-based decorations.

For V0.6 read PROGRESSION_V06.md and progression.test.ts; verify one-time discovery unlocks, builder move/remove/replace, inventory, per-avatar accessory style, additive local v1 save and 3D/2D consistency. Retain P17 real-device QA; never add monetization or deploy without explicit approval.

For V0.7 read ARABIC_ADVENTURE_V07.md, DEVICE_PLAYTEST_V07.md and learning.test.ts. Retain P19; verify both age bands, both locales, resume/replay, one-time learning unlocks, local font, Journey and Inventory integration, V0.6 migration, actual-device layout and qualified content review. No new mini-games or services without approval.

For V0.8 read PARENT_DASHBOARD_V08.md, DEVICE_PLAYTEST_V08.md and family.test.ts. Start P21: verify adult prompt limitations, local report accuracy, reversible fixed-ID notes, canonical cosmetic-only exported PNG, approval and invalidation, local browser save behavior (including iOS fallback), no network transfer, no PII or recorded consent. Physical/device, educator and privacy review gates remain.

V0.9: prioritize P23. Read PWA_OFFLINE_V09.md and PRIVATE_BETA_RAMADAN_2027.md. Run bun run pwa:verify. Follow AGENTS.md V0.9 contract; maintain versioned offline cache, standalone, relaxed Dash, local-only save; no launch, new game, or monetization. Distinguish actual QA from targets.
