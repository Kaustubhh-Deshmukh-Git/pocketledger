# CODE0.md - Agent operating rules

You are helping build **PocketLedger** (MERN personal finance tracker). Work on ONE chunk at a time from `PROMPTS.md`.

## Before every chunk
1. Read `CONTEXT.md`, then the spec files named in the chunk (`docs/sdd/*`).
2. Confirm the chunk's prerequisites are ticked in `CONTEXT.md`.

## While coding
- Implement ONLY what the chunk lists. Do not refactor unrelated files. Do not add packages the chunk does not name.
- Follow the spec's names, folder layout, response envelope and status codes exactly.
- ESM only, `.js` extensions on relative imports, async/await, no `var`.
- Never hard-code secrets. Read from `process.env` / `import.meta.env`.
- Never log passwords, tokens or request bodies.
- Every Entry/Budget query must be scoped by the logged-in user's id.
- Small, single-purpose functions. Comment the WHY, not the WHAT.
- If the spec and the prompt disagree, STOP and ask. Do not guess.

## Git
- **Do not run `git commit` or `git push`.** The developer commits after reviewing.
- Never touch `.env`.

## Finish every chunk by reporting
1. Files changed.
2. A 5-bullet plain-English explanation of what the code does and why.
3. The Verify commands to run.
4. The next chunk ID. Then wait.
