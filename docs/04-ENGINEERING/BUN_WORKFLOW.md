# Bun workflow — v0.9 Bun Edition

## Toolchain contract
- Package manager: Bun. Validated version 1.5.0, specified in package.json as packageManager.
- Node.js remains available for Node-oriented tooling and local HTTP preview. Tested Node 24.24.0 in the build environment.
- Prototype v0.9 extends the prior Bun migration with unchanged dependency ranges and lockfile. Gameplay and rendering code are enhanced.
- Canonical lockfile: bun.lock. Historical npm documents are archival; do not regenerate a second lockfile.

## Clean install, run, check
From the project root:
```sh
bun --version
node --version
bun install --frozen-lockfile
bun run dev
```
Build and run Vitest:
```sh
bun run build
bun run test
```
Do not type `bun test` for this project: native Bun test runner is separate from Vitest. Do not force `bun run --bun` unless runtime compatibility is specifically investigated and approved. Scripts use the package tooling's normal runtime.
To add or remove an approved dependency:
```sh
bun add <package>
bun remove <package>
```
Review both package.json and bun.lock, rerun the build and test scripts, and commit the changes. No new dependency was needed for prototype v0.9; bun.lock remains unchanged from V0.8.

## Prebuilt / network testing
`node serve.mjs` serves the bundled production build at http://127.0.0.1:4173 without installing dependencies. A standalone HTML copy is included in preview/. Regenerate it with bun run preview:html. For device checks use a private Wi-Fi network and explicitly opt into LAN mode via `bun run dev --host 0.0.0.0`. No public port forwarding or deployment.

## Migration principle
This distribution was converted from the earlier npm-based release using Bun's lockfile migration. The earlier archive remains available separately. Bun's current lockfile is committed; do not create a package-lock.json. Use verified versions and registry settings; never disable TLS validation or approve unknown install scripts. If installation or an individual script fails, report the exact evidence and fix only the needed dependency/tooling issue.

References: https://bun.com/docs/installation ; https://bun.com/docs/pm/lockfile ; https://bun.com/docs/runtime

## V0.9 update
V0.9 build includes deterministic generated service worker. After build run bun run pwa:verify and bun run preview:html; production root HTTPS/localhost required.

## V0.9.8
Dependencies and bun.lock unchanged. After normal build and preview, run bun run creator:preview and bun run creator:verify for the separately generated sample-only HTML.
