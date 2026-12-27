# Unified Development Starter Kit — validation

Application version remains v0.1 (no gameplay changes). This is a portable unified development package, not a public release.

## Input reconciliation
- Combined original Prototype V0.1 ZIP and Founder Starter Kit ZIP into one root folder.
- All 19 original prototype source/build/asset/lockfile/server/QA files checked byte-for-byte; all identical after production build.
- 15 founder topic documents preserved byte-for-byte. Architecture deployment text updated to accurately describe local preview and prior failed hosting; duplicate identical AGENTS/CLAUDE files consolidated to canonical root pair with explicit links and constraints. Both original READMEs retained as historical references.
- Added root readme, documentation index, agent setup, starter prompts, .gitignore and this validation report.
- Development command now defaults to localhost (127.0.0.1); explicit LAN testing is optional. No application source or dependencies changed.
- Included the previously created standalone HTML demo under preview/ for convenience. No passwords, keys, node_modules, or Git remote metadata are included.

## Checks performed in the unified checkout
- Offline locked installation (`npm ci --offline --no-audit --no-fund`): passed, using available npm cache. Node v24.24.0 / npm v11.21.3.
- `npm run build`: passed including TypeScript check. Vite 6.4.6 rebuilt identical production assets. Vite warns about a 703 KB minified Three.js chunk (181 KB gzip); future mobile performance work remains.
- `npm test`: 6/6 tests passed, Vitest 3.2.7.
- `node --check serve.mjs`: passed.
- Started `node serve.mjs` on 127.0.0.1:4173; served index, four linked JS/CSS assets and fallback village WebP, all HTTP 200. Stopped after test.
- Checked documentation links and preservation of standalone demo.
- Source ZIP SHA-256: 5dd3f98a83e8cfaec51c1d44a52b3e978f9a7165176f1c74da6aedfdf75f3d4a
- Founder ZIP SHA-256: 61999073d95c115ce2ce861e1133dcf3a0447df87115f1c85ccb582ee1a6e47e

## Limitations
No new gameplay browser, actual 3D rendering or real-device tests were performed in this packaging turn. Previous testing and its limitations are documented in QA_REPORT.md. The previously generated standalone HTML was verified byte-identical, not rebuilt. Content review, child privacy assessment, WebGL2, FPS, touch/iOS/Android checks, and hosting remain follow-up items. No public deployment or paid service activated.
