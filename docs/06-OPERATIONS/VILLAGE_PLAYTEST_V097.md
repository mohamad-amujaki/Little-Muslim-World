# V0.9.7 — Founder actual-device playtest and pilot gate
Run locally with Bun or `node serve.mjs`. Do NOT publicly deploy before review. Report actual measured results, not estimates.

| Test | Expected |
|---|---|
| iPhone / Android / iPad / laptop, portrait and landscape | Readable UI, touch targets work, no clipping; switch Auto/Eco/Detail/Illustrated |
| Explore → each of 7 canonical places | Tap, arrow/WASD and list reach the same safe routes; avatar and Noor avoid collision, NPC stops near player |
| Water fountain / flowers / lanterns | First click far away navigates, second click within reach interacts; no reward or save changes |
| Day / sunset / night / cycle | Clear contrast, visible geometry, lantern glazing and smooth cycle. Compare live WebGL to separate offline art (lighting differs) |
| Enable reduced motion | Manual phases, static fountain, no birds or sway, NPC and auto time frozen; movement and touch still available |
| Audio | Silence initially, tap Sound on, fountain volume fades with distance and pauses when switched off; birds quiet at night; hidden or modal suspends |
| 2D fallback | All bilingual controls and routes function, map state changes, no missing models or runtime errors |
| PWA | Adult-approved install, offline cold reload, updates/revision/caches; local save migration |
| Performance | Measure `?perf=1` during 60-second walking in Eco/Detail, record FPS/draws/tris/DPR, loading time, device/OS/browser; 30 FPS Eco target not a measured result |
| Prior progression | Quests, Passport, Journey/Inventory, Arabic Adventure, Studio, customization, mini-games and parent report unchanged |

Run 3 supervised family sessions only after the parent/privacy/content reviews. Keep no child identifiers or raw recordings. Record only device category, task pass/fail and adult observations, with consent.
