# First session — Bun Edition v0.8: copy a prompt to the chosen coding agent

Use the Bun package manager and single `bun.lock`; use `bun run test` to execute Vitest, not `bun test`. Keep Node.js for tooling. The app is now prototype v0.8. First priority: P21 adult companion/export actual-device and privacy QA; retain P19 Arabic learning/qualified content, P17 personalization, P16 quest and P14 exploration verification.

## Prompt A — baseline builder (Codex or Claude Code)
```text
You are the builder for Little Muslim World. Work in the existing repository.
Read AGENTS.md, CLAUDE.md, README.md, docs/README.md and the canonical product,
GDD, architecture, child-safety, QA and tasks documents linked there.
Use Bun as the only package manager; respect packageManager in package.json.
Inspect actual source before planning. Run bun install --frozen-lockfile, bun run build, bun run test, bun run assets:verify and bun run world:verify
if not already run for this checkout. Report actual results, dependencies,
verified risks, and any limits of your environment.
Do not edit gameplay, add features, install paid services or deploy yet.
Recommend the single highest priority bounded task for V0.8 from
docs/06-OPERATIONS/TASKS.md, with acceptance criteria and a 2–3 hour plan.
Distinguish physical-device testing needed from tests you actually ran.
Wait for founder approval before implementing.
```

## Prompt B — implementation (after approval)
```text
Implement only the founder-approved task ID [TASK ID].
Use the acceptance criteria from docs/06-OPERATIONS/TASKS.md and the
agreed task plan. Preserve child safety, localization, guest save,
keyboard/touch alternatives and fallback behavior. Work on existing source.
Run bun run build and bun run test, plus targeted checks where available.
Update the task board and QA evidence. List changed files, tests/limitations,
and the next recommended step. Do not deploy or activate paid services.
```

## Prompt C — independent reviewer (use a different coding agent)
```text
Review the current repository and recent changes independently.
Read AGENTS.md, CLAUDE.md, docs/QA_REPORT.md and the approved task.
Inspect actual source and run available checks. Focus on correctness, mobile
behavior, WebGL/fallback, accessibility, data integrity, security and child
safety. Report P0/P1/P2/P3 findings with file/line, evidence, impact, fix
recommendation and verification. Distinguish verified defects from risks.
Do not make code changes in this initial review. Wait for founder approval.
```

Read MASTER_PROMPT.md for the full product context. Do not request all ten mini-games in a single implementation session.
