# V0.10.1 — Cross-Device Excellence & Performance Optimization (Bun Edition)

## Goal and scope
Keep the existing game, artwork, learning, progression and local-only Creator Studio. Make the first usable screen lighter on weak networks, keep 2D interaction during optional 3D module loading/failure, use appropriate render presets, preserve offline semantics. No dependency upgrade, GLB re-encoding, tracking, account, monetization or public deployment.

## Architecture
- The shell, onboarding, journal, Arabic Adventure, parent area, personalization and game logic stay in the entry graph. Five optional 3D modules: world (hub/garden), game-scenes (Dash/Chef), explore-scene, studio-scene and wardrobe-scene. React.lazy + module-local Suspense show the existing usable illustrated map/portrait/plate/lanes plus bilingual loading status. A module failure is contained and counted only under the existing adult-started recording policy. Existing SceneCanvas and actor-specific GPU/GLB fallback remain. A failed lazy import is cached for the tab lifetime; use Illustrated or reload after network recovery. No automatic reload.
- All game timers, scores, quest/navigation state, appearance selection and reward commits stay in their original feature components outside Suspense. R3F and Three are not in the initial static import graph. Explicit Illustrated never mounts optional 3D modules. The existing lightweight WebGL capability probe remains at app startup.
- Vite splits Three core, renderer and addons; R3F is separate. No JS chunk exceeds 500,000 bytes. A local build report in ignored .performance-local/report.json describes dependency edges, actual on-disk raw bytes and gzip level 9; it is not public. Performance gate checks no 3D in static HTML/graph, five distinct dynamic targets, budgets (550 kB raw / 180 kB gzip initial), and hashed offline inclusion of every JS chunk.
- Existing Eco/Detail assets keep stable URLs and SHA-256. Eco set 2,770,332 bytes vs Detail 5,389,692 bytes (48.6% fewer bytes if the full set is requested); loaders use the chosen LOD and visible actors, not a bulk preload. This is reuse of existing assets, not new GLB compression.

## Quality modes

| Mode | Default behavior |
|---|---|
| Auto | Eco at width below 820 px, coarse pointer through 1100 px, or coarse short landscape below 600 px. Otherwise Detail. Two warm-up and three consecutive active sub-27 FPS samples downshift to Eco once; no oscillation. |
| Eco | DPR cap 1, no shadows, lighter LOD, no forced upshift. |
| Detail | DPR cap 1.5, shadows and Detail LOD even on phone, no auto override. |
| Illustrated | Interactive 2D; 3D renderer modules not requested. |

The existing visibility, intersection, modal, reduced-motion and demand frameloop behavior remains. These are viewport heuristics, not device detection or hardware fingerprinting. Changing quality may load a different GLB; offline full cache includes both variants.

## Measured build artifacts
Same local source tree/toolchain (Bun 1.5.0, Vite 6.4.6), decimal kB, gzip level 9. These measure network payload, not TTI or FPS.

| Metric | V0.10.0 | V0.10.1 |
|---|---:|---:|
| Initial reachable JS raw | 1,387,131 B | 425,291 B |
| Initial reachable JS gzip | 394,490 B | 135,216 B |
| Largest JS chunk raw | 749,838 B | 412,032 B |
| Total JS raw | 1,387,131 B | 1,401,845 B |
| Total JS gzip | 394,490 B | 407,315 B |
| Full offline shell | 10,270,440 B / 25 files | 10,285,534 B / 36 files |

Initial raw down ~69.3%, gzip down ~65.7%, max chunk down ~45.1%. Total JS grows ~1.1% raw; full offline package grows ~0.15% because all optional files are retained for offline play. The standalone file embeds all code and art and is not a valid lazy-download benchmark. No real-device FPS, cold TTI, memory or battery numbers are claimed.

## Local checks

From project root, with Bun 1.5.0:
```sh
bun install --frozen-lockfile
bun run build
bun run test
bun run performance:verify
bun run preview:html
bun run creator:preview
bun run creator:pro:preview
bun run creator:verify
bun run pwa:verify
bun run assets:verify
bun run world:verify
bun run art:verify
bun run creator:admin:verify
bun run creator:admin:browser:verify
```

## Founder browser/device acceptance (not completed by automated checks)
Run `bun run dev` for gameplay smoke. For real network measurements use production build via `bunx vite preview --host 127.0.0.1` (or LAN/HTTPS setup on a trusted network); production offline testing requires localhost or HTTPS on the actual device. External devices cannot reach laptop's 127.0.0.1. Do not expose the founder admin to LAN. Run `bun run creator:admin` on the laptop exclusively; use separate local browser diagnostic per README.

Test clean private browser on Android Chrome (360×800), iPhone Safari (390×844), iPad Safari portrait/landscape, laptop Chrome/Safari/Firefox (1366×768). Device examples are targets, not observed test results.

- Network DevTools on a fresh production load, cache disabled: onboarding / Illustrated should request no Three/R3F module. Navigate to hub, Explore, Dash, Chef, studio and wardrobe under Auto; verify the relevant deferred code loads only on demand, illustrated interactions work during loading, and 3D appears afterward. Throttle to slow network; block one 3D chunk; confirm illustrated fallback, continue play, restore connection and reload. Check browser console.
- Settings: verify Auto on touch tablets; Eco, Detail, Illustrated manually; switch while playing and check score, quest, position, wardrobe and reward persist. Test reduced motion, hidden and returned tab, orientation, pinch/scroll, keyboard, touch and no clipped essential control. Confirm no duplicate reward.
- Measure ?perf on actual active 3D after warmup: record approximate FPS, draw calls, triangles and DPR as adult manual QA; capture time to usable onboarding/hub, loading interval and memory if supported. Target ≥30 FPS in Eco on supported devices, not a guarantee. Keep Illustrated fully playable on unsupported devices.
- Prepare offline explicitly from adult panel in production secure context. Wait for confirmed complete, then switch offline and reload; visit all lazy areas and both model LODs. Verify returning online/revision update and local save, no public admin.
- Creator: at 320/390 wide and 768/1024/laptop check rail buttons, forms, comparison/learning cards and locally scrolling tables. Use fictional data for testing. Verify native six-step browser diagnostic, then normal login. Check CSV review, import, logout and no changed real workspace.
- Physical-device QA, accessibility review, child safety/content review and actual browser regression must be signed off before a private beta. Do not mark the checklist completed based on SSR/unit/HTTP checks alone.

## Migration and known tradeoffs
Apply the patch on the exact V0.10.0 base including the previous login hotfix and intelligence patch. Use git apply --check first. No migration of saves, models, analytics counters or founder store. No fresh remote pull/push in this release. If patch conflict, stop and resolve with a coding agent rather than overwriting founder work.
