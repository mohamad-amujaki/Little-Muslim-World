# V0.10.0 — Creator Intelligence & Learning Insights (Bun Edition)

Founder reported on 29 Dec 2026: **BROWSER CHECK COMPLETE | 6/6; normal login worked** on V0.9.9 after both hotfixes. This closes P25a for that build only; V0.10.0 browser regression, independent security/privacy, physical-device playtest, actual PWA offline, qualified education and consent work remain open. This release is a bounded local founder/admin enhancement, not a new analytics collector or public launch.

## Architecture and acceptance

- Existing 42-counter lmw-creator-aggregate-v1 and lmw-admin-workspace-v1 JSON remain byte-compatible; .creator-local is still ignored, private and never copied into a patch. No change to guest v1, educational content, original GLBs, collision, Cloudflare config or game analytics collection. No SDK, network AI, child accounts, PII, event log, per-player data, age/device fingerprint, paid services or new package.
- The server renders deterministic EN/ID HTML/CSS. No script, SVG, external fonts, image fetches or network dashboard. CSS paired bars encode percentages and show textual numerator/denominator and availability (A=Baseline, B=Follow-up). Native details expose additional breakdowns. All actions stay localhost with prior same-origin referrer policy, exact Host/Origin, CSRF, no-store, expiration/throttle.
- `admin/intelligence.ts` derives 25 read-only metrics from existing report and feedback. `admin/intelligence-view.ts` is a server-side localized visual component. `admin/view.ts` integrates it without changing report import, content curation, ten real readiness flags or logout. `src/creator-intelligence.test.ts` is a pure-model/SSR regression suite.
- Data: absent report = missing, zero denominator = zero, 1–4 denominator = small, >=5 = available. For a withheld cell, n, d, pct and delta are null/blank. Threshold is a publication heuristic, NOT anonymization or statistical confidence. Existing adult-reviewed raw JSON may still contain small counts, and reviewed local overview shows total counts. No public data sharing.
- Percentages are rounded independently. Delta pp = B% minus A%, only if both available and reports are not exactly identical. A/B slots must be manually independent; exact match is blocked by normal imports, defensively suppressed if a legacy file contains duplicates. Different totals cannot establish independent participants, causal effect or statistical significance. Never interpret rates as unique players, DAU, MAU, retention or learning mastery.

## Metric dictionary (25 fixed entries)

| Category | Metric keys | Denominator | Meaning |
|---|---|---|---|
| Journey (2) | meaningful, guide | runs; guideStarted | at most one meaningful run; voluntary tour completed |
| Learning (5) | dash, chef, garden, arabic, story | corresponding activity starts | finishes or first lantern placement; Arabic groups including replay, story final scene; not tests or individual abilities |
| Guide (4) | guide_welcome, guide_friend, guide_explore, guide_skip | guideStarted | aggregate step reach and optional skip, not individual funnel |
| Feedback (5) | controls, readability, technical, content, return_intent | adult responses | overlapping voluntary tally; return intent is not retention |
| FPS (3) | fps_low, fps_mid, fps_high | sum of fixed FPS windows | <24, 24–39, >=40 FPS active samples; not devices or hardware benchmark |
| Frame (3) | frame_fast, frame_mid, frame_slow | sum of first-frame buckets | <0.5, 0.5–<1.5, >=1.5 seconds mount to first active callback; not page/asset load |
| Viewport (3) | width_compact, width_medium, width_wide | runs partition | <600, 600–1099, >=1100 CSS px at Start, not actual device type |

Coverage counts how many of the seven activity/journey ratios have denominator >=5 per round, plus feedback availability. Learning cards offer fixed adult observation prompts only. They do not save observations or infer skills. See learning framework; qualified education review required.

## Transparent action queue

P0 always precedes P1. Both rounds retain each content concern (even one) and technical condition (any scene error, context loss or adult technical blocker). Pause review is not auto-enforcement; human review needed. Both rounds surface P1 accessibility (>=25% frustration on controls or readability, >=5 adult responses) and graphics review (>=25% windows <24 FPS, >=5 windows). Latest available game round surfaces flow-review suggestions if unrounded ratio <60% with >=5 attempts/runs, for five activities and meaningful runs; no flow penalty for voluntary tour skip. Low participation can mean a child chose to stop. Do not optimize time spent or pressure completion. No triggers does not equal safety/readiness. Flags not persisted, cleared, acknowledged, or used to change checks or launch automatically.

## Export and review

After reviewing the on-screen aggregate, explicitly check the review box and submit **Unduh insight CSV / Download insights CSV**. POST /studio/export/insights requires current local session, strict same-origin, valid CSRF, exact fields, current revision, review and at least one reviewed report or adult tally. GET export rejected; no automatic export, file write or upload; content type text/csv + attachment + no-store. CSV schema lmw-creator-insights-v1, 25 rows and 13 columns (fixed identifiers/statuses, eligible counts/percentages, descriptive delta). It contains ratios only, not the action queue, a readiness certificate, user ID, free text or secret. Inspect action queue separately. Fictional preview cannot export or mutate. Existing JSON exports unchanged. Downloaded files are not removed by workspace deletion.

## Founder verification and operation

1. Apply source patch on the exact V0.9.9 post-browser-verification base; `git apply --check` before `git apply`. Use `bun install --frozen-lockfile` then `bun run test`, `bun run build`, `bun run pwa:verify`, `bun run creator:admin:verify`, `bun run creator:admin:browser:verify`. Run preview and asset checks per AGENTS.md.
2. Start isolated browser diagnostic with `bun run creator:admin:browser` in a fresh private window. Verify 6/6 and logout; the synthetic laptop check is not real-device evidence.
3. Start normal admin with `bun run creator:admin`, use new local code (never share). Confirm header 0.10.0 and dashboard EN/ID. Confirm report import, duplicate rejection, low-sample messages, native POST CSV download and logout on actual laptop; test with independent synthetic reports in a separate empty checkout/temp workspace, not live data. Avoid replacing real reviewed reports. Test at narrow and wide viewport, keyboard focus, readable labels, scroll and no unwanted network calls.
4. Review flags, no live telemetry or changes to child-facing game. Continue private-beta readiness gates P23/P24/P26. No recruitment, deployment or monetization without separate approval/human review.
