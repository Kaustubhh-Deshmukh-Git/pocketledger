# SDD Index - PocketLedger

Spec-driven development: the spec is the source of truth, the prompts execute it, the code follows both.

**Order of authority:** `docs/sdd/*` (what to build) -> `PROMPTS.md` (in what order) -> `CONTEXT.md` (where we are).
If the code and the spec disagree, fix one of them in the same commit. Never leave them out of sync.

| File | Purpose |
|---|---|
| 01-REQUIREMENTS.md | Problem, users, features, acceptance criteria, out of scope |
| 02-ARCHITECTURE.md | Stack, folder layout, request flow, conventions |
| 03-DATA-MODEL.md | Mongoose models, fields, indexes |
| 04-API.md | Every endpoint, validation rule, status code, response shape |
| 05-FRONTEND.md | Routes, pages, components, state, UX states |
| 06-TESTING.md | Test strategy, named test cases, manual QA checklist |
| 07-GIT-WORKFLOW.md | Branching, commit format, tags, push protocol |
| 08-CODE0-USAGE.md | How to use Code0, what to log, honesty rules |

Root files: `PROMPTS.md` (chunks), `CONTEXT.md` (progress), `CODE0.md` (agent rules), `CODE0_LOG.md` (usage log), `README.md` (submission README skeleton).
