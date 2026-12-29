# Task board
| ID | Priority | Task | Acceptance |
|---|---|---|---|
| P01 | P0 | Play actual phone/iPad/laptop | Record WebGL or fallback, readability and controls |
| P02 | P0 | Independent code review | Evidence-linked P0/P1 fixes |
| P03 | P0 | Human education review | Reviewed content/translation notes |
| P04 | P0 | Browser viewport E2E coverage (desktop fallback smoke passed; other viewports pending) | Tested results, no clipped critical controls |
| P05 | P1 | GLB avatars and diorama (V0.3 implemented, actual device verification pending) | Measured performance on low-end phone |
| P06 | P1 | Chef recipe extension | Correct sequence, friendly retry, tests |
| P07 | P1 | Garden grid/undo | Save migration, no overlapping placements |
| P08 | Done (prototype) | Parent-only local postcard (V0.8) | No child PII/free text, preview/review and local PNG; device QA in P21 |
| P09 | Done (prototype) | PWA/offline implementation | Versioned cache, adult initiation, tests; physical/offline installation validation P23 |
| P10 | P1 | Private beta | Consent, 20–50 families aspirational |
| P11 | P2 | Parent support monetization | Legal review, price validation, founder approval |
| P12 | P2 | More mini-games | Stable shared contract and educational value |
| P13 | P0 | Rig/LOD visual QA on real devices | Verify idle, walk, wave, facial morphs, pose deformation, ?perf=1 stats and fallback; compare Eco vs Detail; do not infer GPU FPS from asset counts |
| P14 | P0 | V0.4 interactive world real-device QA | Test touch, WASD, routes, collision, follow camera, NPC→activity→return, both graphics variants, context-loss/fallback and measured FPS. |
| P15 | P1 | Refine village art and NPC interactions | After P14; one bounded fix, art/accessibility/educational review. |
| P16 | P0 | V0.5 story, translation and actual-device UX verification | EN/ID human review, portrait/landscape touch, resume/replay, stamps, reward toggle, NPC route and return, device performance. |
| P17 | P0 | V0.6 personalization/device QA | Validate fixed slots, move/replace/remove, badge persistence, unlock once, independent looks, inventory EN/ID; actual WebGL attachment and ornament QA, 2D/3D parity and device performance |
| P18 | Done (prototype) | V0.7 Arabic Adventure | 28 letters, age-adapted matching, local learning, Journey/Inventory, tests/build passed; user validation in P19 |
| P19 | P0 | V0.7 Arabic learning and real-device QA | Qualified Arabic/Islamic educator review; all letters and names; physical phone/iPad/laptop layout, controls, font, resume/replay, no duplicate rewards, 3D/2D books decor; record evidence and fix verified blockers |
| P20 | Done (prototype) | V0.8 parent dashboard, learning report, family notes & local postcard | Founder-approved local report, 6 optional invitations, 3 frames × 3 fixed greetings, no PII or posting; P21 release gate |
| P21 | P0 | V0.8 adult companion and export QA | Physical iPhone/Android/iPad/laptop, EN/ID, save migration and reset, keyboard/AT, local PNG save, review gate and privacy/qualified content review; evidence and fixes |
| P22 | Done (prototype) | V0.9 release-readiness and private family pilot preparation | Relaxed Dash, focus/touch, PWA, privacy and plan; QA report records open limits |
| P23 | P0 | Real-device readiness, offline install and content/privacy review | Actual iOS/Android/iPad/laptop; PWA cold/offline/update, AT/touch, qualified review; supervised pilot only after review; no public release |
| A01 | Done | Art bible v0.9.1 and Kamil identity | Ten plates, PDF, Blender board, palette, bilingual display and save compatibility |
| A02 | Done (prototype) | Kamil anatomy | Two GLBs, editable rig, portrait, pose inspection and ten-digit checks. See art/kamil/README.md |
| A03 | Open | Kamil device review | Check garments, hands, satchel, Eco versus Detail, 64/128 px readability and motion on touch devices |
| A04 | Done (prototype) | Kamil v0.9.3 | Seven facial controls, close-up camera, hair, skin, joined shoulders, tunic folds and offline comparison gallery |
| A05 | Done (prototype) | Kamil v0.9.4 | Eye and neck refinement, sculpted hair grooves, refined gait/wave/idle, smooth facing and lighting controls |
| A06 | Done (prototype) | Maryam v0.9.5 | 37 joints, ten fingers, seven face morphs, sculpted hijab and dress, shared human Studio controls; A03/P23 device checks remain |
| A07 | Done (prototype) | Premium Noor and animation ecosystem | 7 bones/morphs, 5 Noor clips, 8 human clips, shared optional companion and curated guide; P23 hardware checks remain |

| A08 | Done (prototype) / P0 device QA | V0.9.7 living village | GLBs, Blender, time, interactivity, ambience, tests; physical playtest V097 remains required |

| A09 | Done (prototype) / P0 device QA | V0.9.8 cinematic onboarding & local analytics | 3-step optional Noor tour, adaptive Auto, 42-counter local schema, reviewed export/snapshot, isolated sample; real practice/storage tests pending |
| P24 | P0 | Creator Studio privacy and real-device review | Actual iPhone/Android/iPad/laptop supervised playtest, consent/privacy review, verify zero normal counts, stop, export JSON/CSV, IndexedDB denied storage, no upload |
| D01 | P0 | Hosting Cloudflare di game-edukatif-anak.my.id | Live sejak 28 Desember 2026 dan lolos smoke test. Always Use HTTPS aktif. Masih terbuka: uji perangkat fisik dan review P23/P24. Lihat DEPLOY_CLOUDFLARE.md |

| P25 | Done (prototype) | Creator Studio Pro + curated content pack | Local login, HTTP smoke, A/B reports, feedback, curated suggestions, no upload |
| P25a | Done — founder-reported V0.9.9 | Creator Studio native-form login hotfix | Founder reported 6/6 and normal login successful 29 Dec 2026; does not close other readiness gates |
| P27 | Done (prototype) | V0.10.0 Creator Intelligence | 25 derived metrics; small denominator cells withheld; stable A/B, both-round P0 queue, reviewed POST CSV; build and tests |
| P28 | P0 | V0.10.0 actual-browser regression | 6/6, bilingual paired metrics, native CSV, auth and mobile/desktop admin readability; separate from real-device game QA |
| P26 | P0 | Independent security/privacy review, physical devices and private beta | Real device evidence, review consent/content before voluntary pilot; no public deployment |

## 20 hours
0–2 read and test; 2–5 setup/architecture; 5–8 scene and camera; 8–11 game logic; 11–14 UX and accessibility; 14–17 data/rewards and localization; 17–20 QA/deployment. Timebox, learn only what blocks the next increment.

## V0.10.1

| ID | Priority | Task | Acceptance |
|---|---|---|---|
| P29 | Done (prototype) | Lazy visual boundaries and performance budgets | Build graph excludes eager Three/R3F; five dynamic modules; every JS chunk at most 500 kB; full PWA integrity; 294/294 Vitest |
| P30 | P0 | Real-device + network regression | Checklist in CROSS_DEVICE_PERFORMANCE_V0101.md: slow network, chunk failure, offline, touch, frame time/first usable screen; iOS Safari, iPad, Android, laptop |
| P31 | P0 | Creator Studio browser regression | Retest native 6/6, normal login, responsive layout, two-round insights/CSV with fictional data; HTTP smoke is not native browser evidence |

## V0.10.2

| ID | Priority | Task | Acceptance |
|---|---|---|---|
| P32 | Done (prototype) | Cinematic Dash, Retina graphics | Pure policy/camera/reward tests, GLB offline/standalone, build and performance gate; prior save/analytics unchanged |
| P33 | P0 | Physical device validation | Real Android/iPhone/iPad/laptop sharpness, FPS, touch, camera, fallback, full 12-round score and offline review per PREMIUM_DASH_RETINA_V0102.md |
| P34 | Planned | Creator Studio Cloud Edition | Blueprint approved only; implement Worker/D1/Access locally next, security/privacy gate before cloud provisioning or deployment |

| P35 | Done (local implementation) | V0.10.3 Cloud Studio Worker & D1 | Access RS256 gate, HMAC CSRF, bound SQL CAS, fixtures and local SQLite; no remote resources |
| P36 | P0 | Cloudflare activation and remote QA | Authorized account; manual V0.10.2 deploy, private D1, Access exact founder MFA/all routes, alternate host denial, real browser logout/revocation, retention, independent review; fictional data only before approval |

| P37 | Done (local helper only) | Assisted Studio provisioning | Commit Bun CLI helper and runbook with reviewed source guard, private preparation, explicit Access confirmation, anonymous route checks and removal; no production changes. P36 remains open. |

| P38 | Done (prototype) / P0 device QA | Ramadan Dash dusk, approaching lanterns, native phone DPR | Real iPhone/Android at DPR 3: FPS, heat, touch, chime and mute, both modes, reduced motion. See RAMADAN_DASH_DUSK.md |
| P39 | Done (prototype) / P0 device QA | Ramadan Dash full-street lantern glide and synthesized sound | Real-device listening, speaker balance and lane panning; qualified review of the optional frame drum. See RAMADAN_DASH_DUSK.md |
