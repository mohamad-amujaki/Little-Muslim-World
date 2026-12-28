# Creator Analytics Foundation v0.9.8 — local, opt-in, bounded

## Founder workflow (private supervised playtest)
1. Open the local game, choose **For parents & teachers → I am an adult · Creator Studio**. This is a reminder/friction gate, **not authentication, authorization or verified parental consent**.
2. The local report begins with zero counts. **View sample dashboard** is a fictional example rendered from the same UI. It cannot be exported, saved or merged in sample mode. A separate read-only sample HTML is in preview/.
3. Choose **Start supervised playtest**. The game opens the three-step welcome tour; the guest save is preserved. A visible “Local playtest active” indicator and stop button remain while enabled. Opening the parent area or Creator Studio stops recording; cancelled parent prompt does not restart it. Reload stops recording and discards unsaved memory.
4. Play, skip or leave freely. No bonus for participating. Review the local aggregate in Creator Studio. Select the review checkbox before downloading fixed JSON/CSV or explicitly saving one snapshot to IndexedDB.
5. To combine independently obtained adult-reviewed reports, use **Import aggregate JSON**, review candidate run count and explicitly add counts. Unrecognized/extra fields, invalid numbers, inconsistent counts and files larger than 16 KiB are rejected. No file path, name or content outside the accepted numeric schema is retained. Restore replaces the in-memory summary; it does not automatically add counts. A duplicate import double-counts, so manually keep an adult-side list of already processed files without player details. There are no stored IDs for deduplication.
6. Clear in-memory data and delete the saved snapshot separately; parent reset requests both. Downloaded files are not deleted automatically. A shared device local store is not access-controlled.

Use the local HTTP server for storage experiments; file:// IndexedDB availability is browser dependent. No automatic save, no server API, no cloud database, no analytics SDK, no child IDs, no user/session IDs, no browser fingerprint, no IP log, no user agent, no precise timestamp, no coordinates, no wrong answers, no chat, no screenshot or microphone. Hosting may have its own logging; that requires later review.

## Schema
Canonical `lmw-creator-aggregate-v1`, integer version 1, object with exactly `schema`, `version`, `counts`. All 42 counters (canonical constant COUNTERS in src/analytics.ts) must be present, numeric nonnegative safe integers, capped at 1,000,000. Unknown keys or missing keys reject the whole input. Exports contain only this shape or 42 fixed metric labels + counts in CSV, no arbitrary cells. Counts are summed only when caps and invariants remain valid. No actual timestamp or sequence of individual events is serialized.

| Category | Semantics |
|---|---|
| runs | One explicit adult Start action, not a unique user. Width bucket at start: compact <600px; medium 600–1099px; wide >=1100px |
| meaningfulRuns | At most once per run if a Dash, Chef, Garden successful placement, Arabic practice group, or story finishes. Numerator / started runs; not validated learning outcome or real-world kindness |
| guideStarted/Welcome/Friend/Explore/Completed/Skipped | Voluntary tour entries, first visit to each step per tour, finish or skip. Multiple tours per run possible. Dropping out is not failure. |
| dash/chefStarted + Completed | Screen visit and actual game finish; prior stars unchanged |
| gardenStarted + Decorated | Garden visit, first successful lantern placement per visit (not a count of all decorations). Undo not completion. |
| arabicStarted + Completed | Explicit nonempty practice queue start and Finish group. Replay counts; no letter IDs, choices, scores or correctness profile. |
| storyStarted + Completed | Story screen visit and last-scene completion, including replay; no story ID or choice stored |
| villageOpened, fountainUsed, flowersWatered, lanternsUsed, noorTalked, greetings | Actual open/action counts, not routes, coordinates or identifying traces |
| kamilSelected, maryamSelected | Explicit avatar selection actions, not unique preferences |
| detailScenes, ecoScenes, illustratedScenes | Scene/profile entries (including fallback), not users/devices |
| autoDownshifts, contextLosses, sceneErrors, webglUnavailable | Coarse technical incident counts; no message, source URL, or stack trace |
| fpsLow/Medium/High | Active 3D frame windows <24, 24–39, >=40 FPS. Skips invalid dt and paused/hidden/offscreen/reduced-motion demand scenes. Sample windows are not device counts; no GPU/CPU data. |
| firstFrameFast/Medium/Slow | Time from scene mount to first active frame callback, <0.5s / 0.5–<1.5s / >=1.5s. Not complete asset load, page load, or startup SLA; may include mount/visibility delays. |

## Implementation
- `src/analytics.ts`: pure aggregate validation, merge, JSON/CSV, bounded in-memory controller and React subscriptions. No browser persistence or network side effects. Completion deduplication within the current activity attempt; one meaningful count per run.
- `src/analytics-storage.ts`: explicit adult write/read/delete of a singleton IndexedDB snapshot; no automatic load/write, no external fallback. Snapshot persistence is separate from game v1 save. Unavailable storage remains an explicit message. No IDs, timestamps or raw logs.
- `src/creator.tsx`: actual founder view in existing SPA; no credential claim. Sample view is read-only except exiting sample.
- `src/creator-preview.tsx`: separate fictional-data-only UI review, tight no-network CSP, local language switch only. Not a second game or actual admin dashboard.
- `src/onboarding.tsx`: local seen flag outside v1 save; no reward, no required choices, no automatic advance. Returning legacy save owners skip initial tour, replay is always available.
- `src/device-optimization.ts`, `src/scene.tsx`: auto initially Eco for width <820 or coarse pointer with height <600. For eligible Auto Detail, ignore two warmup windows then downshift after three consecutive measured <27 FPS windows. Only one downshift per scene until explicit quality change or new scene; manual modes never overridden. DPR and shadows/LOD update (initial context antialias setting is not dynamically re-created). Frame sampler runs only for eligible auto, recording, or explicit ?perf=1. Camera interpolation finite and capped; reduced motion instant/still.

## Future scope (not implemented)
V0.9.9: authenticated separate administrator application and aggregated report workflows after review. V0.10: qualified privacy/security review, consent and backend with verified deletion, access control and hosting log policy. V0.11: adult transaction revenue, adult referral, AI on appropriately aggregated reports. No DAU/MAU, retention cohorts or unique player counts until a legitimate reviewed measurement method exists. No automatic AI in V0.9.8. No payment, tracking SDK or third-party network service. Never promise compliance or anonymous data based only on missing names; small aggregates can remain sensitive.
