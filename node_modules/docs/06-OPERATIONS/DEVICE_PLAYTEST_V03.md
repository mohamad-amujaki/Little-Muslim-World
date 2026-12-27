# V0.3 physical-device acceptance checklist
Run on a laptop using Bun (bun install --frozen-lockfile; bun run dev). On private same Wi-Fi use bun run dev --host 0.0.0.0 and open the printed Network URL from your devices. Add ?perf=1 to local URL for debug HUD. Stop afterwards. Never expose to public internet. Use default browser or installed Chrome/Safari/Edge; no permissions or child account needed.
| Device / browser | Mode | Orientation | Village FPS/calls/tris/DPR | Dash FPS | Studio / expressions | Result |
|---|---|---|---|---|---|---|
| Budget Android / Chrome | Eco | Portrait, landscape | | | | |
| iPhone / Safari | Auto, Eco | Portrait, landscape | | | | |
| iPad / Safari | Auto, Detail | Portrait, landscape | | | | |
| Laptop / Chrome or Edge | Detail, Eco | Resized and full | | | | |
Record actual device, browser, resolution, mode and approximate FPS after 15–30s; capture HUD at same game state. Aim stable 30FPS on supported modest hardware, 60 aspirational. Never label unmeasured targets passed. HUD is approximate and locally computed, drawcalls include scene/renderer effects; model primitive count alone isn't scene drawcalls.
1. Hub visible: character identity, geometry, limbs, face, Noor floating and no clipping. GLB loading falls back to procedural avatar if asset request fails (test with local DevTools request block on one GLB; remove block afterwards).
2. Studio: choose all three, Idle/Walk/Wave, Smile/Blink/Surprise, rotate. Watch elbows/knees in motion, skin weights, no obvious clipping or seams, model floor pivot. Eco/Detail switch via settings and ensure no lost progress or wrong avatar.
3. Reduced motion: animated motion disabled, manual expressions still allowed, no decorative updates when hidden. Illustrated mode: actual still render in studio, interactive fallback gameplay.
4. Dash: all controls, settings pause, 12 rounds and one reward; Chef: wrong/correct and 4/7 recipes; Garden: spend, refund and persistence. Verify reload/old saves.
5. Compare FPS and thermal/battery observations. If Eco insufficient, prioritize scene instancing and mesh simplification; do not add postprocessing, accounts, or all ten mini-games.
6. If no WebGL2 or rendering fails, record "fallback" instead of FPS. Save screenshot without any identifying child information. Qualified religious/educational content and privacy/accessibility review remain pending.
