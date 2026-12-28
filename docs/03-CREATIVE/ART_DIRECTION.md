## Kamil and Maryam • v0.9.5

A02, A04, A05 and A06 are implemented in the prototype. Preserve all seven face morphs and the reduced motion setting. Review src/kamil-face.ts, src/kamil-motion.ts, src/lighting.ts, src/studio.tsx and art/kamil/index.html. Preserve studio lighting comparison, shortest-arc avatar turn and reduced motion. Start with `art/kamil/README.md` and `art/kamil/concept.png` from the root. Kamil and Maryam each use 37 joints, including two per digit, and seven facial morphs. Noor retains 2 joints. Maryam uses independent facial timing, a sculpted lavender hijab, peach dress and reduced motion compatibility. Retain the zayd ID, save compatibility and both GLB URLs. Use tools/kamil.py for Kamil and tools/maryam.py for Maryam. Read art/maryam/README.md, inspect art/maryam/index.html, and run bun run maryam:render or friends:render for asset review. Legacy tools/generate_assets.py only regenerates Noor. Run bun run assets:verify, bun run test, bun run build, bun run pwa:verify, bun run world:verify, bun run preview:html and bun run art:verify. P23 real-device validation remains open. Earlier instructions for A02 or the 17-joint Kamil rig are historical.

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
