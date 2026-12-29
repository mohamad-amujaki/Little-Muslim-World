# V0.10.3 — Creator Studio Cloud Edition (Bun Edition)
29 December 2026 · based on GitHub main merge commit 9ed44a88a1acb9a981e689dd2df67bcb26509ecc (V0.10.2). Separate cloud runtime, **not provisioned or deployed** by this increment.

## What runs where
Public game root Worker (`wrangler.jsonc`) is unchanged: assets only, no D1/auth/network analytics. Existing local Creator Studio Pro remains loopback only; both local and cloud transport reuse `admin/actions.ts` and the existing 42-counter schema, 25 learning insights, 10 readiness checks, fixed feedback categories, report/pack/CSV exports. Cloud uses a separate Fetch Worker at proposed exact canonical host `https://studio.game-edukatif-anak.my.id`, separate singleton D1 database, and Access Allow policy. No child accounts, identifiers, network capture or automatic transfer of game/player data. Founder manually imports reviewed aggregate JSON; no real data until approved review. No raw report in log or cookie. No game/server state migration.

- `cloud-studio/worker.ts`: all routes, including health, redirects, errors and exports, require verified Access JWT and exact origin/host. No local bypass, no CORS, no GET mutations. Body stream capped at 64 KiB; duplicate/extra fields rejected. Sensitive responses no-store, no framing, no external resource, same-origin referrer/form policy. POST token uses random nonce + HMAC over verified JWT digest, capped to 15 min and JWT expiry. A refreshed Access session requires a fresh page. Rate limit binding uses one constant founder key (no email/IP in app limit key); 60 requests/min per Cloudflare location, approximate, not a global strict limit. Missing limiter/DB/default config fails closed.
- `cloud-studio/auth.ts`: RS256 signature verified using pinned team issuer's official JWKS endpoint, no redirect; check issuer, exact application AUD, expiry, iat/nbf, app type, nonempty subject and exact configured founder email. No trust of email headers, unverified claims or service tokens. One bounded key set cached 60 seconds; mismatched/unknown keys fail closed, login may briefly need retry after rotation. JWT and secret never rendered/logged. Access edge remains necessary for session revocation and logout; /studio/logout guarded POST redirects to Access logout endpoint. A copied valid bearer JWT may remain cryptographically valid until expiry; never expose it; set short Access sessions, enforce MFA, verify real revocation. Security review required.
- `cloud-studio/store.ts` + `migrations/0001_workspace.sql`: exact v1 workspace validation on every read and write, bound parameters, one row, no init on GET, conditional INSERT or UPDATE revision CAS, stale edits return 409, corrupted payload fails closed, reviewed reset increments revision. Delete/reset is logical replacement; backup/retention/restore policies separate. SQLite and D1 prepare/run contracts tested locally with fixture and real SQLite; actual D1 runtime is still not verified.
- `cloud-studio/wrangler.example.jsonc`: deliberately non-live template with invalid placeholders, empty routes, workers.dev and previews off, observability disabled. Never commit account bindings/private config, secret, report, local workspace or real founder email. No remote resources created from this template.

## 1. Manual deployment of current public game (V0.10.2)
On a trusted founder machine, before switching to this development branch:
```sh
git switch main
git pull --ff-only origin main
bun install --frozen-lockfile
bun run build
bun run test
bun run pwa:verify
bunx wrangler login
bunx wrangler whoami
bunx wrangler deploy --config wrangler.jsonc
```
Confirm selected Cloudflare account and existing target `little-muslim-world`, custom domain preserved. Do not deploy if the target differs, requests paid upgrade, or would replace another route. Record deployment/version ID and test the existing game from a fresh browser session. The environment lacked an authenticated Wrangler/Cloudflare account; the actual manual deployment has not been performed by the assistant. Do not share tokens or login codes in chat. If the latest main has since moved, check package version or use the exact V0.10.2 merge commit for this deployment.

## 2. Local development (no cloud connection)
```sh
bun install --frozen-lockfile
bun run build
bun run test
bun run creator:cloud:verify
bun run creator:cloud:preview
bun run creator:admin:verify
bun run creator:admin:browser:verify
```
Generated Cloud preview is fictional read-only HTML with no sign-in, submitted form, export, or network. Existing local server: `bun run creator:admin` then localhost /studio/. `creator:cloud:build` type-checks the Worker, bundles browser-target ESM, checks no Node/Bun runtime imports and no cloud auth/DB markers in game JS. The unit suite signs ephemeral RSA test JWTs; fixtures never ship with the worker. SQLite smoke uses Bun in-memory SQLite and SQL migration, not actual D1/Workerd.

## 3A. Assisted provisioning (recommended for the founder)

The V0.10.3 source was merged in PR #4 (main c46f1ae9051e5dd017f0fd4d968d6843c3673385). The founder reported the V0.10.2 public game deployed successfully. That is not evidence of live Cloud Studio; the separate Studio activation and remote QA gate remains open.

From the repository root on the founder's trusted machine, use the committed helper `Little-Muslim-World-Studio-Provision-v0.10.3.ts` with Bun 1.5.0 and your own authenticated Wrangler. Fetch the provisioning branch and review before running. The helper permits the reviewed 700ba9b source and its descendants only when deployable code remains identical and the relevant source worktree is clean. Do not copy private configuration or credentials to the repository.

1. Follow the Access configuration in §3 step 1 first. In the Cloudflare dashboard verify the exact hostname (all paths), founder-only Allow with MFA, no Bypass or broad policy. Create D1 via the helper (or confirm an existing empty intended Studio database); do not reuse a game database. Use the approved Free plan account.
2. Run the local verification steps in §2, then:

```sh
bun Little-Muslim-World-Studio-Provision-v0.10.3.ts self-test
bun Little-Muslim-World-Studio-Provision-v0.10.3.ts prepare
```

Enter the Account ID, Access team issuer, AUD, exact founder email and unused rate-limit namespace locally. Confirm each operation explicitly. If an ignored private config already exists, the helper stops; use the manual runbook to inspect and resume rather than overwriting it. The prepare mode creates or identifies D1, migrates local/remote schema, checks the workspace is empty, deploys the separate Worker with zero public routes and sets a generated CSRF secret via stdin. Check for `STUDIO_PREPARED` and independently confirm zero public domains and alternate URLs in the dashboard.

3. Only after confirming Access policy and the private Worker, use:

```sh
bun Little-Muslim-World-Studio-Provision-v0.10.3.ts activate
bun Little-Muslim-World-Studio-Provision-v0.10.3.ts verify
```

Activation attaches only the Studio hostname, then tests anonymous routes with redirect following disabled and no cookies. Wait for DNS if necessary. `ANONYMOUS_ACCESS_GATE_PASS` means the tested unauthenticated routes redirect to the configured Access issuer; it is not an authentication, privacy or security certification. Test founder MFA, non-founder denial, logout/revocation and fictional import/export in a real browser. If any anonymous route is exposed, stop, do not import real data, and remove the Studio custom domain (the helper attempts removal on unexpected 2xx during activation):

```sh
bun Little-Muslim-World-Studio-Provision-v0.10.3.ts disable
```

Check the dashboard after any failed/uncertain command. Do not change the public game Worker, delete D1, or share credentials. The manual configuration below remains available; the helper's self-test does not contact Cloudflare or prove real Wrangler compatibility.

## 3. Cloud configuration — founder-controlled, no public path until protected
1. Review Free plan quotas and budget in dashboard. Create D1 `little-muslim-world-studio` in own account with no real data. Create new self-hosted Zero Trust Access application for exact hostname `studio.game-edukatif-anak.my.id` (all paths), Allow rule only founder email with trusted MFA IdP; no Bypass, service token or broad everyone rule. Set short session, e.g. 30 minutes where available. Copy team issuer and app AUD. Check DNS ownership; do not change game domain.
2. Copy template to ignored file:
```sh
cp cloud-studio/wrangler.example.jsonc cloud-studio/wrangler.private.jsonc
```
Replace DB id, issuer, AUD and exact founder email in the private file. Confirm unique account-specific rate-limit namespace (choose a different positive integer if used). Keep all routes empty, previews and workers.dev disabled. In PowerShell use Copy-Item. Check config against Wrangler's current schema and account capabilities before creating anything. Never commit that file. Use the root Bun workflow with Wrangler CLI via bunx.
3. Test isolated migration with local Wrangler, if available:
```sh
bunx wrangler d1 migrations apply little-muslim-world-studio --config cloud-studio/wrangler.private.jsonc --local
```
No insecure loopback login bypass. Unit tests run with signed fixture keys; use real Access protected staging for actual edge browser authentication.
4. If founder approves remote resources, apply empty schema:
```sh
bunx wrangler d1 migrations apply little-muslim-world-studio --config cloud-studio/wrangler.private.jsonc --remote
bunx wrangler deploy --config cloud-studio/wrangler.private.jsonc
bunx wrangler secret put CSRF_SECRET --config cloud-studio/wrangler.private.jsonc
```
Use a cryptographically random secret >=43 chars (e.g. locally generate 32 random bytes encoded base64url); paste only into the protected CLI prompt, not chat or source. Initial deploy has no route and absent secret denies all. Confirm account/Worker name, disabled alternate URLs and no routes. No actual reports. If any Access configuration is incomplete, stop.
5. Only after Access policy is enabled and verified, add one `"routes": [{"pattern":"studio.game-edukatif-anak.my.id","custom_domain":true}]` entry to the private config. Keep previews off and workers.dev false. Deploy again with private config; this must not redeploy root game Worker. Verify in private browser that anonymous /studio/, /studio/health, export and POST are denied or sent to Access, no alternate host/preview access. Founder signs in using MFA, verifies bilingual page, review fixture report, export/delete, logout and revocation. Test forged headers, Origin, CSRF, stale revision, oversized body, unknown field and denied accounts. Confirm no real reports until independent review.
6. Monitor usage in Cloudflare account, do not log JWTs or report bodies; document retention and backup, export reviewed aggregates, restrict access/revoke sessions, validate restore in separate database. To disable Studio, remove custom domain route only; leave public game alone. Rollback Studio Worker to reviewed version only; Access policy remains in front; D1 schema not automatically reverted.

## References (official docs; reviewed 29 December 2026)
- https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/
- https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/application-token/
- https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/
- https://developers.cloudflare.com/d1/worker-api/return-object/
- https://developers.cloudflare.com/d1/reference/migrations/
- https://developers.cloudflare.com/workers/configuration/routing/custom-domains/

Actual Worker runtime, Access policy, D1 deployment, Cloudflare billing/quotas, native browser sign-in, revocation/edge CSRF, device testing and qualified child privacy/security review remain separate open gates. No compliance or public readiness claim. No public cloud deployment or automatic ingest code.
