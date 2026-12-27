# CLAUDE.md — Claude Code entry point

Read root `AGENTS.md` for canonical engineering and safety rules. Read the documentation listed there using exact relative paths. Use the existing source and `bun.lock` (Bun 1.5.0 validated, declared in package.json); do not create a separate application.

As builder, execute only one accepted bounded task from `docs/06-OPERATIONS/TASKS.md`, run actual checks, and report changed files and limitations. As independent reviewer, inspect actual source and reproduce defects; avoid rewriting working features.

Run `bun install --frozen-lockfile`, `bun run build` and `bun run test` (Vitest). Do not use `bun test` or switch package managers. Read `docs/04-ENGINEERING/BUN_WORKFLOW.md`.

Start with `docs/05-PROMPTS/START_HERE.md`. Never claim deployment or passing tests without executed evidence. Do not enable paid services or publish.
