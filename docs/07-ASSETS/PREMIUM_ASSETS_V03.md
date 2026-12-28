## Kamil and Maryam • v0.9.5

A02, A04, A05 and A06 are implemented in the prototype. Preserve all seven face morphs and the reduced motion setting. Review src/kamil-face.ts, src/kamil-motion.ts, src/lighting.ts, src/studio.tsx and art/kamil/index.html. Preserve studio lighting comparison, shortest-arc avatar turn and reduced motion. Start with `art/kamil/README.md` and `art/kamil/concept.png` from the root. Kamil and Maryam each use 37 joints, including two per digit, and seven facial morphs. Noor retains 2 joints. Maryam uses independent facial timing, a sculpted lavender hijab, peach dress and reduced motion compatibility. Retain the zayd ID, save compatibility and both GLB URLs. Use tools/kamil.py for Kamil and tools/maryam.py for Maryam. Read art/maryam/README.md, inspect art/maryam/index.html, and run bun run maryam:render or friends:render for asset review. Legacy tools/generate_assets.py only regenerates Noor. Run bun run assets:verify, bun run test, bun run build, bun run pwa:verify, bun run world:verify, bun run preview:html and bun run art:verify. P23 real-device validation remains open. Earlier instructions for A02 or the 17-joint Kamil rig are historical.

---

# Premium 3D asset pipeline — V0.3
## Deliverables
- public/models/zayd-detail.glb, zayd-eco.glb; maryam-detail.glb, maryam-eco.glb; noor-detail.glb, noor-eco.glb.
- models/zayd.blend, maryam.blend, noor.blend: original editable detail masters.
- tools/generate_assets.py: reproducible procedural authoring in Blender 4.3.2, original shapes, vertex colors and animation. No external model, textures or audio. All dimensions local and ground-rooted. Model front +Z in glTF, +Y up.
- public/portraits: WebP from actual detail Blender meshes (not an illustration). V0.2 village illustration remains its own fallback.
## Rig contract
Historical V0.3 baseline before redesign: Kamil and Maryam: 17 deform joints (root, pelvis, chest, neck, head, bilateral upper arm, forearm, hand, upper leg, shin, foot). Sleeve/knee transitions blend two weights; other components rigid-weight to an appropriate bone. Noor: Root + Star. Bone names sanitized by GLTFLoader; inspect runtime names for retargeting. Each character has named Idle / Walk / Wave looping NLA actions at 24 FPS; Noor Walk is a floating hop. Kamil/Maryam Wave is a raised arm gesture.
Facial mesh has actual vertex morphs Blink / Smile / Surprise. Neutral = 0. Automatic facial weights driven in app, studio select manually. Reduced motion freezes body but allows explicit expression. Not phoneme lip-sync, muscle simulation, IK controls, cloth simulation or artist-retopologized character rig.
## Render budgets
One body mesh and one facial mesh, each single vertex-color material; two glTF primitives per actor before shadow passes. See ASSET_METRICS_V03.json for exact result of real loader checks.
Eco uses reduced topology, no shadows or AA and DPR≤1, approximated 24Hz animation updates; Detail DPR≤1.5 with shadows. Auto selects Eco below 820px viewport width. Fallback retains V0.2 procedural characters on asset load failure; if WebGL unavailable/context lost, scene-level fallback.
## Regenerate
From project root with Blender 4.3+ on PATH (no installation needed for game development):
  blender -b -t 6 --python tools/generate_assets.py -- --out . --render
This generates GLBs and .blend files, and render PNGs in public/portraits. Convert PNG portraits with ImageMagick, e.g. magick public/portraits/zayd.png -quality 88 public/portraits/zayd.webp (repeat for Maryam/Noor, then move PNGs outside public). Use --only zayd for a bounded regeneration; omit --render for export only. In Blender, select rig in Pose Mode; all NLA tracks are muted in source to show rest pose. Unmute exactly one track for preview or edit the named action in Action Editor. Edit face shape keys on Face mesh. Preserve skin, exact names, normalized weights, grounding, and two draw-primitive budget. Re-export, run bun run assets:verify, bun run build, bun run test, bun run preview:html. Do not commit unused PNG textures or Blender backup files.
## Originality and limitations
Original models made for this prototype; no downloaded model or texture, no copyrighted music. No legal/IP clearance claim; founder must review assets before commercial release. Skinning is validated on CPU with Three.js and shape targets; full visual animation clipping, deformation quality and mobile FPS pending actual WebGL devices. Existing village architecture remains procedural; upgrade village GLB separately only when approved.
