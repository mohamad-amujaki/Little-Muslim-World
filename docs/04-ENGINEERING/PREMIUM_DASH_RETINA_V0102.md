# V0.10.2 — Premium Visual Fidelity, Cinematic Ramadan Dash & Adaptive Retina Rendering
29 December 2026 · Bun Edition · source increment, not deployed.

> Dash motion, camera and phone DPR values below are superseded by `RAMADAN_DASH_DUSK.md`.

## Goals and acceptance
Resolve the strong mobile rendering regressions introduced by the former 1× Eco cap without sacrificing the V0.10.1 lazy loading or accessibility. Keep the existing 12 target lane sequence, relaxed mode, age-specific 2.6s/2s timed mode, no penalty, 5+collected reward with one claim, quest/learning/stars/appearance saves and existing 42 aggregate counters. No new games, analytics, dependencies, remote resources or public deployments.

## Rendering and graphics presets
The same persisted values auto/eco/detail/illustrated remain unchanged (no v1 migration). Four internal 3D tiers:
| Tier | Max DPR | Canvas pixel budget | Environment | Character |
|---|---:|---:|---|---|
| Performance (manual Eco) | 1.25 | 1.1M | Eco, shadows off | Eco model |
| Balanced (Auto compact or one wide downshift) | 1.5 | 1.65M | Eco, shadows off | Detail model |
| HD (Auto wide) | 2 | 2.4M | Detail, shadows on | Detail model |
| Ultra (manual Detail) | 2.5 | 3.2M | Detail, shadows on | Detail model |

Actual DPR is the minimum of native DPR (with bounded visualViewport zoom hint), tier cap and sqrt(pixel budget / measured canvas CSS area). It quantizes downward. ResizeObserver and visualViewport/window resize handle orientation and zoom; no browser zoom restriction. Browser/GPU specifics may prevent native MSAA. All WebGL contexts ask for antialiasing. Detail continues to use the existing 1024 shadow map. Auto requires two warmup + three consecutive active <27 FPS samples before each stage, moves HD -> Balanced -> Performance or Balanced -> Performance. Manual modes remain explicit. Unlike V0.10.1, compact displays can adapt. No oscillating upshift; graphics setting change resets level. Changes to tiers do not change save data. Performance monitor shows tier and actual observed DPR, FPS, calls, tris only on request. No native screen data is stored or added to analytics. Dash ready/cheer poses are visual-only; FPS/first-frame sampling and Auto transition eligibility remain restricted to active gameplay, not those presentation states.
At CSS canvas 390×320, native DPR3, Balanced renders at 1.5 (585×480 instead of 390×320); 2.25× as many pixels, subject to actual browser measurement. Increasing DPR costs GPU time; not a guaranteed FPS or measured visual improvement. Compact Auto keeps the detailed hero while using cheaper scenery. High-res texture/portrait reauthoring, IK, cloth simulation and custom rig clips are follow-up work, not claimed here.

## Ramadan Dash original assets and art direction
- New original Blender collectible GLB at public/models/dash-lantern.glb. Honey brass, turquoise enamel, warm emissive panels, bevelled rim and loop. Five material meshes/4,572 triangles, 232,624 bytes in generated file, no texture/decoder/external dependencies. Rebuild `bun run dash:lantern:build`; studio review render via `tools/render_dash_lantern.py`. Eight existing GLBs unchanged. GLB local load and geometric placeholder on failure; independent model boundary, embedded in standalone HTML + hashed offline shell.
- Dash streetscape uses a repeatable 12-unit modular road, patterned paving, curb, stucco market sides, awnings, planters, foliage and amber lamps. Instance batches share geometry/material per category (12 instanced batches, plus background surfaces and lane lines); decor out of lanes. No obstacle collisions, no new score sources. Arena lane lines stay static; scenery scrolls smoothly from game progression, in relaxed mode only after explicit choice. No decorative movement in reduced motion. Original 3D geometry, not a photoreal environment or imported art.
- Camera Trail/Closer allows 3D zoom with calculated FOV and gentle lateral follow rather than CSS scaling. Controls EN/ID, keyboard/touch, no impact on scoring; tests project all three lane markers at several aspect ratios with Three.js CPU math. Actual 3D layout and touch need device validation.
- Existing rig clips Idle -> Run (timed) / Idle (relaxed) -> Share (brief existing arm gesture for a catch) -> Run/Idle -> Cheer, then stop. Existing crossfade/face animation reused, lateral body lean and gentle turn on pickup/final celebration. Contact shadow even in Eco, ground ring and brief pickup sparkle, optional camera controls. Share is repurposed, not new authored contact/IK. No forced running in relaxed mode, reduced motion skips decorative reactions, blocked/hidden/offscreen scene pauses. Final 1.5s presentation not required before claiming reward. Visual state outside score logic; existing reward guarded once.

## Verification
Follow the standard Bun frozen install/build/test suite, plus `bun run performance:verify`, generated standalone previews, `bun run dash:art:verify`, and all existing PWA, creator, actor, world, art and admin integration checks.
- Run production preview on real Android/iPhone (including Safari), iPad portrait/landscape and laptop with ?perf; compare Auto/Eco/Detail with V0.10.1. Capture actual DPR, FPS, calls and tris after warmup; target ≥30 stable FPS in Eco/Auto and 60 only on capable hardware. Play a full relaxed/timed 12-round run, both avatars, pause/resume, hidden tab, keyboard, swipe, lane buttons, zoom browser and 3D camera, reduced motion, WebGL failure and lazy asset failure. Verify star claim once, save reload, existing learning and quests. Portrait and landscape all 3 lanes and tap targets visible.
- Offline: explicit supervised preparation, complete cache then offline reload on secure context; new lantern and all old assets remain accessible. Test update and fallback.
- Browser runtime, FPS, memory, responsiveness, texture quality, real device PWA and accessibility are not inferred from CPU tests or Blender render. No native browser test claimed. Qualified child privacy/content and independent security review remain open.

## Cloud plan
Read CREATOR_STUDIO_CLOUD_BLUEPRINT_V0102.md. Blueprint only; no Workers/D1/Access resource created and no production changes. Preserve localhost Studio and its security contract.
