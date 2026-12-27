# Unified Development Starter Kit v0.2 (Bun Edition) — validation

## Scope
This is a versioned copy of the unified starter kit. Original npm edition is preserved separately. Application source and gameplay version remain v0.1.
- Migrated the canonical package manager with Bun 1.5.0 and added `packageManager: "bun@1.5.0"` to package.json.
- Generated and verified `bun.lock`; removed obsolete package-lock.json from the new archive. No package dependency ranges changed and the full 128 locked identities/integrity hashes match.
- Updated root README, AGENTS.md, CLAUDE.md, active engineering documentation, agent setup, master prompt, sprint prompts, start prompts, and QA prompts. Added Bun workflow guide. Retained all non-toolchain product/GDD/creative/operations/asset documents. Older npm documentation was moved to docs/history/ with clear archival designation.
- Preserved existing game source, public assets, production build and standalone preview; no gameplay changes. No Bun executable, node_modules, credentials, or Git metadata included.
- Node.js remains available for standard package scripts and preview; no change to Vitest testing framework.

## Evidence
See [QA report](QA_REPORT.md) for executed commands, results and known limits.
- Original unified source ZIP SHA-256: 8984b174555e849b43440fe369c07f4406c9bcc970ea1ebfd4e955671b998aa4
- Migrated bun.lock SHA-256: 66f27b221b771fa75a201cd02366cafdeb5342d9f1d386014e65bbb57f1ffc28
- Clean frozen install: passed.
- Standard install: passed, unchanged bun.lock.
- Build: passed, TypeScript strict and Vite 6.4.6.
- Unit tests: passed 6/6 via bun run test / Vitest 3.2.7.
- Vite development and production preview HTTP smoke: passed.
- Archive integrity, current documentation links and game source/dist/preview byte equivalence verified.

## Limitations
This is not a new gameplay version and not an independently verified legal or education release. Tests were executed on the Linux host only. WebGL and real-device tests remain open. No public or paid services activated.
