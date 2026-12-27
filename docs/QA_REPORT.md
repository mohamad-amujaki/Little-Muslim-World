# QA report — Prototype V0.3 Bun Edition
Date: 27 December 2026. This increment adds original rigged GLB actors, facial morphs, LOD, a studio and performance instrumentation; existing three game rules, privacy and local save remain unchanged.
## Actual checks completed
- Blender 4.3.2 generated 6 GLB files and 3 editable .blend files, plus original detail model Cycles render portraits. Visual review of all 3 portraits performed. Material colors batched into vertex palette: exactly 2 primitives, body + face, per asset. No external models/textures.
- Clean Bun 1.5.0 frozen install: 77 applicable packages, no changes to bun.lock. Node 24.24.0 for tools. bun.lock SHA-256 unchanged from V0.2.
- bun run test: 18/18 PASS (13 previous + 5 rig-control logic tests).
- bun run assets:verify: 6/6 PASS actual Three.js GLTFLoader.parseAsync: binary header, no external asset URIs, color/skin attributes, weights normalized/blended, joint count, clip names, real vertex deformation, morph deltas, independent skeleton/morph instances, ground pivot, budget, Eco reduction. Wave hand rises 0.69 scene units for both avatars; Noor Star rises 0.078. Not a GPU render or FPS test. Exact metrics in ASSET_METRICS_V03.json.
- bun run build: PASS (strict TypeScript + Vite 6.4.6). Known Vite warning for Three.js chunk >500KB; non-blocking.
- bun run preview:html: PASS, inline embedded 6 GLB + 3 render WebP + village illustration; no separate asset URLs.
## Asset metrics
| Actor | Detail triangles | Eco triangles | Reduction | Bones | Primitive count |
|---|---:|---:|---:|---:|---:|
| Zayd | 20,808 | 11,396 | 45.2% | 17 | 2 |
| Maryam | 18,938 | 10,838 | 42.8% | 17 | 2 |
| Noor | 2,668 | 1,588 | 40.5% | 2 | 2 |
GLB Detail total 1,824,576 bytes; Eco total 1,100,444 bytes. Triangle counts are model-only, not full village or measured FPS. Two model primitives exclude additional shadow passes. Real render memory not measured.
## Actual browser smoke
Cloud Chrome 1363×936: existing local V0.2 progress (39 stars, three explored, Indonesian, Maryam) remained present. Hub loaded, Studio opened; Zayd, Noor, and Maryam renders visible, all <img> loaded; selecting Maryam returned to hub with correct selection. No horizontal overflow. Browser did not initialize WebGL2: illustrated village and studio rendered actual-model stills, live controls disabled with explanation. Observed crop in portrait view, CSS changed to contain full image; final CSS rebuilt; mobile and final visual confirmation pending. Previous V0.2 gameplay smoke archived; V0.3 full three-game end-to-end completion not repeated. Unit logic preserved.
## Verification gaps
No actual GPU WebGL animation visual/playtest or physical-device FPS, memory, battery, mobile/landscape viewport test. CPU loader checks and Blender still render are not substitute. No fully retopologized artist-certified mesh, IK facial rig, lip-sync, cloth simulation or commercial production qualification. V0.2 village remains procedural; actual GLB Premier assets focused on characters. No paid service, public deployment, data collection or payments. Run DEVICE_PLAYTEST_V03.md on devices, ?perf=1 debug HUD; education/religious, privacy/legal and accessibility review remain pending.

Final production HTTP smoke: local index, 4 bundled JS/CSS assets, all six GLBs (correct glTF MIME), 3 portraits and original village WebP returned HTTP 200. Final standalone inline JS passed node --check and embedded six GLB and four WebP data URLs matched exact source bytes. Standalone file:// browser execution not separately tested. Final CSS/build, 18 unit tests and 6 GLB integration validations completed again. No device FPS claim.
