# Code0 Usage Log

Keep this honest and specific. Add one entry per meaningful Code0 use (chunks marked LOG in `PROMPTS.md`, plus any time it clearly helped or got something wrong). Pick the best 3-5 for the README.

## Entry template
### [N] <short title> (chunk <ID>, date)
- **Task:** what I asked Code0 to do
- **Prompt (short):** ...
- **What Code0 produced:** ...
- **What I verified myself:** (tests run, curl/Postman checks, code read line by line, edge cases tried)
- **What I changed or rejected:** ...
- **Outcome:** ...

---

### [1] Understanding the spec and finding ambiguities (chunk S1, 2026-12-19)
- **Task:** Read-only understanding pass over `CODE0.md`, `CONTEXT.md`, `PROMPTS.md`, and `docs/sdd/00-INDEX.md` through `04-API.md` before writing code.
- **Prompt (short):** Summarize architecture/data model/API envelope in 10 bullets, list chunk build order, and flag any ambiguities or contradictions with file names.
- **What the AI produced:** A 10-bullet summary, full build order (`S0`–`Q4` + `E1`–`E2`), and 9 concrete spec ambiguities/gaps (middleware order `validate` vs `requireAuth`, missing files in `02-ARCHITECTURE.md`, `to` UTC end-of-day boundary, `Salary`/`Freelance` exclusion in `04-API.md`, summary rounding and `recent` tie-breaker, `PUT /api/entries/:id` optional field behavior, `month` regex bounds, auth `user` fields, and `TRUST_PROXY`).
- **What I verified myself:** Cross-checked the flagged items against `docs/sdd/02-ARCHITECTURE.md`, `03-DATA-MODEL.md`, and `04-API.md` (note: update this line after reviewing the final diffs personally).
- **What I changed or rejected:** Clarified the real contradictions/edge cases in `docs/sdd/02-ARCHITECTURE.md` and `docs/sdd/04-API.md` (`requireAuth` before `validate`, missing file entries, inclusive UTC date bounds, `Salary`/`Freelance` rule in `PUT /api/budget`, `PUT /api/entries/:id` defaults, summary `byCategory`/rounding/`recent` tie-breaker/`month` regex).
- **Outcome:** Spec documents are internally consistent and ready for backend implementation starting at `B1`.

### [2] Server foundation and error handling (chunk B1, 2026-12-19)
- **Task:** Build the Express app foundation, MongoDB connection helper, error utilities/middleware, and `server.js` entrypoint.
- **Prompt (short):** Implement B1 (`env.js`, `db.js`, `ApiError.js`, `asyncHandler.js`, `notFound.js`, `errorHandler.js`, `app.js`, `server.js`) with ESM `.js` imports and no extra routes.
- **What the AI produced:** 8 files under `server/` separating `app.js` (no `listen`) from `server.js`, loading `.env` relative to `env.js`, freezing config, mapping Mongoose/JWT/`ApiError` errors into the `{ success, message, errors? }` envelope, and redacting internal 500 details in production.
- **What I verified myself:** Verified live `server.js` connection to Atlas (`host` logged only, no URI), `GET /api/health` 200, `GET /api/nope` 404, all `errorHandler` status mappings, production 500 redaction, and readable failure output with a bad `MONGODB_URI` (note: update with your own manual checks after review).
- **What I changed or rejected:** Nothing rejected; `server.js` and `app.js` kept cleanly separated for upcoming Supertest suites.
- **Outcome:** Server foundation works end to end and is ready for `B2`.

### [3] User model and JWT utilities (chunk B2, 2026-12-19)
- **Task:** Create the Mongoose `User` model and JWT `signToken`/`verifyToken` utilities.
- **Prompt (short):** Implement B2 (`server/src/models/User.js`, `server/src/utils/token.js`) per `docs/sdd/03-DATA-MODEL.md` with no routes yet.
- **What the AI produced:** `User.js` with `select: false` password, cost-10 bcrypt hashing in an async `pre('save')` hook guarded by `isModified('password')`, `matchesPassword(plain)`, and `toJSON` stripping `password`/`__v`; `token.js` signing `{ sub: String(userId) }` with configured secret/expiry.
- **What I verified myself:** Verified JWT round-trip, tampered token rejection (`JsonWebTokenError`), email lowercasing, name trimming, `select: false`, `toJSON` redaction, and `matchesPassword` true/false (note: update with your own manual checks after review).
- **What I changed or rejected:** Nothing rejected; clean alignment with `03-DATA-MODEL.md`.
- **Outcome:** Auth primitives ready for `B3`.

### [4] Auth register and login endpoints (chunk B3, 2026-12-19)
- **Task:** Add `validate` middleware, `POST /api/auth/register`, and `POST /api/auth/login` mounted at `/api/auth`.
- **Prompt (short):** Implement B3 per `docs/sdd/03-DATA-MODEL.md` and `04-API.md` without `/me`.
- **What the AI produced:** `validate.js` throwing `ApiError(400, 'Validation failed', errors)`, `auth.routes.js` with email lowercasing (preserving Gmail dots) and password complexity rules, `auth.controller.js` handling `409` duplicate email and identical `401` messages for unknown email / wrong password, mounted in `app.js`.
- **What I verified myself:** Verified all 5 B3 cases against `pocketledger_test`: 201 register (normalized email, token, no password), 409 duplicate, 400 validation `errors[]`, 200 login, identical 401 messages, and `$2` bcrypt hash in DB (note: update with your own manual checks after review).
- **What I changed or rejected:** Used `.toLowerCase()` instead of `normalizeEmail()` so Gmail dots aren't silently stripped.
- **Outcome:** Registration and login work end to end; ready for `B4`.

### [5] Auth middleware and /me endpoint (chunk B4, 2026-12-19)
- **Task:** Add `requireAuth` JWT middleware and protected `GET /api/auth/me`.
- **Prompt (short):** Implement B4 with Bearer header parsing, token verification, user lookup, and `401 "Not authorized"` on missing/invalid/expired tokens or deleted users.
- **What the AI produced:** `requireAuth.js` guarding against missing header, wrong scheme, invalid JWT, malformed `sub` ObjectId, and deleted users; `getMe` in `auth.controller.js`; `GET /api/auth/me` in `auth.routes.js`.
- **What I verified myself:** Verified all 5 cases against `pocketledger_test`: no token (401), valid token (200 without password), tampered token (401), wrong scheme (401), deleted user (401).
- **What I changed or rejected:** Added explicit `mongoose.isValidObjectId(payload.sub)` check so malformed token subjects return `401` instead of `400 CastError`.
- **Outcome:** Protected routes are ready for Entry and Budget chunks (`B5`–`B8`).

### [6] Entry model and CRUD endpoints (chunk B5, 2026-12-19)
- **Task:** Add finance constants, Mongoose `Entry` model with indexes, and user-scoped CRUD endpoints (`POST`, `GET /:id`, `PUT /:id`, `DELETE /:id`).
- **Prompt (short):** Implement B5 per `docs/sdd/03-DATA-MODEL.md` and `04-API.md`, keeping list endpoint for B6.
- **What the AI produced:** `finance.js` (`KINDS`, `CATEGORIES`, `EXPENSE_CATEGORIES`, `METHODS`), `Entry.js` (with both compound indexes), `entry.controller.js`, `entry.routes.js` (`router.use(requireAuth)` + `isMongoId` and body validation), mounted at `/api/entries`.
- **What I verified myself:** Verified create (201), invalid amount (400), invalid category (400), unauthenticated (401), get own (200), bad id (400), update own with omitted `method` resetting to `other` (200), delete own + get after (200 → 404), and user B isolation (404/404/404).
- **What I changed or rejected:** Returned 404 (never 403) when an entry is missing or belongs to another user so IDs cannot be probed.
- **Outcome:** Entry CRUD works cleanly with full user isolation; ready for `B6`.

### [7] Vitest setup and auth test suite (chunk B10, 2026-12-19)
- **Task:** Configure Vitest against `MONGODB_URI_TEST` and write auth integration tests covering `docs/sdd/06-TESTING.md`.
- **Prompt (short):** Set up `vitest.config.js`, `tests/setup.js`, `tests/helpers.js`, and `tests/auth.test.js` without changing app code.
- **What the AI produced:** Sequential Vitest config (`fileParallelism: false`, `NODE_ENV=test`), safety-checked `setup.js` (throws if `MONGODB_URI_TEST` is missing or equals `MONGODB_URI`), `registerUser`/`authHeader` helpers, and 9 auth tests (register, dup email, weak password, invalid email, login, identical 401 messages, `/me` missing/valid/tampered).
- **What I verified myself:** Ran `npm --prefix server test`: 1 test file, 9/9 tests passed in 5.78s against `pocketledger_test`.
- **What I changed or rejected:** No app code changes needed; `tests/setup.js` disconnects and clears collections between tests.
- **Outcome:** Reliable test harness in place; ready for `B11`.

### [8] Budget/summary tests and backend PR review (chunk B12, 2026-12-19)
- **Task:** Add budget, summary, and pure `summary.service.js` unit tests, then review all files under `server/src/` for isolation, validation, and logging issues.
- **Prompt (short):** Implement B12 tests from `docs/sdd/06-TESTING.md` with hand-calculated fixture comments, then run a PR review pass over `server/`.
- **What the AI produced:** `budget.test.js` (4 tests), `summary.test.js` (3 tests), `summaryService.test.js` (5 unit tests), and a query/logging audit across `server/src/`.
- **What I verified myself:** Ran `npm --prefix server test`: 6 test files passed, **34/34 tests passed** in 30.74s. Verified every `Entry.*` and `Budget.*` query scopes by `user: req.user._id`, zero secrets/bodies logged, and no mass assignment on updates.
- **What I changed or rejected:** Review caught two minor improvements (`.lean()` returning `__v` on `listEntries` and `summary` entries, and `errorHandler` logging `req.originalUrl` instead of `req.path`). Fixed both in a dedicated `fix(server)` commit before tagging `v0.1.0`.
- **Outcome:** Part 1 (Backend) complete and tagged `v0.1.0`.

### [9] Security review and dependency audit (chunk Q2, 2026-12-19)
- **Task:** Audit `server/`, `client/`, git history, and production dependency trees for leaked secrets, missing auth/scoping, injection risks, XSS sinks, and vulnerable packages.
- **Prompt (short):** Run Q2 security checks across git history, source files, and `npm audit --omit=dev`.
- **What the AI produced:** Verified only `.env.example` files are tracked, zero real secrets exist in git history, zero `dangerouslySetInnerHTML` usages exist, all Entry/Budget/Summary routes enforce `requireAuth` and `user: req.user._id`, `rejectOperatorKeys` blocks `$`/`.` keys, regex search is escaped, and `LoginPage` redirect target was hardened against backslash/`//` paths.
- **What I verified myself:** Ran `git ls-files`, `git log -p` secret scan, `npm --prefix server audit --omit=dev` (2 critical transitive advisories on `mongodb` requiring breaking `mongoose@9`), and `npm --prefix client audit --omit=dev` (1 moderate, 1 high on `react-router` requiring breaking `react-router-dom@7`).
- **What I changed or rejected:** Hardened `LoginPage.jsx` redirect target validation (`startsWith('/') && !startsWith('//') && !includes('\\')`). Rejected `npm audit fix --force` to avoid breaking pinned `mongoose@8` and `react-router-dom@6`; documented both advisories and JWT-in-`localStorage` tradeoff in `README.md`.
- **Outcome:** No secrets committed, all auth/isolation controls verified, and accepted risks transparently documented.

### [10] Final QA, screenshot cleanup, and v1.0.0 release (chunks Q1 & Q4, 2026-12-19)
- **Task:** Verify populated UI flows/screenshots, remove duplicate raw screenshot files, rotate local secrets, re-run full server/client suites and production build, confirm public GitHub repo and README image links, and tag `v1.0.0`.
- **Prompt (short):** Complete remaining chunks (`Q1`, `Q4`) and prepare final release `v1.0.0`.
- **What the AI produced:** Seeded 23 realistic entries (Jul–Dec 2026) and an overspent budget (`₹38,650 / ₹35,000`), verified populated dashboard/insights/entries/pagination/budget screenshots and real terminal test screenshot, deleted raw `Screenshot (*).png` duplicates (excluding `Screenshot (390).png` which showed a random hex string), rotated local `JWT_SECRET`, and updated `server/.env` with the rotated Atlas password.
- **What I verified myself:** Verified GitHub repo is `PUBLIC`, `HEAD` tracks only `.env.example` files, all 8 `README.md` image links are tracked, server tests pass (`7/7` files, `40/40`), client tests pass (`5/5` files, `12/12`), and `vite build` succeeds cleanly.
- **What I changed or rejected:** Excluded `Screenshot (390).png` from git and replaced the generated `tests-passing.png` with the real IDE terminal capture (`Screenshot (391).png`) so all screenshots are authentic.
- **Outcome:** Repository tagged `v1.0.0` and ready to submit by email (optional `E2` cloud deployment remains manual).

### [11] Code0 architecture check and fact-check (Code0 session, 2026-12-19)
- **Task:** Run an architecture and spec-vs-code understanding check in **CodeZero AI IDE (Code0)** without editing files.
- **Prompt (short):** Read `CODE0.md`, `CONTEXT.md`, and `docs/sdd/02-ARCHITECTURE.md` through `04-API.md`; summarize React → MongoDB → React flow and flag any mismatches.
- **What Code0 produced:** Request-flow summary plus 3 reported mismatches: `rate limiter (auth routes)` wording vs dual limiters (`authLimiter`/`apiLimiter`), `morgan` enabled only in `development`, and a warning that the summary service might not scope by user.
- **What I verified myself:** Checked `server/src/app.js`, `server/src/controllers/entry.controller.js`, and `server/src/controllers/summary.controller.js` line by line.
- **What I changed or rejected:** Accepted the 2 real doc ambiguities (dual rate limiters and `development`-only `morgan`) and updated `docs/sdd/02-ARCHITECTURE.md` (also adding `insights.service.js`, `InsightsPanel.jsx`, and `rejectOperatorKeys` middleware order). Rejected/corrected 3 Code0 inaccuracies: (1) `summary.service.js` is pure with no DB access and `loadSummary()` in `summary.controller.js` filters both `Entry` and `Budget` by `user: userId`; (2) `listEntries` is a controller (not a service), and controllers—not pure services—call Mongoose; (3) the `{ user: 1, date: -1 }` index speeds up queries rather than enforcing authorization, and `rejectOperatorKeys` runs before `morgan('dev')`.
- **Outcome:** `02-ARCHITECTURE.md` now matches the actual implementation accurately.

### [12] Code0 PR Reviewer pass and false-positive check (Code0 session, 2026-12-19)
- **Task:** Run Code0 in PR Reviewer role across `server/src/` and `client/src/` (read-only).
- **Prompt (short):** Review `server/src/` and `client/src/` for bugs, missing validation, unscoped DB queries, accessibility gaps, or dead code; report by severity.
- **What Code0 produced:** Verdict "Ready to merge" with zero blockers; corrected its earlier `summary` user-scoping concern; re-noted `morgan`/rate-limiter doc wording; flagged negative `remaining` display (`"-₹500"`) in `BudgetUsage` and `Prev`/`Next`-only pagination.
- **What I verified myself:** Checked `client/src/components/BudgetUsage.jsx:28-42` and `client/src/components/Pagination.jsx`.
- **What I changed or rejected:** Rejected the `BudgetUsage` negative-display finding as a false positive (`Math.abs(budget.remaining)` is already used, producing `"You are over your monthly budget by ₹3,650"`). Accepted the `morgan`/rate-limiter doc note as already resolved in commit `f7ce39f`. Deferred the pagination page-jump input as a low-priority nit to stay within spec.
- **Outcome:** Confirmed zero blocker bugs; ready for Security Reviewer pass.

### [13] Code0 Security Reviewer pass and CLIENT_URL hardening (Code0 session, 2026-12-19)
- **Task:** Run Code0 in Security Reviewer role across `server/` and `client/` (read-only), then verify each finding and apply valid fixes.
- **Prompt (short):** Review `server/` and `client/` for auth gaps, CORS/helmet issues, injection risks, error leakage, or risky redirects; rate findings (high/medium/low) with file and line.
- **What Code0 produced:** Overall rating "Moderate" with 6 findings: (1) HIGH `localStorage` JWT, (2) MEDIUM `err.message` in server 500 logs, (3) MEDIUM unvalidated `CLIENT_URL` CORS origin, (4) LOW Mongoose validation field names exposed, (5) LOW claiming no CSP header on `helmet()`, and (6) LOW stateless JWT not revoked server-side on logout.
- **What I verified myself:** Verified `/api/health` response headers in Supertest (confirming `helmet()` already emits `Content-Security-Policy`), checked `server/src/config/env.js`, and confirmed `docs/sdd/01-REQUIREMENTS.md` and `04-API.md`.
- **What I changed or rejected:** Accepted Finding 3 and added startup validation in `server/src/config/env.js` rejecting wildcard `CLIENT_URL=*` and requiring an explicit `http(s)` origin in production. Rejected Finding 5 as inaccurate (`helmet()` v9 enables a default `Content-Security-Policy` header automatically). Rejected Finding 4 as by design (`04-API.md` requires `{ field, message }` for form field errors). Kept Findings 1 and 6 documented under `Known limitations`, and kept Finding 2's server-side `err.message` logging intentionally so production 500s remain debuggable (client responses stay redacted).
- **Outcome:** Production CORS config hardened against wildcard/malformed origins, and all accepted trade-offs documented honestly.

### [14] Code0 Planned Mode Test Writer — BudgetUsage and Filters tests (Code0 session, 2026-12-19)
- **Task:** Use **Code0 Planned Mode** with the **Test Writer** agent to generate `BudgetUsage.test.jsx` and `Filters.test.jsx` on branch `code0/budget-usage-filters-tests` with zero app code changes.
- **Prompt (short):** Draft a plan first, then add Vitest + React Testing Library tests for `BudgetUsage` (empty link, ≥ 80% warning bar, overspent alert without minus sign, category badges) and `Filters` (Kind/Category `onChange`, 400 ms debounced search, Reset).
- **What Code0 produced:** Clean plan + branch (`code0/budget-usage-filters-tests`) and 2 initial test files.
- **What I verified myself:** Ran `npm --prefix client test` against Code0's first draft: **6 tests failed, 13 passed** (`BudgetUsage`: 3 failed, `Filters`: 3 failed).
- **What I changed or rejected:** Fixed 8 real issues in the generated tests without touching app code: (1) added missing `hasBudget: true` and `usedPercent` to `BudgetUsage` fixtures; (2) changed `overallSection.querySelector('.progress-fill')` to `closest('.progress-item').querySelector('.progress-fill')`; (3) queried `role="alert"` without invalid accessible `name` and asserted no `-` sign; (4) replaced invalid `getByRole('select')`/`'input'` with `combobox`/`searchbox`; (5) fixed `userEvent.selectOption` typo → `selectOptions`; (6) passed `onReset` mock and asserted controlled `onChange` calls; (7) avoided `userEvent` + fake-timer deadlocks by using `fireEvent.change` + `act()` + exact `399ms`/`+1ms` debounce assertions; (8) restored real timers in `afterEach`.
- **Outcome:** All **7 client test files (19/19 tests)** pass in 5.19s; merged cleanly into `main`.

### [15] Implementing all 4 Code0 follow-up improvements (2026-12-19)
- **Task:** Implement CSV export (with formula-injection escaping), pagination page-jump input, production 500 error-log redaction with correlation `ref` ID, and `HttpOnly` cookie auth migration (keeping `Bearer` fallback for API clients).
- **What was built:** `exportCsv.js` + `"Export CSV"` button on `EntriesPage`, `Pagination.jsx` jump form (`noValidate` so out-of-range resets cleanly), `errorHandler.js` 8-char correlation ID logging only `err.name` in production, and zero-dependency `cookies.js` + `POST /api/auth/logout` + `withCredentials` Axios client with zero `localStorage` token storage.
- **What I verified myself:** Ran `npm --prefix server test` (**8/8 files, 42/42 passed**), `npm --prefix client test` (**9/9 files, 24/24 passed**), and `npm --prefix client run build` (clean).
- **Outcome:** **66/66 automated tests passing**; both Railway API and Vercel client redeployed and verified live.

### [16] Production bug fix — authLimiter scope & CHIPS partitioned cookie (2026-12-19)
- **Task:** Fix `"Too many authentication attempts"` (429) hit during browser/Incognito verification after switching to `HttpOnly` cookies.
- **Root cause:** `authLimiter` (20 req / 15 min) was mounted on the entire `/api/auth` router in `app.js`, so every page load's `GET /api/auth/me` check (and `/logout`) counted against the strict login/register brute-force limit. Additionally, Chrome Incognito blocks unpartitioned cross-site cookies (`vercel.app` -> `railway.app`).
- **What changed:** Moved `authLimiter` to `POST /api/auth/register` and `POST /api/auth/login` only (`GET /me` and `POST /logout` now use `apiLimiter`, 300 / 15 min). Added `partitioned: true` (CHIPS) to production `pl_token` cookie options in `cookies.js`.
- **Outcome:** Brute-force protection stays strict on login/register without locking out users refreshing pages; live cookies work even in Chrome Incognito.
