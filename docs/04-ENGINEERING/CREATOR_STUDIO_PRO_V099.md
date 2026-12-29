# Creator Studio Pro V0.9.9 — local founder tool

Base: GitHub main adedcaca04dd4ece384252cbbaac3cbc6a73e2dd, commit-verified GitHub archive, 29 Dec 2026. Preserve Cloudflare static hosting config and Bun 1.5.0 lock. No deployment performed.

## Architecture and privacy boundary

Game SPA/static dist → adult-reviewed local 42-counter JSON download → founder manually pastes report into separate loopback-only HTTP server in this repository. No automatic telemetry, player/session ID, child accounts, raw event stream, external request, cloud database, AI or payments. Admin is never in dist, public, PWA or the guest save.

- Run bun run creator:admin; open http://127.0.0.1:4174/studio/. A new random 192-bit access secret is printed to your terminal per run. Never paste it in chat, commits, screenshots, or share it. Ctrl+C stops server. Admin binds IPv4 loopback only; never tunnel, expose to LAN or deploy.
- Single 30-minute absolute session in process memory, rotated on login, revoked on logout/restart. Host-only HttpOnly SameSite Strict cookie scoped to /studio; no Secure because loopback HTTP. Cookie paths/ports are not a security boundary against other local apps/processes. Trusted local OS/browser only. No identity database, roles, MFA, production TLS or verified parent consent.
- Exact Host and POST Origin, authenticated mutation CSRF, current workspace revision, global failed-login throttle (five failures → 60s); no IP/user logs. No CORS, fixed 64 KiB body cap, no dynamic file access, CSP, no-store. No auth material persisted.
- .creator-local/workspace.json strict bounded validated schema, ignored by Git, atomic replacement, POSIX dir 0700/file 0600. No Windows ACL guarantee. Invalid existing file fails closed. Deletion/reset does not remove exports, backups or OS traces. Host machine and backups require separate protection. Limited local auth, not hardened production infrastructure or independent audit.

## Founder workflow

1. Run game separately (bun run dev). Adult gate → Creator Studio → Start supervised playtest, only after qualified review and guardian permission/child assent; stop, review, export JSON. Normal gameplay analytics off.
2. Login to Creator Studio Pro. Paste reviewed aggregate JSON into Baseline A or Follow-up B, confirm and replace. One snapshot per slot; exact matching aggregate across rounds refused (not user deduplication); different reports may overlap. Use independent manually curated rounds. Export each reviewed JSON, explicitly delete or reset. No data is automatically imported.
3. Compare seven activity/onboarding/meaningful rates with numerator/denominator. Ratios/delta suppressed for denominator below 5 (local raw counts remain sensitive); descriptive rounded percentage-point delta, not causal or mastery evidence. FPS buckets are active frame windows, not devices. Arabic completion is practice group, not proficiency.
4. Rule-based Playtest Intelligence: P0 on content/technical concern in current report, P1 on completion <60% with denominator ≥5 or adult control/readability friction ≥25% with ≥5 responses, insufficient samples flagged. No AI/predictions. Earlier-round blocker still makes readiness PAUSE & REVIEW. Human review needed; do not erase evidence to pass checklist.
5. Adult feedback fixed counts: responses, controls, readability, technical, contentConcern, wouldReturn; integers 0–10,000, each flag ≤ responses. Overlap permitted. No free text, contact, exact timestamp, child profile, demographic or personal narrative. Replace with zeros or reset. No public parent feedback form.
6. Content Studio: choose 3 themes × 7 original quest IDs × 7 lesson IDs. Fixed lmw-curated-content-v1 JSON, 5 fields, max 2 KiB on import. Save draft; explicitly review bilingual and age-suitability to enable export. In game Creator Studio → Curated spotlight pack, import and inspect, apply to current tab. Two optional hub links from catalog. All previous content stays available. No edit of child-facing free text, automatic publishing, schedules, URLs, reward/achievement/progress or schema changes. Reload/reset clears; game does not connect to admin. Review checkbox is not educator certification.
7. Ten manual launch-readiness flags default false: actual Android, iPhone, iPad, laptop, offline/install/update, touch/keyboard/accessibility, qualified education, privacy, consent plan, independent security. Check only with actual evidence. All true prompts human go/no-go review; reported blocker pauses; never auto-launch.

## Verification

Run bun install --frozen-lockfile, bun run test, bun run build, bun run pwa:verify, bun run creator:admin:verify, bun run preview:html, bun run creator:preview, bun run creator:pro:preview, bun run creator:verify, bun run art:verify, bun run world:verify, bun run assets:verify. Pro preview is read-only fictional HTML, no forms or exports. No new GLBs or dependencies.

Existing node_modules and legacy npm lock were tracked upstream; ignore future untracked local files but deliberately do not delete/rewrite history. Separate cleanup only after founder approval. Do not commit actual admin workspace or deploy admin.

## Local routing hotfix 1

Both /studio and /studio/ resolve to the login page. The diagnostic GET /studio/health returns a fixed service message and the installed version in X-LMW-Creator-Studio (hotfix2 supersedes hotfix1), no report or secret. To troubleshoot: curl -i http://127.0.0.1:4174/studio/health. Run from the same computer as Bun. If port 4174 is occupied, run bun run creator:admin --port=4184 and open http://127.0.0.1:4184/studio/. The admin still binds loopback only and retains the strict host/origin, login, CSRF and storage guards. Do not expose it to a network.

## Login form hotfix 2

A native POST form under no-referrer policy serializes Origin as null (Fetch Standard, append a request Origin header). Both the HTTP Referrer-Policy header and live HTML meta now use same-origin. Same-origin loopback navigation sends the intended Origin; cross-origin referrers remain suppressed. The read-only offline sample stays no-referrer. Exact Host/Origin checks, rejection of missing/null/cross-origin POST, CSRF, cookie scope, rate limit, localhost binding and no-store remain unchanged. Do not allow Origin null or disable CSRF. Stop server, apply patch, restart, directly open /studio/ in a normal browser, use the new terminal code. Verify login, one checklist save, and logout manually. Header X-LMW-Creator-Studio: 0.9.9-hotfix2 identifies updated server. No deployment.


## Isolated browser verification

After applying both routing and login hotfixes, run on your laptop or desktop in the repository root:

```sh
bun run creator:admin:verify
bun run creator:admin:browser:verify
bun run creator:admin:browser
```

The first two are HTTP tests, not evidence that the browser sent a native POST. The third starts the *same* admin server implementation with a random access secret, an ephemeral IPv4 loopback port, and a private temporary workspace. It does not alter the actual `.creator-local/workspace.json`, game save or PWA. No new dependency, browser install, telemetry or production changes.

1. Stop normal Creator Studio and close all private browser windows first (cookie paths are not port isolation). Use a fresh private window on the same computer. Open exactly the URL printed by this diagnostic, not port 4174 or a remote proxy.
2. Enter the temporary access code printed in this terminal. Never send or store it; decline password-manager save. Confirm dashboard opens.
3. Open **Kesiapan beta / Readiness**. Mark ONLY **Laptop fisik / Physical laptop**, and click **Simpan checklist / Save checklist** exactly once. This is a synthetic fixture, not proof of readiness. Do not import reports or enter actual data. Confirm 1/10.
4. Click **Keluar / Sign out**. Confirm login screen returns. The diagnostic checks six ordered server-observed milestones (page, exact Origin login, session redirect, authenticated isolated write, logout, redirect without prior cookie). It exits successfully only after all six; otherwise timeout/abort/retry exits nonzero. Temporary files are removed on normal completion, timeout, or Ctrl+C; a forced process kill may leave fictional temporary files in the OS temp directory.
5. Close the private window. Start normal admin with `bun run creator:admin`. Open exactly the printed URL in a fresh tab, enter the NEW per-run code, and verify the real dashboard loads and logout returns to login. Do not mark a real readiness flag just to test.

Expected summary: `BROWSER CHECK COMPLETE | 6/6 server-observed steps`. If blocked by Invalid form origin, check the exact URL and that the real server returns `X-LMW-Creator-Studio: 0.9.9-hotfix2` and `Referrer-Policy: same-origin`; do not bypass Origin or CSRF. Share only the PASS/BLOCKED step summaries (no code, cookies, private reports, or terminal screenshot showing them). No server-observed check can prove physical-device game QA, layout, accessibility or independent security review. A founder must visually confirm the correct pages in the actual browser. Only then close the local login gate; P23/P24/P26 remain open.
