# QA report — Unified Development Starter Kit v0.2 (Bun Edition)
Application gameplay remains prototype v0.1. This report records actual migration checks; it does not assert a new gameplay release or public hosting.

## Executed in Bun Edition
- `bun --version`: 1.5.0 (build revision 9749a871a); Node.js v24.24.0.
- `bun pm migrate`: successfully generated bun.lock from the original package-lock.json. Verified 128 exact package identities (name@version) and integrity hashes: no missing, extra, or changed identities/hashes.
- Clean `bun install --frozen-lockfile`: PASS, 77 applicable packages installed for Linux x86_64. Original lockfile removed from the distribution after successful migration; one canonical lockfile remains.
- `bun install`: PASS; 77 installs checked, no changes. Lockfile SHA-256 unchanged before/after.
- `bun run build`: PASS, strict TypeScript check and Vite 6.4.6 build with 52 transformed modules. Output assets identical to previous unified package.
- `bun run test`: PASS, Vitest 3.2.7, 1 test file, 6/6 tests, including storage validation, lane and reward logic, age-specific recipe.
- `node --check serve.mjs`: PASS.
- `bun run dev --port 4185 --strictPort`: starting the Vite dev server and requesting the HTML, transformed main source, seven module imports and local village illustration all returned HTTP 200. A first smoke check interrupted the esbuild service during forced shutdown; repeated check verified resources and clean console before deliberate SIGINT shutdown. This is HTTP smoke, not gameplay testing.
- Production `node serve.mjs`: HTML, four linked assets, and fallback WebP returned HTTP 200; local server then stopped.
- Vite still warns about a large Three.js chunk: ~703 KB minified (~181 KB gzip). This known non-blocking warning is recorded for future mobile profiling.

## Historical gameplay verification
The earlier npm-based prototype completed browser smoke checks using 2D fallback for hub, Chef, Dash, Garden, reward, pause/resume, age settings, localization and persistence. See [archived original QA](history/QA_REPORT_V0.1_NPM.md). The game source, bundled fallback graphic and production output are unchanged. The standalone HTML demo is unchanged as well.

## Not executed in this migration
No new WebGL2 gameplay render, physical iPhone/iPad/Android/Windows/macOS test, full accessibility audit, religious/education review, privacy/legal audit, or hosting deployment. Device performance remains unmeasured. The product is still prototype v0.1: no new PWA, audio, share card, account, payment, cloud sync or 10-game expansion. Not ready for unrestricted public release. Use private local testing.
