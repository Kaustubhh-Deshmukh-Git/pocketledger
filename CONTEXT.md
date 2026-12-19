# CONTEXT.md - Living project state (read this FIRST every session)

**Project:** PocketLedger - personal finance tracker (MERN)
**Source of truth:** `docs/sdd/*` (spec) -> `PROMPTS.md` (order) -> this file (progress)
**Stack:** React + Vite (JS), Express 4 (ESM), MongoDB/Mongoose 8, JWT + bcryptjs, Recharts, Vitest
**Branching:** trunk-based. Commit and push to `main` after EVERY chunk.

## Rules that never change
1. Follow the spec's file names, folder layout, response envelope and status codes.
2. JavaScript with ES modules. No TypeScript, no Redux, no external AI APIs.
3. Response envelope: `{ success: true, data }` / `{ success: false, message, errors? }`.
4. Every Entry/Budget query is scoped by the logged-in user.
5. No secrets in git. `.env` stays local.
6. After each chunk: verify, explain-back, tick the box, commit with the given message, push.

## Progress

### Part 0 - Setup
- [x] S0 - Bootstrap repository and GitHub
- [x] S1 - Code0 setup and first understanding pass

### Part 1 - Backend
- [x] B1 - Server foundation
- [x] B2 - User model and JWT utilities
- [x] B3 - Auth endpoints
- [x] B4 - requireAuth middleware and /me
- [x] B5 - Entry model and CRUD
- [x] B6 - Entry list: filters, search, sort, pagination
- [x] B7 - Budget endpoints
- [x] B8 - Monthly summary
- [x] B9 - Security hardening
- [x] B10 - Test setup and auth tests
- [x] B11 - Entry tests
- [x] B12 - Budget and summary tests, review, tag v0.1.0

### Part 2 - Frontend
- [x] F0 - Scaffold Vite React app
- [x] F1 - API client and AuthContext
- [x] F2 - Routing, protected routes, layout
- [x] F3 - Login and Register pages
- [x] F4 - Entries list with filters and pagination
- [x] F5 - Create, edit, delete entries
- [x] F6 - Dashboard
- [x] F7 - Budget page and overspend alerts
- [x] F8 - Loading, empty, error states, polish
- [x] F9 - Frontend tests, tag v0.2.0

### Part 3 - Finish
- [ ] Q1 - Integration QA and bug hunt
- [x] Q2 - Security review and fixes
- [ ] Q3 - README, screenshots, Code0 section
- [ ] Q4 - Final checks, tag v1.0.0, submit

### Optional (only if ahead of schedule)
- [x] E1 - Rule-based insights
- [ ] E2 - Deploy

## Current chunk
`Q3` (update this line when you finish a chunk)

## Decisions / deviations
- (Q3) `README.md` completed with verified test totals (`34/34` server, `10/10` client), Mermaid architecture diagram, env var names, Code0 log summary, and limitations; screenshots in `docs/screenshots/` marked `[CHECK]` pending manual `Q1` capture.
- (S1) Clarified `docs/sdd/02-ARCHITECTURE.md` (`requireAuth` before `validate`, added missing component/middleware filenames) and `docs/sdd/04-API.md` (UTC inclusive `from`/`to`, `PUT /api/entries/:id` omitted optional defaults, `Salary`/`Freelance` excluded from `PUT /api/budget`, summary edge cases and `month` regex).
- (S0) Using non-SRV replica-set `mongodb://` URIs in local `server/.env` because Node `v24.15.0` reports `dns.getServers() === ['127.0.0.1']` on this machine, causing `querySrv ECONNREFUSED` for `mongodb+srv://`.
