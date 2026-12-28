# First session — Bun Edition v0.9.8: copy a prompt to the chosen coding agent

## Current V0.9.8 contract — onboarding and local Creator Studio

Use the existing application, Bun 1.5.0 and unchanged lock, no public deployment. Preserve exact v1 save, all 8 GLBs and canonical layout, EN/ID, 2D and manual quality, reduced motion. Onboarding is optional/replayable, no reward or forced steps. Auto may self-downshift only in eligible active 3D scenes after two warmup and three consecutive <27 FPS windows; manual modes never overridden. Creator Studio remains a local adult reminder gate, not authentication/verified consent. The controller is off by default, records only fixed bounded aggregate counts after explicit Start, and stops via visible button, adult area entry or reload. Never add user/session IDs, raw event logs, PII, precise timestamps, location, answers, fingerprinting, network telemetry, tracking SDK, paid services or cloud AI. Adult-reviewed export fixed JSON/CSV; save/restore/delete explicit singleton IndexedDB; strict imports and duplicate warning. Fictional example is isolated, read-only and cannot export. No DAU/MAU/retention/revenue claims; completion is not mastery or real-world kindness. Read docs/04-ENGINEERING/CREATOR_ANALYTICS_V098.md and docs/06-OPERATIONS/PLAYTEST_V098.md. Run bun run test, build, preview:html, creator:preview, creator:verify, world:verify, assets:verify, pwa:verify and art:verify. Actual-device browser, storage, audio, performance, offline and qualified privacy/content review remain P0.


## Current environment contract — v0.9.7

Use the shared new village GLBs for hub and exploration. Preserve collision/navigation coordinates in `src/village-layout.json`, the inherited v1 save, EN/ID localization, child-safe curated learning, 2D fallback and reduced-motion mode. Environment controls remain optional/session-local; no reward farming, nagging, tracking, network AI, voice recording, ads or public deployment. Keep Detail under 70k triangles and Eco under 25k; verify compact byte vertex colors, collision footprint, raycast ground coverage and both LODs. Only one realtime shadow light, instanced fountain effects, no paid assets or remote dependencies. Audio starts only on deliberate click and pauses on hidden/dialog. Run `bun run world:verify`, `bun run assets:verify`, `bun run test`, `bun run build`, `bun run pwa:verify`, `bun run preview:html` and `bun run art:verify`. Actual mobile/iPad/laptop FPS, WebGL, sound and offline launch remain P0 manual checks; never claim measured FPS from triangle counts.


## Kamil and Maryam • v0.9.7

A07 is implemented in the prototype. Preserve stable zayd/maryam/noor asset URLs, the guest v1 save schema, both locales and illustrated fallback. Kamil and Maryam each retain 37 joints, 10 fingers and 7 facial morphs; both have eight authored rig clips (Idle, Walk, Wave, Run, Hop, Cheer, Share, Read). Noor uses seven joints (Root, Star, five weighted tips), seven facial morphs and five clips (Idle, Walk, Wave, Hop, Cheer). Review src/companion.ts, src/character-animation.ts, src/premium.tsx, src/explore.tsx, src/studio.tsx and src/story.tsx; the same deterministic, optional companion state runs in 3D and 2D, uses existing walkable/findRoute/follow and never changes saved rewards. No accounts, network AI, voice synthesis or personal data. Guide hints use curated stories and Arabic Adventure. Authored gestures and lightweight props are examples, not contact IK or full cloth simulation. Preserve all old game flows and reduced-motion/visibility pause. Use tools/kamil.py, tools/maryam.py and tools/noor.py for Blender exports; legacy generate_assets.py cannot overwrite them. See art/ecosystem/README.md, art/ecosystem/index.html and docs/06-OPERATIONS/COMPANION_PLAYTEST_V096.md. Run bun run assets:verify, bun run test, bun run build, bun run pwa:verify, bun run world:verify, bun run preview:html and bun run art:verify. P23 stays open for hardware, offline and qualified review.

Use the Bun package manager and single `bun.lock`; use `bun run test` to execute Vitest, not `bun test`. Keep Node.js for tooling. The app is now prototype v0.9.8. First priority: P23 V0.9 actual-device, offline and beta gate; then P21 adult companion/export actual-device and privacy QA; retain P19 Arabic learning/qualified content, P17 personalization, P16 quest and P14 exploration verification.

## Prompt A — baseline builder (Codex or Claude Code)
```text
You are the builder for Little Muslim World. Work in the existing repository.
Read AGENTS.md, CLAUDE.md, README.md, docs/README.md and the canonical product,
GDD, architecture, child-safety, QA and tasks documents linked there.
Use Bun as the only package manager; respect packageManager in package.json.
Inspect actual source before planning. Run bun install --frozen-lockfile, bun run build, bun run test, bun run assets:verify and bun run world:verify
if not already run for this checkout. Report actual results, dependencies,
verified risks, and any limits of your environment.
Do not edit gameplay, add features, install paid services or deploy yet.
Recommend the single highest priority bounded task for V0.9 from
docs/06-OPERATIONS/TASKS.md, with acceptance criteria and a 2–3 hour plan.
Distinguish physical-device testing needed from tests you actually ran.
Wait for founder approval before implementing.
```

## Prompt B — implementation (after approval)
```text
Implement only the founder-approved task ID [TASK ID].
Use the acceptance criteria from docs/06-OPERATIONS/TASKS.md and the
agreed task plan. Preserve child safety, localization, guest save,
keyboard/touch alternatives and fallback behavior. Work on existing source.
Run bun run build and bun run test, plus targeted checks where available.
Update the task board and QA evidence. List changed files, tests/limitations,
and the next recommended step. Do not deploy or activate paid services.
```

## Prompt C — independent reviewer (use a different coding agent)
```text
Review the current repository and recent changes independently.
Read AGENTS.md, CLAUDE.md, docs/QA_REPORT.md and the approved task.
Inspect actual source and run available checks. Focus on correctness, mobile
behavior, WebGL/fallback, accessibility, data integrity, security and child
safety. Report P0/P1/P2/P3 findings with file/line, evidence, impact, fix
recommendation and verification. Distinguish verified defects from risks.
Do not make code changes in this initial review. Wait for founder approval.
```

Read MASTER_PROMPT.md for the full product context. Do not request all ten mini-games in a single implementation session.

## Next: P23 actual-device and supervised beta readiness
Read PWA_OFFLINE_V09.md, DEVICE_PLAYTEST_V09.md, PRIVATE_BETA_RAMADAN_2027.md, QA_REPORT.md. Inspect offline.tsx, games.tsx, main.tsx, styles.css, state.ts, scripts/build-pwa.mjs and pwa-worker.mjs. Verify cold start online, parent-triggered cache, offline reload and four activities on actual iPhone/Android/iPad/laptop, interrupted install, update without mixed builds, blocked storage, standalone, relaxed/timed Dash, keyboard/focus, reduced motion, bilingual UI, qualified educational and safety/privacy review. Run bun install --frozen-lockfile, bun run build, bun run test, bun run assets:verify, bun run world:verify, bun run pwa:verify, bun run preview:html. Use real measurements, distinguish simulated and physical devices. Fix one approved blocker; no child data, accounts, tracking, new game, payments, recruitment or public deployment.
