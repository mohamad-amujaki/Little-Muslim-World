# QA report — Prototype V0.6 Gamification, Progression & Village Personalization, Bun Edition
Date: 2026-12-27 (Jakarta). Prior V0.5 report preserved in docs/history/QA_REPORT_V05.md.
## Executed
| Check | Result |
|---|---|
| bun install --frozen-lockfile (Bun 1.5.0) | PASS; same dependencies and byte-identical bun.lock as V0.5 |
| bun run build (TypeScript strict + Vite) | PASS; original Three.js chunk advisory (~750 kB minified/195 kB gzip) |
| bun run test (Vitest) | PASS, 76/76: 18 logic + 13 navigation + 21 quest + 24 progression |
| bun run assets:verify | PASS; all 6 character GLBs CPU parse, rig/morph/clip checks |
| bun run world:verify | PASS; both environment GLBs CPU parse, collision footprint and LOD |
| bun run preview:html | PASS; generated standalone, inline JS syntax valid, 8 GLBs and 4 WebPs embedded byte-identically |
| node serve.mjs | PASS; every dist asset delivered byte-identically, GLB MIME correct |
| Desktop Chrome cloud 1363×936, illustrated fallback | PASS; V0.5 test save retained 39 stars, Maryam, 3/3 activities, 1/7 story stamp; 4/10 discoveries; starter and threshold items accessible, locked controls disabled. Place flower, move to NE (one copy), replace with lantern (flower returned), see lantern at NE in Explore, equip Maryam rose pin and Zayd mint satchel independently, inventory totals 10/20 (4/6 decor, 5/7 wardrobe, 1/7 keepsakes), all filter categories, Journey 5/8 badges, EN→ID, reload preserves both looks and placed lantern, remove free, original 39 stars unchanged. |
| Final build visual recheck | PASS desktop builder: corrected inherited map inset; 15px map-to-heading gap, no horizontal overflow. Inventory item opens builder with matching item preselected, placed olive tree and feedback in ID. |
## Boundaries
Cloud browser used 2D fallback; live WebGL2 rendering, skeletal accessory fit/clipping, ornament performance, context loss, mobile/tablet physical devices, touch/landscape and full E2E matrix remain open. GLB assets unchanged and passed CPU checks, not a measured FPS claim. Original accessory geometry is attached to Chest bone and has palette only (no recolouring skin or clothing). Builder uses fixed slots and map, not freeform construction; new ornaments display in Explore rather than the legacy hub diorama. Illustrated mode uses symbols, not live render. Save is browser-local; additive v1 fields can be dropped by older builds on same origin. No public release, external sharing, paid services, tracker, ad or account. Qualified bilingual education and Islamic-cultural review remains open.
