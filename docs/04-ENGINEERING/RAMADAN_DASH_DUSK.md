# Ramadan Dash: approaching lanterns, native phone sharpness and dusk
29 December 2026 · founder-approved scope · supersedes the Dash motion, camera and phone resolution parts of `PREMIUM_DASH_RETINA_V0102.md`. Not deployed. App version, save schema, 42 counters, 12-round lane order, scoring and rewards are unchanged.

## Motion
- Lanterns are fixed to the road, one per 12-unit segment, and share its speed. The current lantern plus the next two are shown.
- Relaxed: the child runs until the lantern is 4.1 units away, then waits with no time limit. A choice continues the run. Timed: the lantern arrives exactly when the round is scored (2.6 s / 2 s as before).
- Hit: small hop, sparkles, and the lantern flies toward the counter. Miss: the lantern passes by, without a penalty.
- `Run` plays whenever the road moves; `Share` only while standing; `Cheer` at the end. `src/dash-presentation.ts` holds the pure policy and never affects scoring.
- Reduced motion: only the current lantern, placed without animation. The 2D view is unchanged.

## Sharpness
| Auto on compact displays | DPR cap | Character |
|---|---:|---|
| Start | 3 (up to 4.5 with pinch zoom) | Detail |
| Step 1 | 2 | Detail |
| Step 2 | 1.5 | Detail |
| Step 3 | 1.25 | Eco |

The 1.65M pixel budget is unchanged and still caps every step. Each step needs sustained <27 FPS; <18 FPS skips one step. Applies to every 3D scene. Wide Auto is unchanged. Manual Detail reaches DPR 3 on compact displays; Eco is unchanged.

## Dusk art
Original vector shapes only: gradient sky, crescent, stars, mosque silhouette, lit windows, additive lamp halos. No new GLB, texture, dependency, real-time light or shadow. Dash scene in headless Chromium: about 68 draw calls and 62k triangles (Eco), previously 28 and 47k (Balanced).

## Sound
A quiet two-note chime is synthesized locally. Audio is created only by the child's Play or Sound button press, can be muted with the Sound button, is silent while the page is hidden, and the choice is not saved.

## Open
Real iPhone/Android FPS, heat, touch and audio are untested (P33, P38). Mosque and crescent imagery needs the qualified cultural review already required before wide release.
