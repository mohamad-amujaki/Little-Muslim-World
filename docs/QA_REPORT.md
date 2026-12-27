# QA report — Prototype V0.8 Bun Edition
Date: 28 December 2026. Original V0.7 archive untouched. Educational private prototype; this is not a release certification.

## Executed checks
| Check | Evidence |
|---|---|
| Bun 1.5.0, Node v24.24.0 | Bun version command and existing Node 24 tooling |
| bun install --frozen-lockfile | Passed, 77 packages installed; dependency ranges unchanged |
| bun run build | Strict TypeScript and Vite 6.4.6 final build passed |
| bun run test | 6 test files, 132/132 passed: logic 18, navigation 13, quests 21, progression 24, learning 28, family 28 |
| bun run assets:verify | Six character GLBs passed CPU parse, skeletal/clip/morph checks |
| bun run world:verify | Both environment GLBs passed CPU parse, collision footprint and LOD budget |
| bun run preview:html | Final build passed; 11,731,815 bytes; common village image embedded once |
| HTML structure | 8 GLB, 4 WebP, Noto Naskh Arabic TTF byte-identical in standalone and dist; OFL notice present; Node syntax check passed |
| node serve.mjs | Final production index HTTP bytes match dist; font bytes match and MIME font/ttf |
| Lockfile | byte-identical to V0.7 |

Vite chunk-size warning remains: Three.js 749.83 kB minified / 194.70 kB gzip. CPU validation is not a GPU FPS benchmark.

## Browser scenarios actually exercised
Cloud Chrome desktop 1363×936, illustrated fallback; running dev source via Vite. Existing V0.7 device save: 39 stars, Maryam, 5/28 letters, 1/7 groups, 4/4 activities, 1/7 story, 5/11 discoveries, NW olive tree, NE books, rose badge. 
- Footer parent prompt, adult acknowledgement opens separate dashboard, clear local-only and non-authentication message. Initial inherited counts correct. EN and ID navigation. Parent report 7 groups / 28 individual letters / 5 practiced indicators / 4 games + 7 stories; 14/28 rewards, 7/11 badges, 1/7 letter packs in final standalone. No horizontal overflow measured on desktop.
- Six family activity cards. Marked sample first activity, switched to ID, refreshed, re-entered adult prompt; mark persisted. Undid sample. Tests confirm no reward effect, idempotent change, reset, invalid input and storage unavailable.
- Moon/Ramadan, garden/kindness and peach/peace combinations rendered, actual PNG natural dimensions 1200×900; selected fictional avatar and rose accent, tree and books stickers. Initial data-URL download event timed out; changed to Canvas PNG Blob and local object URL. Retested: no download link before checkbox; review exposes exact matching preview Blob and fixed download filename; actual browser download event and file path returned. Changing theme removed preview, acknowledgement and download; regenerated preview with review unchecked. No external posting or sharing action.
- Final standalone HTML served temporarily as a static local file over HTTP: confirmed title V0.8, single inline script, village image data URI, no module script. Parent report displayed correct counts and all 28 letters; PNG via embedded assets generated at 1200×900; reviewed and actual download event/file created. Test-only copy removed before packaging. Direct file:// and phone/tablet handling not tested.
- Unit tests cover complete report, canonical family IDs, prior-save migration, full learning/reward totals, malformed inputs and cosmetic-only export whitelist; human QA not exhaustive across every game, every frame/greeting combination, or all accessibility modes.

## Release blockers and limitations
- Physical iPhone/Android/iPad/laptop: portrait/landscape, touch, keyboard, AT, browser file handling and save-image fallback, graphics actual GPU, PWA/offline/file:// and full end-to-end prior-game regression. No real-device test claimed.
- Qualified educators/Arabic/Islamic review (all content, labels, translations and family activities), child-safety/privacy/legal review, supervised private pilot. No legal compliance/verified consent claim.
- Adult prompt and review checkbox are not real authentication or a guarantee against a child taking a screenshot or using context menu. Card illustrates cosmetic choices and not exact 3D scene; cosmetics may indirectly reflect unlocks. No explicit learning/identity or family log in image, no upload/automatic posting. No monetization, child accounts, tracking or public deployment.
