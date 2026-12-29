# Bun workflow — v0.10.2 Bun Edition

V0.10.3 Cloud Edition: [private Worker/D1/Access runbook](CREATOR_STUDIO_CLOUD_V0103.md). Game hosting unchanged; run `bun run creator:cloud:verify` after build and keep remote resources protected.

After build and standalone preview, run `bun run dash:art:verify` to check original GLB bounds/byte budget, hash and embed. Rebuild it only when editing its source (`bun run dash:lantern:build`). No dependencies or lock changes.

After `bun run build`, run `bun run performance:verify`. This checks the static/dynamic graph, actual JS sizes and PWA integrity. No new dependencies or lockfile changes. Standalone HTML intentionally inlines all modules and assets and is not a network-loading benchmark.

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

## V0.9.9
Run bun run creator:admin (local terminal), creator:admin:verify (HTTP integration), creator:pro:preview (fictional sample). Bun lock unchanged. Preserve Cloudflare static-only config, no deploy.

## V0.10.0 checks
Run bun install --frozen-lockfile, bun run test, bun run build, bun run pwa:verify, bun run creator:admin:verify, bun run creator:admin:browser:verify, bun run creator:pro:preview, bun run preview:html, bun run creator:preview, bun run creator:verify, bun run assets:verify, bun run world:verify and bun run art:verify. Use bun run creator:admin:browser on actual founder browser separately; its HTTP verification does not prove native browser.
