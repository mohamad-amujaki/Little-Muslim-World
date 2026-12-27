# Asset pipeline
Current v0.2 assets: original procedural Three.js geometry and shared materials: cottages, trees, fountain, mosque exterior and figures, lanterns, fruit. For polished assets use original concept images and create original optimized GLB models; Blender for inspection and compression. Keep consistent scale units, pivot at ground, materials named, textures 512–1024 max unless justified, compressed textures, low-poly LODs. Use reusable components rather than duplicating geometry. 
For each external asset: filename; source; creator; license; commercial rights; modification rights; attribution; approval date. Keep license evidence. Never use borrowed assets from existing games or protected music. Original sound effects/ambience only with mute control; optional silent experience. 
Naming: world_building_kitchen_v01.glb, char_noor_idle_v01.glb, ui_tile_dash_v01.webp. Avoid embedding metadata containing personal information. No final character bible is implied by prototype placeholders.

## V0.2 asset register
- public/village-fallback.webp: original image-generated 3D-style illustrated village, created for this project on 27 Dec 2026 and converted to WebP (maximum dimension 1440px). Used as an illustrated fallback, NOT a renderer screenshot or in-engine 3D asset.
- src/world.tsx: original procedural 3D art, characters, diorama and Noor, reusable geometry/materials. No external model or texture files.
- src/games.tsx: original procedural fruit and runner objects. Illustrated mode uses system emoji glyphs. No soundtrack/audio introduced.
- Verify rights and content guidance before commercial release; no assertion of legal clearance.

## V0.3 update
See PREMIUM_ASSETS_V03.md for authored GLB, Blender sources, mesh/rig/morph contracts, vertex palette, original portrait rendering, Eco/Detail profiles and regeneration. Scene remains procedural; no external assets introduced.

## V0.7 local Arabic type
Noto Naskh Arabic Regular, unmodified TTF, local bundled font under SIL Open Font License; upstream/distro notice at public/licenses/NOTO-FONT-COPYRIGHT.txt. Font is used only for Arabic glyphs and embedded in the standalone preview. No remote font request. Reading Nook uses original procedural meshes and a 2D marker; no new GLB or network art.

V0.8 local Canvas postcards: reuse original village-fallback.webp, three local portrait sources and typed cosmetics. Draw original raster sticker motifs from code; no external assets, fonts or capture. Export PNG 1200×900 with sanitized model only.
