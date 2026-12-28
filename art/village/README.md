# Immersive Living Village • V0.9.7
Original cozy clay-like art direction, following the V0.9.1 Art Bible. The new island is shared by the hub and exploration. Open [review gallery](index.html) for actual model renders. These are Blender/Cycles renders of the runtime GLB, with offline area lights; they are not screenshots of the live WebGL renderer.

## Asset handoff
- Editable source: `models/village.blend`, ten named batched objects with per-vertex palette.
- Runtime: `public/models/village-detail.glb` and `village-eco.glb`.
- Regenerate using `bun run village:build` (Blender 4.3.2). Independently regenerate stills and the WebP fallback with `bun run village:render`.
- Geometry stays inside canonical layout obstacle footprints. Do not move or resize interactive buildings independently of the navigation contract in `src/village-layout.json`.
- Materials: warm clay, sandstone, terracotta, lavender, mint and teal; amber emissive glazing; no procedural texture download, external model, paid asset, compression decoder, or remote shader.
- Detail has layered pavers, roof tiles, flowers and fuller crowns; Eco retains the same landmarks with simplified plants, roofs and road. Both use normalized 8-bit vertex color with no texture references.
- Real-time life is implemented separately: instanced fountain drops/ripples, Detail-only canopy sway and birds, NPC patrol, session-local flower watering and lantern control. Reduced motion freezes procedural movement and auto cycle. Day/sunset/night are manual or an optional 180-second cycle in Explore. Water, wind and bird ambience is original synthesized environmental sound, explicitly opt-in (no music, mic, speech or AI).
- Keep 3D with a usable 2D fallback; no new save fields or unlock dependencies. Use `bun run world:verify`, `bun run assets:verify`, `bun run test` and `bun run build` before changes.
