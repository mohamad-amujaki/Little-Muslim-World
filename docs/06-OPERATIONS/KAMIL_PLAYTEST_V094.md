# Kamil v0.9.4 • Browser and device review

Use the extracted project, open terminal at its root, run `bun install --frozen-lockfile` and `bun run dev`. For the offline/PWA check, use `bun run build` then `node serve.mjs`. The standalone HTML is suitable for quick model inspection but cannot install the PWA. Follow DEVICE_PLAYTEST_V09.md for offline setup.

## Acceptance on devices

| Target | Studio | Gameplay |
| --- | --- | --- |
| Phone portrait (approximately 390 × 844) | Eco, face/greeting, compare lights, scroll to controls | D-pad/tap route, turn at corners, stop and resume |
| iPad portrait and landscape | Auto + Detail, all expressions, 180° rotation | NPC, badge and bag clearance, route and return |
| Laptop | Detail, Warm studio and Daylight, face/whole-body | WASD and mouse, repeated direction changes, visual light balance on village |

- Verify Kamil eyes in neutral, blink, laugh and gaze. Check highlights, eyelid intersections and shadows near the cap.
- Verify shortened neck and tunic collar in Idle, Wave and Walk. Watch seams and finger tips at 0°, ±45°, 90° and 180°.
- With motion reduced, verify a steady face, no repeated body pose, immediate turn direction in Explore, manual expressions and lighting changes.
- Compare older and newer renders in art/kamil/index.html. They use a separate light rig. Screen captures from live game should be retained separately when tested.
- Use `?perf=1` for approximate runtime stats. Measure Eco and Detail on the same device, then check sustained navigation. Record device, OS, browser, screen orientation, DPR, observed FPS and artifacts. Software-renderer measurements do not establish a mobile GPU performance claim.
- Confirm illustrated mode shows the current portrait and both locales. Reload and confirm save remains intact.
- Studio choice is session-local. No save migration, external downloads or new input data.

## Current evidence

Bun tests and production build, CPU Three.js GLB integration, editable Blender source, and offline asset integrity are checked. The local Chromium launcher exists but its executable is missing. Live browser appearance, GPU shadows, layout, actual phone/iPad/laptop performance, accessory collisions and offline cold-load remain open. Use P23 and A03 as the release review gates.
