# PROMPTS.md - PocketLedger build sheet

Every chunk below is **one prompt to Code0 -> verify -> explain-back -> commit -> push**.
Spec lives in `docs/sdd/`. Progress lives in `CONTEXT.md`. Agent rules live in `CODE0.md`.

---

## How to run a chunk (do this every time)

1. Open a **new Code0 chat** in the repo (mode shown in the chunk: Normal or Planned).
2. Paste the **kickoff line**, then the chunk's **prompt**:
   ```text
   Read CODE0.md and CONTEXT.md, then the spec files named for this chunk. Work on this chunk only. Do not run git commit or git push.
   ```
3. **Read every diff** before approving. Reject anything outside the chunk.
4. Run the chunk's **Verify** steps yourself.
5. Answer the **Explain-back** questions in your own words (1-2 lines in your notes). If you cannot, ask Code0 to explain, then re-read the code.
6. Tick the chunk in `CONTEXT.md`, move "Current chunk", then run the chunk's **Commit** block.
7. If the chunk says **LOG**, add an entry to `CODE0_LOG.md` before committing.

**Windows note:** run `bash setup.sh` and the git commands in **Git Bash**. In PowerShell, `curl` is a different command, so test APIs with the **Thunder Client** or **Postman** extension (requests are written as `METHOD url` + body).

## Schedule (deadline: 72 hours from Sat 19 Dec 12:15 am, i.e. about Tue 22 Dec 12:15 am; aim to submit Mon 21 Dec by 6 pm)

| When | Chunks |
|---|---|
| Sat 19 Dec (tonight) | S0, S1, B1 - B6 |
| Sun 20 Dec | **Submit Amazon first.** Then B7 - B12, F0 - F3 |
| Mon 21 Dec | F4 - F8, Q1 - Q4, submit by 6 pm |

**If you fall behind, cut in this order:** E1, E2, F9, F8 polish (keep loading and error states), B9 rate limiting. Never cut: auth, entries CRUD, dashboard, budget alert, backend tests, README.

Priority tags: `MUST` `SHOULD` `COULD`.

---

# Part 0 - Setup

## S0 - Bootstrap repository and GitHub `MUST` (manual, no Code0)

Prerequisites: Node 20.19+ or 22, Git, a free MongoDB Atlas cluster, a GitHub account.

```bash
# 1. Put this kit's files in a new folder and enter it
cd pocketledger

# 2. Installs the server, creates folders, makes the first commit
bash setup.sh

# 3. Generate a JWT secret and paste it into server/.env
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

In MongoDB Atlas: create a database user, allow your IP (or 0.0.0.0/0 for now), copy the connection string. Edit `server/.env`:
`MONGODB_URI` = `...mongodb.net/pocketledger`, `MONGODB_URI_TEST` = same cluster with database name `pocketledger_test`, `JWT_SECRET` = the value you generated.

Create the **public** GitHub repo and push:
```bash
# with GitHub CLI
gh repo create pocketledger --public --source=. --remote=origin --push
# or without it: create an empty public repo on github.com, then
git remote add origin https://github.com/<your-username>/pocketledger.git
git push -u origin main
```

**Verify**
- `git log --oneline` shows the bootstrap commit; `git remote -v` shows origin.
- `git ls-files | grep -i "\.env"` shows only `server/.env.example` (never `server/.env`).
- Open the repo URL in a private browser window: it loads (public).

**Explain-back:** Why is `.env` in `.gitignore` while `.env.example` is committed? Why do we use a separate test database?

Tick S0 in `CONTEXT.md`, then:
```bash
git add CONTEXT.md
git commit -m "docs: mark S0 done"
git push origin main
```

---

## S1 - Code0 setup and first understanding pass `MUST` **LOG** | Mode: Normal | Spec: 00-04

Setup (manual):
1. VS Code 1.90+: install **CodeZero AI IDE** (publisher Frigga Labs, id `frigga.code0`) from the link in the assessment email.
2. Sign in to Frigga with the assessment email, finish account setup.
3. In CodeZero Settings connect a free OpenRouter account (or use a CLI agent you already have).
4. Open the repo, add it with **+** in the Files view, check **Show Indexing Status**.
5. Do not paste `.env` contents into any prompt.

**Prompt**
```text
Read CODE0.md, CONTEXT.md and docs/sdd/00-INDEX.md through docs/sdd/04-API.md.
Do not edit any file. Answer in plain English:
1. Summarize the architecture, data model and API envelope in 10 bullets.
2. List the order in which the chunks in PROMPTS.md will be built and what each part delivers.
3. List any ambiguity, missing detail or contradiction you find in the spec, with the file name.
```

**Verify:** Compare the summary with the spec yourself. If Code0 found a real ambiguity, fix the spec (commit separately as `docs: clarify <topic>`). If its summary got something wrong, note it.

**Explain-back:** In your own words, what is the request flow from a React page to MongoDB and back?

**LOG:** add entry 1 (task: understanding the codebase/spec).

```bash
git add CODE0_LOG.md CONTEXT.md docs
git commit -m "docs: add first Code0 log entry"
git pull --rebase origin main && git push origin main
```

---

# Part 1 - Backend

## B1 - Server foundation `MUST` | Mode: Normal | Spec: 02, 04

**Prompt**
```text
Implement chunk B1 in server/. ESM only, .js extensions on relative imports. Use only packages already installed.
Create:
- src/config/env.js: load dotenv; read PORT (default 5000), NODE_ENV, MONGODB_URI, JWT_SECRET, JWT_EXPIRES_IN (default 7d), CLIENT_URL. If MONGODB_URI or JWT_SECRET is missing (and NODE_ENV is not test), throw a clear error. Export one frozen config object.
- src/config/db.js: connectDB() using mongoose, log only the host name, not the URI.
- src/utils/ApiError.js: class ApiError extends Error with statusCode, message, errors (optional array).
- src/utils/asyncHandler.js: wraps an async route handler and forwards errors to next.
- src/middleware/notFound.js: forwards ApiError 404 "Route not found".
- src/middleware/errorHandler.js: returns the envelope in docs/sdd/04-API.md. Map: ApiError -> its status; Mongoose ValidationError -> 400 with errors[]; CastError -> 400; duplicate key (code 11000) -> 409; JsonWebTokenError/TokenExpiredError -> 401; anything else -> 500. In production never send the stack or internal message.
- src/app.js: express app with helmet, cors (origin = CLIENT_URL), express.json({ limit: '10kb' }), morgan('dev') when NODE_ENV=development, GET /api/health returning { success: true, data: { status: 'ok', uptime } }, then notFound and errorHandler. Export app. Do NOT call listen here.
- server.js (in server/): connectDB() then app.listen(PORT).
Do not create other routes yet.
```

**Verify**
```bash
npm --prefix server run dev
```
- Console shows "MongoDB connected" and the port.
- `GET http://localhost:5000/api/health` -> `{ success: true, data: { status: "ok", ... } }`
- `GET http://localhost:5000/api/nope` -> 404 with `{ success: false, message: "Route not found" }`
- Temporarily break `MONGODB_URI`: you get a readable error, not a stack dump. Restore it.

**Explain-back:** Why are `app.js` and `server.js` separate? What happens when an async controller throws, and who catches it?

```bash
git add server CONTEXT.md
git commit -m "feat(server): express app, db connection and error handling"
git pull --rebase origin main && git push origin main
```

---

## B2 - User model and JWT utilities `MUST` | Mode: Normal | Spec: 03

**Prompt**
```text
Implement chunk B2 in server/.
- src/models/User.js exactly as docs/sdd/03-DATA-MODEL.md: name, email (unique, lowercase, trim), password (select: false), timestamps. pre('save') hashes the password with bcryptjs (cost 10) only when it is modified. Instance method matchesPassword(plain). toJSON removes password and __v.
- src/utils/token.js: signToken(userId) returns a JWT with payload { sub: String(userId) } using JWT_SECRET and JWT_EXPIRES_IN from config; verifyToken(token) returns the decoded payload or throws.
No routes yet.
```

**Verify**
```bash
node -e "import('./server/src/utils/token.js').then(m=>{const t=m.signToken('abc');console.log(m.verifyToken(t).sub)})"
```
prints `abc`. (Run with `server/.env` loaded; if env validation complains, run it from inside `server/` with `node -e "import('./src/utils/token.js')..."`.) Also `npm --prefix server run dev` still starts cleanly.

**Explain-back:** Why `select: false` on password? Why store only the user id in the token instead of the whole user?

```bash
git add server CONTEXT.md
git commit -m "feat(server): user model and jwt utilities"
git pull --rebase origin main && git push origin main
```

---

## B3 - Auth endpoints `MUST` | Mode: Normal | Spec: 03, 04

**Prompt**
```text
Implement chunk B3 in server/.
- src/middleware/validate.js: export validate(rules) that runs express-validator rules, and on failure throws ApiError 400 "Validation failed" with errors: [{ field, message }].
- src/routes/auth.routes.js with the validation rules for register (name 2-50; email valid, normalized lowercase; password min 8 with at least one letter and one number) and login (email valid, password present).
- src/controllers/auth.controller.js:
  - register: 409 "Email already registered" if it exists; create the user; respond 201 { user, token }.
  - login: find user by email with password selected; on unknown email OR wrong password respond 401 "Invalid email or password" (identical message); respond 200 { user, token }.
- Mount at /api/auth in app.js. Use asyncHandler and the response envelope from docs/sdd/04-API.md. Do not add /me yet.
```

**Verify** (Thunder Client/Postman, `http://localhost:5000/api/auth/...`)
1. POST `/register` `{ "name":"Asha", "email":"asha@test.com", "password":"Pass1234" }` -> 201, has token, **no password field**.
2. Same again -> 409.
3. Password `short` -> 400 with `errors[]`. Email `abc` -> 400.
4. POST `/login` correct -> 200 + token. Wrong password -> 401. Unknown email -> 401 with the same message.
5. In Atlas, the stored password starts with `$2` (hashed).

**Explain-back:** Why the same message for unknown email and wrong password? Where exactly is the password hashed?

```bash
git add server CONTEXT.md
git commit -m "feat(server): register and login endpoints with validation"
git pull --rebase origin main && git push origin main
```

---

## B4 - requireAuth middleware and /me `MUST` | Mode: Normal | Spec: 04

**Prompt**
```text
Implement chunk B4 in server/.
- src/middleware/requireAuth.js: read "Authorization: Bearer <token>"; verifyToken; load the user by payload.sub; set req.user; if the header is missing, the token is invalid or expired, or the user no longer exists, throw ApiError 401 "Not authorized".
- Add GET /api/auth/me (protected) returning 200 { user }.
```

**Verify**
- `GET /api/auth/me` without a token -> 401. With the login token -> 200 user.
- Change one character of the token -> 401.
- `Authorization: Token abc` (wrong scheme) -> 401.

**Explain-back:** What does `req.user` contain, and why must every later query use it?

```bash
git add server CONTEXT.md
git commit -m "feat(server): auth middleware and current user endpoint"
git pull --rebase origin main && git push origin main
```

---

## B5 - Entry model and CRUD `MUST` **LOG** | Mode: Planned | Spec: 03, 04

**Prompt**
```text
Implement chunk B5 in server/.
- src/constants/finance.js: export KINDS, CATEGORIES, METHODS exactly as in docs/sdd/03-DATA-MODEL.md.
- src/models/Entry.js per the spec, with both indexes.
- src/routes/entry.routes.js, src/controllers/entry.controller.js: POST /api/entries, GET /api/entries/:id, PUT /api/entries/:id, DELETE /api/entries/:id. All routes use requireAuth. Validation rules per the spec (title 1-100, amount 0.01..1e9, kind/category/method enums, note max 300, date valid ISO date). Validate :id with isMongoId -> 400.
- Every query includes { user: req.user.id }. An entry that is missing or belongs to another user returns 404 "Entry not found".
- Responses: create 201 { entry }, get/update 200 { entry }, delete 200 { id }.
- Mount at /api/entries. Do NOT build the list endpoint yet (that is B6).
Show me the plan first.
```

**Verify** (token from login)
1. POST valid expense `{ "title":"Lunch","amount":250,"kind":"expense","category":"Food","method":"upi","date":"2026-12-19" }` -> 201.
2. amount 0 -> 400; category `Pizza` -> 400; no token -> 401.
3. GET by id -> 200. GET `/api/entries/123` -> 400.
4. PUT change amount -> 200 with new value. DELETE -> 200, then GET -> 404.
5. Register a second user: GET/PUT/DELETE the first user's entry id -> **404**.

**Explain-back:** Why return 404 (not 403) for another user's entry? Which line makes sure users cannot touch each other's data?

**LOG:** add entry (task: API creation, note what you changed in the plan or diff).

```bash
git add server CONTEXT.md CODE0_LOG.md
git commit -m "feat(server): entry model and crud endpoints"
git pull --rebase origin main && git push origin main
```

---

## B6 - Entry list: filters, search, sort, pagination `MUST` | Mode: Normal | Spec: 04

**Prompt**
```text
Implement chunk B6 in server/.
- src/services/entryQuery.service.js: export a pure function buildEntryQuery(query, userId) returning { filter, sort, skip, limit, page }. Rules from docs/sdd/04-API.md: kind, category, q (case-insensitive regex on title and note, escape regex special characters, max 100 chars), from/to inclusive date range, sort newest|oldest|high|low, page >= 1, limit 1-50 (defaults 1 and 10). filter always includes user.
- Add GET /api/entries (requireAuth) with express-validator query rules; invalid values -> 400. Run the filter with countDocuments and find (use .lean()). Respond { items, page, limit, total, pages } where pages = max(1, ceil(total/limit)).
- Register the list route so it does not clash with /:id.
```

**Verify:** create 12+ entries (mixed kind/category/dates), then:
- `GET /api/entries` -> 10 items, `total` 12, `pages` 2. `?page=2` -> the rest.
- `?kind=income`, `?category=Food`, `?q=lunch`, `?q=(` (must not crash), `?from=2026-12-01&to=2026-12-19`, `?sort=high`.
- `?limit=500` -> 400. `?kind=other` -> 400.
- Second user sees an empty list.

**Explain-back:** Why escape the search text before building the regex? How are `skip` and `pages` calculated?

```bash
git add server CONTEXT.md
git commit -m "feat(server): entry filtering, search, sorting and pagination"
git pull --rebase origin main && git push origin main
```

---

## B7 - Budget endpoints `MUST` | Mode: Normal | Spec: 03, 04

**Prompt**
```text
Implement chunk B7 in server/.
- src/models/Budget.js per docs/sdd/03-DATA-MODEL.md (unique user, monthlyLimit >= 0, categoryLimits[{category, limit}] with limit > 0).
- src/routes/budget.routes.js and src/controllers/budget.controller.js:
  - GET /api/budget: return the user's budget, or { monthlyLimit: 0, categoryLimits: [] } if none exists (do not create one).
  - PUT /api/budget: validate (monthlyLimit number >= 0; categoryLimits array; each category in CATEGORIES but not Salary or Freelance; limit > 0; no duplicate categories -> 400). Upsert by user and return the saved budget.
- Both routes use requireAuth. Mount at /api/budget.
```

**Verify:** GET with none -> default shape. PUT `{ "monthlyLimit":20000, "categoryLimits":[{"category":"Food","limit":5000}] }` -> 200. GET returns it. PUT twice with the same category -> 400. Negative limit -> 400. A second user's GET is the default shape. Atlas shows exactly one budget document per user.

**Explain-back:** How does the unique index on `user` plus upsert guarantee one budget per user?

```bash
git add server CONTEXT.md
git commit -m "feat(server): budget endpoints"
git pull --rebase origin main && git push origin main
```

---

## B8 - Monthly summary `MUST` | Mode: Planned | Spec: 04

**Prompt**
```text
Implement chunk B8 in server/. Follow the "Summary" section of docs/sdd/04-API.md exactly.
- src/services/summary.service.js with small PURE functions (no database access):
  monthRange(monthStr) -> { start, end } in UTC; computeTotals(entries); groupExpensesByCategory(entries); buildTrend(entries, monthStr) (6 months, oldest first, zeros when empty); computeBudgetUsage(budget, entries); buildSummary({ entries, budget, month }).
- src/controllers/summary.controller.js: validate ?month=YYYY-MM (default current UTC month, invalid -> 400). Fetch the user's entries from the first day of (month - 5) to the end of month with .lean() and the user's budget, then call buildSummary. recent = the 5 newest entries of the requested month.
- src/routes/summary.routes.js, requireAuth, mount at /api/summary.
Round amounts to 2 decimals. Show me the plan first.
```

**Verify:** with known data for one month (for example income 50000, expenses Food 3000 + Rent 12000 + Food 500):
- `totals` = income 50000, expense 15500, savings 34500.
- `byCategory`: Rent 12000 first (77.4%), Food 3500 (22.6%).
- `trend` has 6 items ending with the requested month.
- Budget `monthlyLimit` 15000 -> `overspent: true`, `remaining: -500`, `usedPercent: 103`. Food limit 3000 -> Food `overspent: true`.
- `?month=2026-13` -> 400. Empty month -> zeros.
Do the maths by hand first; the API must match.

**Explain-back:** Why are the calculations pure functions in a service instead of inside the controller? How is the 6-month window built?

```bash
git add server CONTEXT.md
git commit -m "feat(server): monthly summary with budget usage"
git pull --rebase origin main && git push origin main
```

---

## B9 - Security hardening `SHOULD` | Mode: Normal | Spec: 04

**Prompt**
```text
Implement chunk B9 in server/.
- src/middleware/rateLimiters.js with express-rate-limit: authLimiter (20 requests / 15 min / IP) applied to /api/auth, apiLimiter (300 / 15 min / IP) applied to the rest of /api. Both return the standard error envelope on 429. Skip both when NODE_ENV === 'test'.
- src/middleware/rejectOperatorKeys.js: recursively inspect req.body and req.query; if any key starts with "$" or contains ".", throw ApiError 400 "Invalid input". Apply it globally after express.json.
- In config, support TRUST_PROXY env (default off) and set app.set('trust proxy', ...) only when enabled.
```

**Verify:** call POST `/api/auth/login` 21 times quickly -> the 21st returns 429 in the envelope. POST `/api/auth/login` with body `{ "email": { "$gt": "" }, "password": "x" }` -> 400 (not a 401 or a crash). `GET /api/entries?q[$ne]=1` -> 400.

**Explain-back:** What does a NoSQL injection like `{ "$gt": "" }` do to a login query that is not sanitized?

```bash
git add server CONTEXT.md
git commit -m "feat(server): rate limiting and operator key rejection"
git pull --rebase origin main && git push origin main
```

---

## B10 - Test setup and auth tests `MUST` **LOG** | Mode: Normal | Agent: Test Writer | Spec: 06

**Prompt**
```text
Use the Test Writer approach. Implement chunk B10 in server/.
- vitest.config.js: node environment, fileParallelism false, testTimeout 20000, setupFiles ['./tests/setup.js'], env NODE_ENV=test.
- tests/setup.js: connect mongoose to MONGODB_URI_TEST; throw if it is missing or equals MONGODB_URI; clear every collection in beforeEach; disconnect in afterAll.
- tests/helpers.js: registerUser(overrides) and authHeader(token) using supertest on the app from src/app.js.
- tests/auth.test.js covering exactly the "auth" cases listed in docs/sdd/06-TESTING.md.
Do not change application code unless a test reveals a real bug; if it does, tell me before changing it.
```

**Verify**
```bash
npm --prefix server test
```
All auth tests pass. Then **break something on purpose** (for example return 200 for a wrong password), confirm a test fails, and revert.

**Explain-back:** Why must the test database differ from the real one? Why import `app` instead of starting the server?

**LOG:** add entry (Test Writer: what it covered, what you added or fixed).

```bash
git add server CONTEXT.md CODE0_LOG.md
git commit -m "test(server): test setup and auth tests"
git pull --rebase origin main && git push origin main
```

---

## B11 - Entry tests `MUST` | Mode: Normal | Spec: 06

**Prompt**
```text
Implement chunk B11 in server/tests/. Write tests/entries.test.js and tests/entryQuery.test.js covering exactly the "entries" cases in docs/sdd/06-TESTING.md, including user isolation (user B cannot get, update or delete user A's entry), filters, regex-safe search, date range, sorting, pagination maths and the "$" key rejection. Use helpers from tests/helpers.js; add small helper functions (createEntry) there if needed. Do not change application code unless a test exposes a real bug; tell me first.
```

**Verify:** `npm --prefix server test` is all green. Read each test name; delete or rewrite any you cannot explain.

**Explain-back:** Show which test proves that one user cannot read another user's data.

```bash
git add server CONTEXT.md
git commit -m "test(server): entry crud, filter and isolation tests"
git pull --rebase origin main && git push origin main
```

---

## B12 - Budget and summary tests, review, tag v0.1.0 `SHOULD` **LOG** | Mode: Normal | Agent: PR Reviewer | Spec: 06

**Prompt 1 (tests)**
```text
Implement chunk B12 in server/tests/. Write tests/budget.test.js and tests/summary.test.js (plus unit tests for the pure functions in src/services/summary.service.js) covering exactly the "budget" and "summary" cases in docs/sdd/06-TESTING.md. Use fixed fixtures with hand-calculated expected numbers written as comments. Do not change application code unless a test exposes a real bug; tell me first.
```

**Prompt 2 (review, new chat)**
```text
Act as the PR Reviewer. Review everything under server/ for bugs, missing validation, places where a query is not scoped by user, missing tests, and unclear naming. Report findings ordered by severity with file and line. Do not edit files.
```

Fix real findings yourself (small `fix(server): ...` commits) and note which findings you rejected and why.

**Verify:** `npm --prefix server test` all green.

**Explain-back:** Pick one PR Reviewer finding and explain whether it was valid.

**LOG:** add entry (review: findings, what you fixed, what you rejected).

```bash
git add server CONTEXT.md CODE0_LOG.md
git commit -m "test(server): budget and summary tests"
git pull --rebase origin main && git push origin main
git tag v0.1.0 && git push origin v0.1.0
```

---

# Part 2 - Frontend

## F0 - Scaffold Vite React app `MUST` | Mode: Normal | Spec: 02, 05

Manual commands first (from the repo root):
```bash
npm create vite@latest client -- --template react
```
If asked "Use rolldown-vite (Experimental)?" answer **No**; if asked "Install with npm and start now?" answer **No**. Then:
```bash
cd client
npm install
npm install axios react-router-dom recharts
npm install -D vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
cd ..
```

**Prompt**
```text
Implement chunk F0 in client/.
- vite.config.js: import defineConfig from 'vitest/config'; add a dev server proxy so '/api' goes to http://localhost:5000; add test config (environment 'jsdom', globals true, setupFiles './src/test/setup.js').
- src/test/setup.js: import '@testing-library/jest-dom'.
- package.json scripts: add "test": "vitest run" and "test:watch": "vitest".
- Remove the Vite demo (counter, logos, App.css, unused assets). Create empty folders with the structure in docs/sdd/02-ARCHITECTURE.md: src/api, src/context, src/components, src/pages, src/utils, src/styles.
- src/styles/global.css: CSS variables for colors (income green, expense red, amber warning, neutral greys), spacing, a clean readable base style, utility classes for buttons, inputs, cards, badges, tables. Plain CSS only, no UI library.
- index.html: title "PocketLedger". src/main.jsx imports global.css. App.jsx renders a simple "PocketLedger" heading for now.
- client/.env.example containing: VITE_API_URL=
```

**Verify:** `npm --prefix client run dev` opens http://localhost:5173 with the heading; `npm --prefix client run build` succeeds; `npm --prefix client test` runs (no tests yet is fine: pass with `--passWithNoTests` if needed).

**Explain-back:** What does the Vite proxy do, and why does it avoid a CORS problem in development?

```bash
git add client CONTEXT.md
git commit -m "chore(client): scaffold vite react app"
git pull --rebase origin main && git push origin main
```

---

## F1 - API client and AuthContext `MUST` | Mode: Normal | Spec: 05

**Prompt**
```text
Implement chunk F1 in client/src.
- api/http.js: axios instance, baseURL import.meta.env.VITE_API_URL || '/api'. Request interceptor adds "Authorization: Bearer <token>" from localStorage key 'pl_token'. Response interceptor: on 401 for any request other than /auth/login and /auth/register, remove the token and redirect to /login.
- api/auth.api.js, entries.api.js, budget.api.js, summary.api.js: small functions that call the endpoints in docs/sdd/04-API.md and return response.data.data.
- utils/getErrorMessage.js: turns an axios error into { message, fieldErrors } using the server envelope (errors[] -> an object keyed by field).
- context/AuthContext.jsx: state { user, token, loading }; on mount, if a token exists call getMe, and clear it on failure; functions login, register, logout; export AuthProvider and a useAuth hook. Wrap App in AuthProvider in main.jsx.
```

**Verify:** `npm --prefix client run build` passes. In the browser devtools (Application -> Local Storage) nothing breaks on load. (End-to-end verification happens in F3.)

**Explain-back:** Why keep the token in an interceptor instead of passing it on every call? What happens on page refresh while the token is valid?

```bash
git add client CONTEXT.md
git commit -m "feat(client): axios client and auth context"
git pull --rebase origin main && git push origin main
```

---

## F2 - Routing, protected routes, layout `MUST` | Mode: Normal | Spec: 05

**Prompt**
```text
Implement chunk F2 in client/src.
- components/ProtectedRoute.jsx: while auth loading show a Loader; if no user redirect to /login (remember the attempted location); otherwise render children.
- components/PublicOnlyRoute.jsx: logged-in users are redirected to /.
- components/Loader.jsx, components/Layout.jsx (Navbar with links Dashboard, Entries, Budget, the user's name and a Logout button, plus an <Outlet />), responsive.
- pages/: placeholder pages for Login, Register, Dashboard, Entries, Budget and NotFound (each just a heading for now).
- App.jsx: react-router-dom routes exactly as in docs/sdd/05-FRONTEND.md. main.jsx wraps with BrowserRouter.
```

**Verify:** logged out, `/`, `/entries` and `/budget` redirect to `/login`; unknown URL shows NotFound; the navbar is not shown on login/register.

**Explain-back:** Why does ProtectedRoute need the `loading` state?

```bash
git add client CONTEXT.md
git commit -m "feat(client): routing, protected routes and layout"
git pull --rebase origin main && git push origin main
```

---

## F3 - Login and Register pages `MUST` | Mode: Normal | Spec: 04, 05

**Prompt**
```text
Implement chunk F3 in client/src.
- pages/LoginPage.jsx and pages/RegisterPage.jsx: controlled forms with client-side validation that mirrors the server rules (name 2-50, valid email, password min 8 with a letter and a number). Show an error text under each field, show the server message and field errors from getErrorMessage, disable the button while submitting, and link between the two pages. After success call the AuthContext function and navigate to the page the user came from, or "/".
- Labels linked to inputs (htmlFor/id), autocomplete attributes, focus the first invalid field.
- Add small shared utils in utils/validators.js (validateEmail, validatePassword, validateName).
```

**Verify (both apps running: `npm --prefix server run dev`, `npm --prefix client run dev`):** register -> lands on `/`; refresh -> still logged in; logout -> login again; wrong password shows the server message; duplicate email shows "Email already registered"; weak password is blocked on the client.

**Explain-back:** Why validate on the client if the server already validates?

```bash
git add client CONTEXT.md
git commit -m "feat(client): login and register pages"
git pull --rebase origin main && git push origin main
```

---

## F4 - Entries list with filters and pagination `MUST` | Mode: Planned | Spec: 05

**Prompt**
```text
Implement chunk F4 in client/src. Show me the plan first.
- utils/constants.js: KINDS, CATEGORIES, METHODS identical to the server (docs/sdd/03-DATA-MODEL.md).
- utils/format.js: formatCurrency (₹, en-IN, no decimals unless needed), formatDate (DD MMM YYYY), formatMonth.
- components/Filters.jsx (kind, category, search with 400 ms debounce, from, to, sort, Reset), EntryTable.jsx (date, title, category, kind badge, method, amount coloured by kind; an actions column left empty for now), Pagination.jsx (Prev/Next, "Page x of y", total count).
- pages/EntriesPage.jsx: keeps filters + page in state, calls the list API, resets to page 1 when a filter changes, shows loading, empty ("No entries found") and error states with a Retry button. The table scrolls horizontally inside its own container on small screens.
```

**Verify:** with 12+ entries: pagination shows page 1 of 2; each filter, search, date range and sort changes the result; changing a filter returns to page 1; empty result shows the empty state; stop the server -> error state with Retry.

**Explain-back:** Why debounce the search box? What happens if the user changes a filter while on page 3?

```bash
git add client CONTEXT.md
git commit -m "feat(client): entries list with filters and pagination"
git pull --rebase origin main && git push origin main
```

---

## F5 - Create, edit, delete entries `MUST` | Mode: Normal | Spec: 05

**Prompt**
```text
Implement chunk F5 in client/src.
- context/ToastContext.jsx with showToast(message, type) and a ToastContainer rendered in Layout (auto-dismiss after 3 seconds, role="status").
- components/EntryForm.jsx: a modal for create and edit with fields title, amount, kind, category, method, date (default today), note. Client validation mirrors the server rules; show server field errors; disabled while saving; Escape and the Cancel button close it.
- components/ConfirmDialog.jsx for delete.
- Update EntryTable with Edit and Delete buttons; update EntriesPage with an "Add entry" button. After create/update/delete refresh the list while keeping the current filters and page (if the page becomes empty after a delete, go to the previous page). Show a success toast.
```

**Verify:** add, edit and delete from the UI; invalid amount is blocked; server error (for example stop the server) shows a toast/error and keeps the form open; filters stay after saving.

**Explain-back:** How does the page know to go back one page after deleting the last item on the last page?

```bash
git add client CONTEXT.md
git commit -m "feat(client): create, edit and delete entries"
git pull --rebase origin main && git push origin main
```

---

## F6 - Dashboard `MUST` | Mode: Planned | Spec: 04, 05

**Prompt**
```text
Implement chunk F6 in client/src. Show me the plan first.
- pages/DashboardPage.jsx: a month picker (<input type="month">, default current month) that calls getSummary(month) and handles loading, error and empty states.
- components/SummaryCards.jsx (Income, Expense, Savings; savings red when negative).
- components/CategoryChart.jsx: recharts bar or pie chart of expenses by category with the percent.
- components/TrendChart.jsx: recharts bar chart of income vs expense for the 6-month trend.
- components/RecentEntries.jsx: the 5 recent entries.
- Charts must be responsive (ResponsiveContainer) and readable at 360px. Show the budget section placeholder (done in F7).
```

**Verify:** numbers on screen equal the API response and your hand calculation; switching months updates everything; a month with no data shows the empty state, not a broken chart.

**Explain-back:** Which component owns the fetch, and how do the child components get their data?

```bash
git add client CONTEXT.md
git commit -m "feat(client): dashboard with summary cards and charts"
git pull --rebase origin main && git push origin main
```

---

## F7 - Budget page and overspend alerts `MUST` | Mode: Normal | Spec: 04, 05

**Prompt**
```text
Implement chunk F7 in client/src.
- pages/BudgetPage.jsx: load the budget; form with monthlyLimit and a list of category-limit rows (select a category not already used, amount, remove button, "Add category limit"); client validation (limits > 0, no duplicate categories); Save calls PUT; success toast; server errors shown.
- components/BudgetUsage.jsx (used on the Dashboard): overall progress bar and one bar per category limit with spent / limit and percent; amber at >= 80%, red when overspent; a red banner "You are over your monthly budget by ₹X" when summary.budget.overspent; a muted "Set a budget" link when hasBudget is false. Use role="alert" for the banner.
```

**Verify:** set monthly limit 1000 and Food limit 300, add a Food expense of 350 -> both red alerts appear on the Dashboard; delete the expense -> alerts disappear; saving an empty budget works.

**Explain-back:** Where is the "overspent" decision made, on the server or the client, and why?

```bash
git add client CONTEXT.md
git commit -m "feat(client): budget page and overspend alerts"
git pull --rebase origin main && git push origin main
```

---

## F8 - Loading, empty and error states, polish `SHOULD` | Mode: Normal | Spec: 05

**Prompt**
```text
Implement chunk F8 in client/src. Review every page and component against the "UX rules" in docs/sdd/05-FRONTEND.md and fix what is missing: consistent Loader, EmptyState and ErrorState components with Retry, an ErrorBoundary around the routes, document titles per page, responsive layout down to 360px, visible focus styles, aria-labels on icon-only buttons, and consistent spacing. Do not add new features or packages.
```

**Verify:** use the app at 360px width (browser devtools); tab through a form with the keyboard; kill the API and check each page; no console errors.

**Explain-back:** What does an ErrorBoundary catch and what does it not catch?

```bash
git add client CONTEXT.md
git commit -m "feat(client): consistent loading, empty and error states"
git pull --rebase origin main && git push origin main
```

---

## F9 - Frontend tests, tag v0.2.0 `COULD` | Mode: Normal | Spec: 06

**Prompt**
```text
Implement chunk F9 in client/src (tests next to the code or in src/__tests__). Write tests with Vitest and React Testing Library for: utils/format.js and utils/validators.js; LoginPage (shows validation errors, shows a server error when the mocked API rejects, calls login with the right values); ProtectedRoute (redirects to /login when logged out, renders children when logged in); EntryForm (blocks an invalid amount, submits valid data). Mock the api modules with vi.mock. Do not change application code unless a test exposes a real bug; tell me first.
```

**Verify:** `npm --prefix client test` passes; `npm --prefix client run build` passes.

**Explain-back:** Why mock the API module instead of calling the real server in component tests?

```bash
git add client CONTEXT.md
git commit -m "test(client): component and utility tests"
git pull --rebase origin main && git push origin main
git tag v0.2.0 && git push origin v0.2.0
```

---

# Part 3 - Finish

## Q1 - Integration QA and bug hunt `MUST` **LOG** | Agent: Bug Hunter | Spec: 06

1. Run the **Manual QA checklist** in `docs/sdd/06-TESTING.md` (8 items) with both apps running. Write down every failure.
2. For each failure use this prompt in a new chat:

```text
Act as the Bug Hunter. Problem: <what you did, what you expected, what happened, any console/network error>.
Find the real root cause in the code, explain it, and propose the smallest fix. Do not change unrelated code.
```
3. Fix it yourself or accept Code0's diff after reading it. Add a regression test where it makes sense.

**Verify:** re-run the failing step, then `npm --prefix server test` and `npm --prefix client test`.

**Explain-back:** For one bug, explain the root cause in your own words.

**LOG:** add entry (task: debugging; what you verified; what Code0 got wrong, if anything).

One commit per bug:
```bash
git add -A server client CODE0_LOG.md CONTEXT.md
git commit -m "fix(<scope>): <what was wrong>"
git pull --rebase origin main && git push origin main
```

---

## Q2 - Security review and fixes `MUST` **LOG** | Agent: Security Reviewer

**Prompt**
```text
Act as the Security Reviewer. Review server/ and client/ for: leaked secrets, routes missing requireAuth, queries not scoped by user, injection (NoSQL operators, regex), weak password or token handling, CORS and helmet configuration, error messages that leak internals, and risky dependencies. Rate each finding (high, medium, low) with file and line. Do not edit files.
```

Also run yourself (Git Bash):
```bash
git ls-files | grep -i "\.env"                                  # only .env.example
git log -p | grep -i -E "mongodb\+srv://[^<]|jwt_secret=[^r]"   # should print nothing
npm --prefix server audit --omit=dev
npm --prefix client audit --omit=dev
```
If a real secret was ever committed: rotate it in Atlas/JWT and rewrite the file immediately.

Fix valid findings; document accepted risks (for example JWT in localStorage) in the README limitations.

**Explain-back:** Which finding mattered most, and which one did you decide not to fix and why?

**LOG:** add entry (security review).

```bash
git add -A server client CODE0_LOG.md CONTEXT.md
git commit -m "fix(security): address review findings"
git pull --rebase origin main && git push origin main
```

---

## Q3 - README, screenshots, Code0 section `MUST` | Mode: Normal

Take screenshots into `docs/screenshots/`: `login.png`, `dashboard-overspend.png`, `entries-filters.png`, `budget.png`, `tests-passing.png` (terminal showing the real test totals).

**Prompt**
```text
Fill in README.md using only what exists in this repository. Read docs/sdd/*, package.json files, the routes and CODE0_LOG.md. Required sections: project name and description, features, technologies used, application architecture (include a Mermaid diagram of the request flow), setup and installation (prerequisites, clone, install, environment variable NAMES with example placeholders, never real values), how to run (server, client, tests), screenshots (the images in docs/screenshots), AI development experience (how Code0 was used: spec first, one chunk at a time, every diff reviewed, commits made by me), the 3-5 Code0 tasks taken from CODE0_LOG.md (task, how it helped, what I verified independently, outcome), testing, and known limitations from docs/sdd/01-REQUIREMENTS.md. Do not claim any feature, test count or number that you cannot see in the repo. Mark anything you are unsure about with [CHECK].
```

**Verify:** read the README line by line and remove every `[CHECK]` after confirming it. Test counts must match the real test output. The Code0 section must match your real log, including one case where you corrected Code0.

**Explain-back:** Be ready to explain every feature listed in the README in an interview.

```bash
git add README.md docs CONTEXT.md
git commit -m "docs: complete README with Code0 usage and screenshots"
git pull --rebase origin main && git push origin main
```

---

## Q4 - Final checks, tag v1.0.0, submit `MUST` (manual)

1. **Fresh clone test** (in another folder):
   ```bash
   git clone https://github.com/<you>/pocketledger.git fresh && cd fresh
   ```
   Follow your own README exactly: install, create `.env` files, run both apps and both test suites. Fix the README if any step is missing.
2. Open the repo in a **private window**: it is public, the README renders, screenshots load, no `.env` file is visible.
3. `CONTEXT.md` fully ticked; `CODE0_LOG.md` has real entries.
4. Tag:
   ```bash
   git tag v1.0.0 && git push origin v1.0.0
   ```
5. **Submit** by replying to the assessment email (to career@frigga.cloud, same thread):

   > Subject: Re: Technical Assessment – Software Developer Intern | Frigga Cloud
   >
   > Dear Ms. Sharma,
   >
   > I have completed the technical assessment. Please find my submission below.
   >
   > GitHub repository: <link>
   > Demo (if deployed): <link or "screenshots are in the README">
   > Code0 usage is documented in the README under "AI development experience".
   >
   > Regards,
   > Kaustubh Deshmukh
   > <phone>
6. Screenshot the sent email and keep it.

---

# Optional (only if you are ahead)

## E1 - Rule-based insights `COULD` | Mode: Planned | Spec: 04

**Prompt**
```text
Implement E1. Server: add pure function buildInsights(summary) in src/services/insights.service.js and GET /api/summary/insights?month= (requireAuth) returning { insights: [{ type: 'warning'|'info'|'good', message }] }. Rules: monthly budget overspent -> warning with the amount over; usage >= 80% but not over -> warning with the percent; each overspent category -> warning; top expense category above 40% of spending -> info; savings < 0 -> warning; savings >= 20% of income -> good; no entries -> info "Add entries to see insights." Add unit tests for every rule. Client: an Insights panel on the Dashboard with an icon per type and a test for the panel.
```
Commit: `feat: rule-based spending insights`

## E2 - Deploy `COULD` (manual)

Server on Render (root `server`, start `npm start`, env vars from `.env.example`, `CLIENT_URL` = the client URL, `TRUST_PROXY=true`). Client on Vercel (root `client`, `VITE_API_URL` = `<server-url>/api`). In Atlas allow the server's network access. Test register, add entry, dashboard on the live URLs, then put the live link in the README. Render's free tier sleeps, so the first request can take about a minute.
Commit: `docs: add live demo link`
