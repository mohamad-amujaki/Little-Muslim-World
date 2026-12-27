# V0.9 — PWA and offline architecture
## Supported paths
- Production web build: serve **dist/** from the root of a dedicated localhost or HTTPS origin. This build registers the service worker only after an adult chooses Prepare offline files in Parent dashboard → Install & offline. First preparation requires connection and available disk. Never represent installation alone as proof of offline play.
- Standalone HTML: game + images + 8 GLBs + Arabic font embedded; no service worker, no manifest installation, no network assets. Direct file support and local save behavior depend on browser. Dev server does not register a worker (use separate origin from a previously installed PWA).
- Manifest: standalone display, icon 192/512 plus maskable, scope/start /; dedicated origin necessary. No install Nag in child screens. Native prompt only if browser offers it, otherwise instructions.
## Build and cache contract
```sh
bun install --frozen-lockfile
bun run build
bun run test
bun run assets:verify
bun run world:verify
bun run pwa:verify
bun run preview:html
node serve.mjs
```
Vite emits production assets; scripts/build-pwa.mjs hashes every shell file and worker template to a deterministic revision. Every precache request has SHA-256 integrity; a failed install removes the attempted version cache. No skipWaiting: keep old clients coherent, activate later, remove only lmw-offline-* old caches. Exact same-origin GET allowlist only, cache-first, navigation / and /index.html (including perf query); if missing, fetch with matching integrity. No player information, runtime caching, outbound destinations, or API. Status checks each expected asset inside actual controlling worker; repair missing assets on adult request, integrity protected. sw.js and pwa-meta.json excluded from hashed cache to avoid self-hash. No automatic activation/reload; close all tabs and reopen online to update. Cache can be evicted; check offline before travelling.
Local save key remains lmw-save-v1; progress is in localStorage, not in Cache Storage. Neither layer is a backup. No data sync. Adult dashboard warns if storage writes fail.
## Hosting constraints
Local demo server binds loopback only; no public host configured. Serve proper MIME for JS, webmanifest, GLB, font; HTML and sw.js revalidate. Deploy only when explicitly approved to dedicated HTTPS origin, behind approved access controls if private. Serve security headers equivalent to serve.mjs; consider host auth interactions with protected cache. Offline content can remain on a previously authorized device; do not promise private content revocation through PWA. Don't cache private per-user responses. No secrets/identifiers in static assets. Local adult prompt is not authentication. No claim of regulatory compliance.
## Recovery
1. If preparation fails, reconnect, check host root HTTPS and browser support, allow storage, press Prepare again.
2. If ready, reload with airplane mode / DevTools offline on actual device. All games and local artwork should open. If missing, reconnect; check again. If worker update waiting, close all tabs/install windows then reopen online.
3. If necessary clear only this site's data with adult approval; this may delete progress. Do not clear existing saves or other origin caches automatically.
