# Codex & Claude Code — setup

The extracted `Little-Muslim-World` directory is the shared workspace. The canonical agent instruction files are the root `AGENTS.md` and `CLAUDE.md`, not copies inside docs. This avoids conflicting instructions. Install and use Bun as the canonical package manager; keep Node.js available for Node-oriented tooling. See [Bun workflow](BUN_WORKFLOW.md).

## Recommended workflow
1. Founder opens and tests the prototype (README options A/B).
2. Open root folder in the chosen coding agent. If using command-line agents, open terminal there and start the already installed agent.
3. Ask builder to read root instructions and run `bun install --frozen-lockfile`, `bun run build`, and `bun run test` (Vitest). Do not use `bun test` or regenerate another lockfile. Review findings. Founder approves one P0/P1 task.
4. Builder implements, runs tests and documents changes. Use Git locally if available.
5. Start second agent as reviewer with read-only initial scope. Resolve P0/P1 independently; only let it edit after agreeing with findings.
6. Retest and commit stable increments. Avoid concurrent edit conflicts and automatic public deployment.

The repository does not install either AI tool or configure a paid subscription. Use accounts and tools already available to the founder; do not put credentials or secrets in source.

## V0.9 update
V0.9 P23 actual-device QA is next; include bun run pwa:verify. Use updated START_HERE.md.
