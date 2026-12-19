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
