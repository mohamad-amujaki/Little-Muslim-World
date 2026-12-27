# QA report — Prototype V0.5 Quest System & Interactive Storytelling, Bun Edition
Date: 2026-12-27 (Jakarta). V0.4 results preserved in docs/history/QA_REPORT_V04.md.
## Executed
| Check | Result |
|---|---|
| bun install --frozen-lockfile (Bun 1.5.0) | PASS; no dependency changes |
| bun run build (tsc strict + Vite) | PASS; existing Three.js chunk advisory (~750 kB minified / 195 kB gzip) |
| bun run test (Vitest) | PASS, 52/52 (18 logic + 13 navigation + 21 quest tests) |
| bun run assets:verify | PASS, 6 character GLBs CPU parse, rig/morph/clip checks |
| bun run world:verify | PASS, 2 environment GLBs CPU parse and footprint/LOD validation |
| bun run preview:html | PASS, standalone generated; inline JS syntax valid and 8 GLB + 4 WebP byte-identical to production assets |
| node serve.mjs (local) | PASS, every production asset delivered byte-identically; GLB MIME correct |
| Browser desktop Chrome cloud 1363×936, 2D fallback | PASS: pre-existing 39 stars, Maryam, ID, 3 completed games retained; journal all seven chapters; choose option, scene 2 checkpoint; reload and continue; first story grants 1/7 stamp and keepsake; hide/show and marker in 2D exploration; journal Visit routes to Noor, NPC entry; EN language switch; replay alternate choices, no duplicate stamp; return position exact; no horizontal overflow in inspected passport and final journal; final journal English visual inspected with Noor artwork. |
## Boundaries
Physical phone/iPad/laptop GPU WebGL2, live 3D ornament appearance/performance, mobile portrait/landscape, context loss, and full game E2E remain open. Browser cloud used actual functional 2D map. GLB CPU checks do not measure GPU. UI model/reward props are original procedural geometry, not newly exported GLBs. Narrative is written, short, choice responses converge (not branching endings), no voiceover. Replay checkpoint is session-only; new completion checkpoints persisted. Prior key/schema additive, earlier builds on same origin could drop new fields. User data remains browser-local and no identity collected. No public deployment, external sharing, paid services, new accounts, ads, or tracking. Qualified human review of both languages/age/Islamic-cultural content remains open.
