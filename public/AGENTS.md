# AGENTS.md — canonical repository instructions

This is Little Muslim World: Ramadan Adventures, original educational browser game prototype v0.2 for ages 5–12. Work on existing code, do not create a separate app. Scope: play, learning and social impact; solo founder with AI; budget IDR 1–5 million; EN/ID; browser-first and privacy-first.

## Read before changes
- `README.md` and `docs/README.md` (entry points)
- `docs/01-PRODUCT/PRODUCT_REQUIREMENTS.md`
- `docs/02-GAME-DESIGN/GDD.md`
- `docs/03-CREATIVE/ART_DIRECTION.md`
- `docs/04-ENGINEERING/ARCHITECTURE.md` and `docs/04-ENGINEERING/BUN_WORKFLOW.md`
- `docs/06-OPERATIONS/CHILD_SAFETY.md`
- `docs/06-OPERATIONS/TASKS.md`
- `docs/QA_REPORT.md` and `docs/UNIFIED_KIT_VALIDATION.md` (baseline and verification boundaries)

## Development contract — Bun Edition v0.2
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
- The application is now v0.2; the prior Bun migration kit retained v0.1 gameplay. `docs/history/` contains historical npm-based evidence, not active engineering commands. Do not replay old setup steps.

## First assignment
Use `docs/05-PROMPTS/START_HERE.md`. Baseline evaluation first, one accepted bounded task next. Prefer actual-device P01/P04 and remaining WebGL performance verification of P05, and record device testing limitations transparently.
