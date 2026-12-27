# QA report — Prototype V0.4 Interactive World & Exploration, Bun Edition
Date: 2026-12-27 (Jakarta). Original V0.3 QA preserved in history/QA_REPORT_V03.md.
## Executed
| Check | Result |
|---|---|
| bun install --frozen-lockfile (Bun 1.5.0, Node 24.24.0) | PASS; 77 installed, existing bun.lock byte-identical to V0.3 |
| bun run build (tsc strict + Vite) | PASS; Vite gives existing large Three.js chunk advisory (~750 kB minified, ~195 kB gzip), not error |
| bun run test (Vitest) | PASS, 31/31 (18 retained + 13 navigation tests) |
| bun run assets:verify | PASS, all six V0.3 GLBs parsed, rig/morph clips and deformation verified on CPU |
| bun run world:verify | PASS, both GLBs parsed on CPU, self-contained, palette, 8 primitives each, obstacle nodes bounds match layout within .07 units, Eco budget |
| Blender 4.3.2 generator | PASS, both GLBs and editable village.blend; actual 1152×864 64-sample render inspected |
| bun run preview:html + node --check | PASS; all 8 GLBs and 4 WebPs byte-identical in standalone and production dist |
| node serve.mjs | PASS; local HTTP GET every production asset byte-identical and GLB MIME |
| Desktop browser (1363×936, Chrome cloud, Eco selected, 2D fallback) | PASS smoke: legacy 39 stars/ID/Maryam retained; new Explore entry, map, no horizontal overflow; Noor route & dialogue, route to kitchen, Chef entry and Back exact same rendered player position, reset home, keyboard Up and mouse-held D-pad right both changed position; settings opens/closes. |
## Metrics
Environment Detail 3,440,516 bytes, 45,848 triangles; Eco 829,644 bytes, 11,156 triangles; reduction 75.67% triangles and 75.89% bytes. Eight mesh primitives each; these are model-only metrics, not runtime draw calls or FPS. See WORLD_METRICS_V04.json. 
## Known limits
- Cloud browser lacked usable WebGL2; V0.4 live 3D follow-camera, GLB character/environment rendering, WebGL context loss, runtime GPU FPS and mobile touch/rotate not exercised. Real-device Android, iPad/iPhone Safari, laptop GPU and responsive narrow screen tests remain pending (P14). 
- Browser smoke used Back from Chef, not a full new Chef completion. Reward logic retained and prior logic tests passed. The cloud-browser route took longer than a 9-second locator wait once; subsequently arrived and interaction succeeded. Do not infer physical-device movement rate from that environment.
- Source deliberately uses simple circle-versus-axis-aligned obstacle bounds, nonblocking NPCs/decorations, no rigid-body physics, no pathfinding around moving actors, no vertical terrain/indoor interiors. Camera follows, not free orbit. Position is session-only and resets on page reload; existing v1 rewards/settings remain persisted.
- Original V0.3 hub art remains separate from V0.4 exploratory environment; 2D map is schematic rather than exact render. User must explicitly choose Explore.
- Educational translations/religious-cultural content need qualified human review. No public deployment, user accounts, ads, chat, analytics, purchases, backend or external asset fetches. Prototype is not ready for public release.
