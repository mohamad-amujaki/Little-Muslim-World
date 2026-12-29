# Ramadan Dash: approaching lanterns, native phone sharpness and dusk
29 December 2026 · founder-approved scope · supersedes the Dash motion, camera and phone resolution parts of `PREMIUM_DASH_RETINA_V0102.md`. Not deployed. App version, save schema, 42 counters, 12-round lane order, scoring and rewards are unchanged.

## Motion
- Every lantern lights up at the mosque gate (z -45) and glides evenly down the whole street to the child: about 4.2 s relaxed, two rounds timed (5.2 s / 4 s). The next one leaves before the current one arrives. A run-in gives the first lantern the same full glide.
- Relaxed 3D: in the right lane, the lantern reaches the child and is caught without a button. In another lane it eases to rest nearby and waits with no time limit, so relaxed mode never records a miss.
- Reduced motion and the 2D view keep the explicit Catch button and do not advance by themselves.
- Timed: round length, scoring and misses are unchanged. A missed lantern floats past without a penalty.
- Lanterns swing, grow brighter and light the paving as they approach. A catch gives a small hop, sparkles and a flight toward the counter.
- `src/dash-presentation.ts` holds the pure policy. `dashAdvance` is shared by game time and rendering, so what is seen and what is scored agree.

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
All synthesized locally in `src/dash-sound.ts`; no samples, downloads or licences. Audio is created only by the child's Play or sound button press, is silent while paused or hidden, and choices are not saved.

Levels: the founder heard no effects on 29 Dec 2026; the first mix measured a median of about -56 dBFS. The mix now runs through one limiter at a median of about -30 dBFS with peaks below -3 dBFS (headless Chromium, measured after the limiter). Real speakers still need listening. iPhone treats Web Audio as ambient sound, so the silent switch muted it (founder report, 30 Dec 2026; WebKit bug 237322). `src/audio-output.ts` marks it as playback while a sound owner is open, on iOS 17 or later; older versions still need the switch off.

Icon: `src/assets/dash-lantern-icon.webp` is a 128 px render of `public/models/dash-lantern.glb`; render it again if the model changes.

| Button | Start | Content |
|---|---|---|
| Effects | On | Jingle that quickens near the child and is panned to the lantern's lane, 12 rising catch notes, soft footsteps, lane-change and passing breeze, closing bells |
| Evening | Off | Wind and crickets |
| Drum | Off | Gentle frame-drum pattern, no melody or voice |

Evening and Drum stay opt-in because some Muslim families avoid music. Adhan and Qur'an recitation are not used as game effects.

## Open
Real iPhone/Android FPS, heat, touch and audio are untested (P33, P38). Mosque and crescent imagery and the frame drum need the qualified cultural review already required before wide release.
