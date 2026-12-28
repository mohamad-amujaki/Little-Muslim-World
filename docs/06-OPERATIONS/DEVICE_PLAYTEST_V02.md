# Founder playtest checklist — Prototype v0.2
Highest-priority task before asset expansion or private beta. Allocate 2–3 hours.
## Launch
On laptop open root, bun install --frozen-lockfile, bun run dev. For private Wi-Fi device tests, bun run dev --host 0.0.0.0; open Network URL on phone or tablet. Stop afterwards; no public port-forwarding. Standalone preview/Little-Muslim-World-Playable-v0.2.html is an offline desktop review copy; browsers may restrict file:// saves or scripts. Use HTTP if needed.
## Matrix (record actual results; no prefilled passes)
| Device/browser | Orientation | Mode | FPS/observations | Result |
|---|---|---|---|---|
| Android low/mid-range Chrome | Portrait, landscape | Auto/Eco/Illustrated | | |
| iPhone Safari | Portrait, landscape | Auto/Eco/Illustrated | | |
| iPad Safari | Portrait, landscape | Auto/Detail | | |
| Laptop Chrome/Edge/Safari | Windowed/full | Auto/Detail | | |
## Acceptance sequence (each device)
1. Hub: architecture/characters within frame, readable labels; swap Kamil/Maryam, check Noor and wave. Reload keeps choice. If illustrated view, record it (illustration differs from procedural geometry).
2. Dash: start, left/middle/right, swipe horizontally; vertical scroll must not change lane. Laptop: arrows and 1–3. Open settings and background the tab; confirm pause. Resume, finish 12 rounds, collect once. Test both age groups.
3. Chef: wrong ingredient gives gentle retry; step unchanged. Complete 4-step and 7-step recipes, reward once. Check fruit positions, animation, visible controls.
4. Garden: add and undo, 5-star charge/refund, max five, reload save, insufficient-star behavior.
5. Switch Eco/Detail/Illustrated, reduced motion, ID/EN. Verify old saves; no unexpected network calls or child info.
6. Measure actual WebGL performance with device browser tooling if available, 60 seconds village/Dash. Target stable 30 FPS on modest supported devices, 60 aspirational. Report device/browser/profile and issues; don't assert universal speed.
7. Capture actual WebGL and fallback screenshots. Check clipped controls, contrast and labels. No child identifiers in screenshots.
## Next decision
If 3D is slow, prioritize geometry batching and profiling. If passes, create original optimized GLB models and rigged facial animation as bounded follow-up; don't expand all 10 games before prototype acceptance. Qualified education/religious-content, privacy and accessibility review remain required before public release.
