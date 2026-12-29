# Creator Studio Cloud Edition — implementation blueprint (V0.10.3 candidate)
**29 December 2026 · Prepared, not deployed.** This is a design, migration and test plan accompanying V0.10.2. No cloud resources, accounts, DNS, database, routes, secrets or runtime integration are created by this release. The existing local founder-only Studio remains functional. The existing production game is not modified or redeployed.

## Executive decision
Keep the existing game Worker **little-muslim-world** (game-edukatif-anak.my.id) assets-only, with its current headers, offline integrity and no server capture. Create a separate restricted Worker **little-muslim-world-studio** only after founder approval, proposed custom domain **studio.game-edukatif-anak.my.id**. Protect the entire admin Worker with Cloudflare Zero Trust Access, not just /studio. Store one validated founder workspace in D1. Continue using Bun 1.5.0 for package management, tests and local CLI. Cloudflare executes the admin Worker on its Workers runtime; do not try to deploy the current Node loopback server or local filesystem.

## Product boundary
- Cloud Phase 1: adult/founder can login, upload a reviewed aggregate export from a supervised playtest, compare baseline/follow-up, view the existing 25 derived metrics, manage allowlisted content packs and manual readiness checks, export/delete validated aggregate data. No game-to-Studio network requests.
- Existing 42-counter schema lmw-creator-aggregate-v1 and admin workspace lmw-admin-workspace-v1 remain canonical. No child accounts, sessions, persistent player IDs, PII, IP/UA analytics, raw events, answer logs, precise timestamps, location, AI, payment, or automatic upload. Do not interpret HTTP visits as unique children or attendance/completion as mastery. Adult review checkbox is not legal consent.
- Cloud Phase 2 (separate approval): only after qualified jurisdiction-specific child privacy/security/education review, consider aggregate telemetry with a reviewed adult-controlled policy, minimum necessary fields, transparent opt-out, retention limits, rate limiting, and small-sample withholding. Never collect raw behavioral histories. No Phase 2 code or configuration now.

## Architecture and proposed repository layout
```text
game-edukatif-anak.my.id  -> existing static Worker -> browser local v1 save
                  supervised adult downloads reviewed JSON
                                      |
                                      v
studio.game-edukatif-anak.my.id (PROPOSED) -> Cloudflare Access -> restricted Studio Worker
                                      |                         |
                         validated form + CAS revision         v
                                                   D1 founder_workspace
```

Keep the same repository but independent deployments:
- src/, public/, dist/, wrangler.jsonc: public game; never bundle admin or cloud schemas into dist.
- admin/: original loopback server and current fileStore; maintain tests as fallback.
- Future cloud-studio/worker.ts, store.ts, auth.ts, routes.ts, wrangler.jsonc and migrations/001_workspace.sql: separate authenticated admin runtime. No such active configuration exists in V0.10.2.
- Reuse admin/model.ts, admin/intelligence.ts, admin/intelligence-view.ts, admin/view.ts, src/analytics.ts and src/content-pack.ts for deterministic validation/derived insights/HTML. Refactor adapter so local Node request/response/storage and Workers Fetch API Request/Response/D1 are independent. Never make the game depend on the admin adapter.

## Data contract and D1 migration proposal (not applied)
One singleton workspace, <= 65,536 bytes UTF-8 JSON validated by the current validateWorkspace. Revision is monotonically increasing. SQL constraints defend against accidental extra rows or schema drift; application validation is still mandatory. Keep baseline and followup aggregate slots separate and carry existing duplicate rejection, fixed adult tallies, 10 manual readiness flags, allowlisted pack and review flags intact. No separate player table.

```sql
CREATE TABLE IF NOT EXISTS founder_workspace (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  revision INTEGER NOT NULL CHECK (revision >= 0),
  payload TEXT NOT NULL CHECK (length(CAST(payload AS BLOB)) <= 65536),
  CHECK (json_valid(payload)),
  CHECK (json_extract(payload, '$.schema') IS 'lmw-admin-workspace-v1'),
  CHECK (json_type(payload, '$.revision') IS 'integer'),
  CHECK (json_extract(payload, '$.revision') IS revision)
) STRICT;
```

- Absent row: return emptyWorkspace() in read-only view; initialize only through explicit reviewed mutation using INSERT with bound validated payload. Handle competing INSERT as 409, then reload. Validate loaded payload on every read; corrupt data -> fail closed and ask owner to restore a reviewed backup, never silently reset.
- Update atomically using `UPDATE founder_workspace SET revision = ?, payload = ? WHERE id = 1 AND revision = ?` with bound parameters. New revision = expected revision+1, validated again. If changed rows !=1, return stale/conflict 409; render current read-only workspace. Never auto-merge independent baseline/followup edits.
- Delete a report / reset workspace through explicit reviewed authenticated form, maintaining monotonic revision (replace payload with validated emptyWorkspace and new revision, not reset version to zero). Confirm with user, do not delete backups silently. Document applicable retention/backups/restore behavior before using real aggregate data. Keep D1 private through only the administrative Worker binding.
- Import existing local workspace only from founder-controlled export/backup reviewed for schema and duplicate data; no local filesystem upload or automatic sync. Do not copy .creator-local into repo or deploy. Start with fictional fixtures; verify roundtrip and recoverability before real reports.

## Security model
1. Separate Worker and hostname; Workers.dev and preview URLs disabled, or equivalently protected. Never route studio endpoints through the game's public Worker. Activate Access before introducing production DNS; protect **every** route including health, assets, export and API. Deny all except explicit permitted founder identity; MFA through identity provider; future roles only after separate review.
2. Worker verifies Access-authenticated identity using the documented Worker Access integration where available (verify authorization and role), or verifies signed Access JWT from the request against the correct team issuer, audience, signature, expiry and authorized identity. Never trust a user-supplied email or unsigned header. Missing/invalid identity or unavailable auth -> deny (not demo mode). No auth bypass for production/preview and no static report on public host. Do not log tokens or user data.
3. Host allowlist exact `studio.game-edukatif-anak.my.id`, HTTPS canonical origin, enforce exact Origin on all mutations; do not downgrade localhost Origin/Host checks in the existing server. Reject missing/opaque/cross-origin Origin. Cookie-authenticated POST also requires session-bound unpredictable CSRF token, validated server-side (signed expiring token bound to authenticated session or a secure session-bound nonce). Separate from Access authorization. Use HttpOnly/Secure/SameSite cookies where applicable, no wildcard CORS, no GET mutation, reject oversized or unexpected form fields and unsupported content types; bounded rate limits.
4. CSP restrictive with form-action same origin, no third-party scripts, no framing; no-store for HTML, API, downloads and redirects; nosniff; referrer safe same-origin policy that preserves native POST Origin. Avoid storing any admin payload/service worker cache on the device. Authenticated export must be adult-reviewed, strict content type/attachment, safe filenames, fixed CSV fields; no secrets in HTML. All admin routes, errors and logs avoid sensitive data.
5. D1 binding available only to Studio Worker. Secrets stored via Cloudflare configuration, never source, browser bundle or public build. Configure budget and request limits; no automatic paid-tier upgrade. Review backups/retention, incidents, rollback and revocation. Independent technical security and qualified privacy review remain mandatory before actual data.
6. Access identity is authentication for founder/admin, not evidence of verified parental consent. No automatic readiness flags. Keep game CSP/offline cache and local save unchanged.

## Route contract (all private)
| Route | Method | Authorization / result |
|---|---|---|
| / or /studio | GET | Access-authenticated read-only dashboard, no-store |
| /studio/health | GET | Authenticated generic health, never report data |
| /studio/import | POST | Founder + Origin + CSRF + revision + explicit reviewed aggregate + validateReport; duplicate/invalid/stale rejected |
| /studio/action | POST | Fixed action allowlist for current settings, flags, pack and aggregate deletion/reset + same guards |
| /studio/export/insights | POST | Reviewed revision, authenticated CSV, small-sample withholding, no-store |
| /studio/export/report/:batch | GET | Authenticated reviewed stored aggregate export (no writes) |
| /studio/export/pack | GET | Authenticated reviewed allowlisted pack (no writes) |

Prefer reusing existing form routes where compatible; these are contracts, not deployed URLs. No public ingest endpoint.

## Implementation slices (2–3 h/day, estimate only)
1. Day 1–2: extract shared pure validation/view services from local server, write Worker Fetch adapter and D1 CAS store, local test fixtures. Maintain all local regression checks.
2. Day 3–4: prototype local D1 migration and fixture data; server-side authentication interface with default deny, tests using a fake trusted provider only under test, CSRF/origin/host/session tests. Ensure no game/admin leakage and no real cloud requirement.
3. Day 5: owner reviews sample migration and screenshots, security/child privacy review, budget and rollback checklist. Validate proposed config with no remote resource.
4. After explicit separate founder authorization: create separate Worker + D1 with empty/fictional data, set Access policy and disable alternatives first, verify denial on untrusted/preview/alternate hosts. Then bind the approved custom domain. Pair production smoke tests with owner login, no-load interaction and native form submission. Import reviewed real aggregate only after separate approval.

## Acceptance gates
- Current 307 Vitest tests plus local admin 55 integration and 8 diagnostic HTTP checks still pass; new Worker/D1 fixture tests verify read-only sample (no real report), schema, bound SQL, stale update, insert race, corrupt data and deletion.
- Authorization default deny on absent/invalid/expired/wrong issuer/wrong audience JWT, wrong role, spoofed header, preview/prod alternative and unauthenticated API/download. Missing/opaque Origin, wrong host, bad CSRF, oversized payload, unexpected field, duplicate aggregate, GET mutation all fail. Native browser login + form POST and logout/revocation confirmed with fictional data.
- No request from child game renderer to Studio, no Studio source/assets/config/cache bundled into public dist, no guest save or 42-counter change.
- Verify no-store, CSV/TLS, least privilege, responsive layouts, accessibility, data retention/backups and rollback. Independent security and privacy/content review; no compliance claim from these tests. Device tests remain separate.

## Cost and official references
Use actual account quotas at deployment review. No paid resources authorized here. Workers Free/D1 Free are suitable candidates for small founder-only workloads subject to CPU, read/write and storage quotas; Access plan/identity provider availability must be checked. Set alerts and spending constraints before any paid use.
- Cloudflare Worker Access and protection options: https://developers.cloudflare.com/workers/configuration/cloudflare-access/
- Access JWT verification: https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/
- Worker custom domain: https://developers.cloudflare.com/workers/configuration/routing/custom-domains/
- D1 migrations and local development: https://developers.cloudflare.com/d1/reference/migrations/ and https://developers.cloudflare.com/d1/best-practices/local-development/
- D1 prepared statements: https://developers.cloudflare.com/d1/worker-api/prepared-statements/
- Pricing: https://developers.cloudflare.com/workers/platform/pricing/ and https://developers.cloudflare.com/d1/platform/pricing/

## Explicit release boundary
This file is a blueprint. No Worker handler, Wrangler cloud config, migration execution, token, D1 binding, deployment or connection to production exists in V0.10.2. All public deployment or public data changes await the founder's approval.
