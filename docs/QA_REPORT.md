# QA report — Prototype V0.7 Bun Edition
Date: 27 December 2026. Original V0.6 source/archive retained; this report describes V0.7. Educational prototype only; not public-release certification.

## Executed checks
| Check | Evidence |
|---|---|
| Bun 1.5.0, Node v24.24.0 | Actual version commands |
| bun install --frozen-lockfile | Passed; no dependency changes |
| bun run build | TypeScript strict check and Vite 6.4.6 passed after final CSS namespace fix |
| bun run test | 5 files, 104/104 tests passed: logic 18, navigation 13, quests 21, progression 24, learning 28 |
| bun run assets:verify | 6 character GLBs, rig, clips, morphs and mixer CPU checks passed |
| bun run world:verify | 2 village GLBs and environment CPU verification passed |
| bun run preview:html | Passed after final CSS fix; 11,695,550 bytes |
| Offline preview structure | All 8 GLBs, 4 WebPs and Noto Naskh Arabic TTF embedded byte-identically; font license included; JS node --check passed |
| Production server | node serve.mjs; HTTP index bytes matched dist, font bytes matched dist with Content-Type font/ttf |
| Dependency lock | bun.lock byte-identical to V0.6 |

Build warning retained: Three.js bundle 749.83 kB minified / 194.70 kB gzip; Vite warns above 500 kB. No GPU FPS inference from CPU validation.

## Manual browser test
Production site in cloud desktop Chrome, viewport 1363×936, illustrated fallback (no WebGL2). Existing V0.6 fixture: 39 stars, Maryam, ID, 3 activities, 1 story stamp, NW olive tree and rose pin. Observed:
- V0.6 fixture survives upgrade; initial 3/4 games, 4/11 discoveries, 0/28 letters. Seven groups rendered with local Arabic glyphs and readable names.
- ID 5–7 two-choice visual practice. Wrong Ba for Alif prompted retry without reducing stars. Correct Alif saved; reload resumed at Ba. Finished group 1 with Ba/Ta/Tsa. 4/28, 1/7, letter pack and Reading Nook awarded.
- Inventory 14/28 with seed save, Letters filter opens group study cards. EN 8–12 four choices, hidden visual target then hint, replay without extra reward. Journey 5/11 discoveries and 7/11 badges with fixture; hub 4/4 games and 4/28 letters. Pojok Baca selected and placed NE free; NW tree and rose pin preserved; map marker visible.
- Final compact lesson UI initially collided with existing map-mode CSS; renamed Arabic map class, rebuilt and rechecked. Group 2 opened; four-choice question at 1363×936 displayed all answers (answer grid bottom 905px; no horizontal overflow). Correct Jim advanced saved total 5/28; next button focused. 
- All 28 catalogue IDs and 7 group completions covered by unit tests; manual browser session did not play through all 28. Standalone generated/byte-checked and JS syntax-checked; separate file:// interaction on real devices not verified.

## Remaining release blockers
- Physical iPhone/Android/iPad/laptop, portrait/landscape, touch/keyboard, screen reader, font across devices, actual WebGL2 ornaments/attachments, FPS and resource tests, context loss, full prior-game regression and supervised family usability.
- Qualified Arabic educator and Islamic pedagogical reviewer: check glyphs, EN/ID written labels, story content and age appropriateness. This does not assess pronunciation or reading proficiency. No audio, harakat, connected forms, words or recitation in this version.
- No public deployment, account, monetization, tracking or parent export. Future parent dashboard requires separate approval. P19/earlier gates open.
