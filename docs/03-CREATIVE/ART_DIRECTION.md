# V0.10.2 — Cozy Cinematic Ramadan Dash
Warm sandstone paving, turquoise enamel, ivory and amber collectible, terracotta planters and shaded market streets. Original small modular environments and readable 3-lane silhouette, no visual obstruction, no camera shake or strobing. Preserve premium actor models and reuse existing authored Run/Share/Cheer. Contact shade and grounded stance; no claimed material texture overhaul or new rig.

## Kamil and Maryam • v0.9.6

A07 is implemented in the prototype. Preserve stable zayd/maryam/noor asset URLs, the guest v1 save schema, both locales and illustrated fallback. Kamil and Maryam each retain 37 joints, 10 fingers and 7 facial morphs; both have eight authored rig clips (Idle, Walk, Wave, Run, Hop, Cheer, Share, Read). Noor uses seven joints (Root, Star, five weighted tips), seven facial morphs and five clips (Idle, Walk, Wave, Hop, Cheer). Review src/companion.ts, src/character-animation.ts, src/premium.tsx, src/explore.tsx, src/studio.tsx and src/story.tsx; the same deterministic, optional companion state runs in 3D and 2D, uses existing walkable/findRoute/follow and never changes saved rewards. No accounts, network AI, voice synthesis or personal data. Guide hints use curated stories and Arabic Adventure. Authored gestures and lightweight props are examples, not contact IK or full cloth simulation. Preserve all old game flows and reduced-motion/visibility pause. Use tools/kamil.py, tools/maryam.py and tools/noor.py for Blender exports; legacy generate_assets.py cannot overwrite them. See art/ecosystem/README.md, art/ecosystem/index.html and docs/06-OPERATIONS/COMPANION_PLAYTEST_V096.md. Run bun run assets:verify, bun run test, bun run build, bun run pwa:verify, bun run world:verify, bun run preview:html and bun run art:verify. P23 stays open for hardware, offline and qualified review.

---

# Creative bible

## v0.9.1 • Kamil, Maryam and Noor

Use the [art bible and reference board](../../art/README.md) for all new work. The master illustration defines the faces, clothing and mood. Use [the material palette](../../art/production/palette.json) for neutral base colors. Older design notes below describe past iterations. Existing runtime assets are preserved.

## Earlier iterations

Premium stylized 3D × cozy world × Islamic heritage × childhood wonder. Original tactile, matte toy/clay materials, rounded architecture, warm sun, soft shadows, orthographic camera and tiny floating village dioramas. Avoid direct reproduction of commercial characters or game art.
Palette: Emerald #148B78; Midnight #233653; Golden Moon #F4C66A; Lavender #B8A7E2; Sky #91D4ED; Cream #FFF2DB; Peach #F4AC93; Garden #9BCB91.
Typography target Fredoka/Nunito, Noto Sans Arabic for RTL when licensed and locally hosted. Prototype uses system fonts to avoid external network requests. Minimum planned tap target 48px, high contrast, meaningful labels, non-color-only cues.
Characters (concepts, not final IP): Kamil explorer, Maryam creator, Bilal helper, Amina thinker, Milo kitten, Noor star guide. Avoid cultural stereotypes; include diverse skin tones and clothing while honoring context.
Prototype v0.2 models Kamil (teal tunic, cream cap), Maryam (lavender hijab, rose dress), and Noor (gold star) in original procedural geometry. Stylized expressions, idle, wave and runner stride use articulated groups. Mosque arches, roofs, lanterns, awning, foliage, layered terrain and fountain are improved. The generated illustrated village is a separate 2D fallback/art target, not a WebGL screenshot or rigged GLB. Next: verify actual 3D framing and performance; then create original optimized GLB character turnarounds if approved. No protected music or copied game assets. Original ambient/FX only after mute/reduced-motion controls.

## V0.3 characters
Kamil and Maryam now have sculpted-style chibi silhouettes, tapered clothing with seams and collar trims, eyes with iris/highlights, cheek patches, headwear, and blended limb weights. Noor is a softened star with animated face. Art is original and generated in Blender with documented source; no third-party models or texture downloads. Vertex palette, matte stylized material, detail/eco LOD; individual original editable blend files plus model renders. These are prototype assets, not final artist-certified topology. Blender render portraits are distinct from the separate V0.2 illustrated village.

## V0.5 storybook
Cream paper, soft moss/gold and emerald binding, chapter-specific pastel icons, actual local V0.3 portrait renders in story panels. Story props are simple original runtime geometry; 2D map uses symbolic icons. No new GLB/texture or external font. Illustration is a still portrait, not a cinematic or voiced animation.

V0.7: keep cozy pastel village palette and original Noor portrait; letter cards use high-contrast real Arabic glyphs in the local Noto Naskh Arabic font. No Arabic text as decoration on sacred elements. Reward Pojok Baca is a small original stack of books, shown on a fixed village slot.

V0.8: parent area uses calm cream/green, clear reading hierarchy and local Noor portrait. Postcard raster artwork reuses original illustrated village, fictional avatar portrait with accessory color/symbol, three frame palettes and original small vector-style stickers for placed ornaments; no actual scene capture, screenshot, photo or new remote asset.

## V0.9 update
V0.9 retains V0.3–V0.8 GLB, portraits and original palette; new original crescent and star app icons. No additional art or audio.
