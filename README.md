# PocketLedger

People often see their bank balance drop without knowing where the money went, and only notice they overspent after the month ends. **PocketLedger** is a MERN personal finance tracker where users record income and expenses, set an overall monthly budget with optional per-category limits, and monitor totals, category breakdowns, a 6-month trend, and overspend warnings from one dashboard.

## Live demo
- **App (Vercel):** https://pocketledger-alpha-six.vercel.app
- **API health (Railway):** https://pocketledger-api-production-a21b0121.up.railway.app/api/health

## Features
- **Authentication:** Register, log in, log out (`POST /api/auth/logout`), and restore sessions via `GET /api/auth/me` using bcrypt-hashed passwords (cost 10) and 7-day JWTs delivered via `HttpOnly` cookie (`pl_token`, no `localStorage`). API callers may also pass `Authorization: Bearer <token>`.
- **Entries CRUD:** Create, view, edit, and delete income/expense entries (`title`, `amount`, `kind`, `category`, `method`, `date`, `note`) with strict per-user isolation (another user's entry returns `404`).
- **Filtering, search, sorting, pagination & CSV export:** Filter entries by kind, category, inclusive UTC date range (`from`/`to`), regex-safe case-insensitive search (`q` with 400 ms client debounce), sort (`newest`, `oldest`, `high`, `low`), paginate (`limit` up to 50) with direct page-number jump input, and export the displayed entries as CSV (`pocketledger-entries.csv`) with spreadsheet formula-injection neutralization.
- **Budgets & overspend alerts:** Configure one monthly budget and optional per-category expense limits (excluding `Salary` and `Freelance`, no duplicates). Dashboard shows progress bars, amber warnings at ≥ 80%, and red overspend alerts when spent exceeds the limit.
- **Monthly dashboard:** Month picker (`YYYY-MM`), Income/Expense/Savings summary cards, expense-by-category chart and breakdown, 6-month income-vs-expense trend chart, and 5 most recent entries.
- **Rule-based spending insights:** `GET /api/summary/insights?month=YYYY-MM` generates deterministic `warning`, `info`, and `good` messages (monthly/category overspend, ≥ 80% usage, top category > 40%, negative savings, ≥ 20% savings rate, or empty-month prompt) with no external AI calls.
- **Security & error handling:** `helmet` (with default CSP), CORS restricted to validated `CLIENT_URL` (`credentials: true`), `HttpOnly` cookie auth, `10kb` JSON limit, auth/API rate limiters (skipped in `test`), recursive `$`/`.` operator-key rejection, production 500 log redaction with correlation `ref` ID, consistent `{ success, data }` / `{ success, message, errors? }` envelope, `ErrorBoundary`, and consistent loading/empty/error states with Retry.

## Tech stack
- **Frontend (`client/`):** React 18, Vite 6 (JavaScript, ESM), React Router DOM 6, Axios, Recharts 2, plain CSS
- **Backend (`server/`):** Node.js 20.19+/22+ (tested on v24.15.0), Express 4 (ESM), Mongoose 8, MongoDB Atlas, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `express-rate-limit`, `helmet`, `cors`, `morgan`, `dotenv`
- **Testing:** Vitest + Supertest (`server/`), Vitest + React Testing Library + jsdom (`client/`)

## Architecture
The backend separates Express app setup (`server/src/app.js`, no `listen`) from startup (`server/server.js`) so Supertest tests can import `app` directly. Controllers are thin and delegate pure query/summary math to `server/src/services/`. Every `Entry` and `Budget` query is scoped by `req.user._id`.

```mermaid
flowchart LR
  UI["React Page (client/src/pages)"] --> API["Axios Client (withCredentials HttpOnly cookie)"]
  API --> MW["Express: helmet, cors, json(10kb), rejectOperatorKeys"]
  MW --> RL["Rate Limiter (auth / api)"]
  RL --> RT["Route: requireAuth -> validate(rules)"]
  RT --> CTRL["Controller"]
  CTRL --> SVC["Pure Service (entryQuery / summary)"]
  CTRL --> DB[("MongoDB Atlas (scoped by req.user._id)")]
  DB --> CTRL
  CTRL --> ENV["JSON Envelope { success, data } / errorHandler"]
```

### Repository layout
```text
pocketledger/
  server/
    server.js
    vitest.config.js
    src/
      app.js
      config/       (env.js, db.js)
      constants/    (finance.js)
      controllers/  (auth, entry, budget, summary)
      middleware/   (requireAuth, validate, notFound, errorHandler, rateLimiters, rejectOperatorKeys)
      models/       (User.js, Entry.js, Budget.js)
      routes/       (auth, entry, budget, summary)
      services/     (entryQuery.service.js, summary.service.js, insights.service.js)
      utils/        (ApiError.js, asyncHandler.js, token.js, cookies.js)
    tests/          (setup.js, helpers.js, 8 test files)
  client/
    vite.config.js
    src/
      api/          (http.js, auth, entries, budget, summary)
      components/   (Layout, Navbar, ProtectedRoute, PublicOnlyRoute, EntryForm, EntryTable, Filters, Pagination, SummaryCards, CategoryChart, TrendChart, RecentEntries, BudgetUsage, InsightsPanel, ConfirmDialog, Loader, EmptyState, ErrorState, ErrorBoundary)
      context/      (AuthContext.jsx, ToastContext.jsx)
      pages/        (Login, Register, Dashboard, Entries, Budget, NotFound)
      styles/       (global.css)
      utils/        (constants.js, format.js, validators.js, getErrorMessage.js, exportCsv.js)
      __tests__/    (7 test files)
  docs/
    sdd/            (00-INDEX through 08-CODE0-USAGE)
    screenshots/
```

## Setup and installation
### Prerequisites
- Node.js 20.19+ or 22+ (verified on v24.15.0)
- npm and Git
- A MongoDB Atlas cluster (or compatible MongoDB instance) with two separate database names (`pocketledger` and `pocketledger_test`)

### Install
```bash
git clone https://github.com/Kaustubhh-Deshmukh-Git/pocketledger.git
cd pocketledger
npm --prefix server install
npm --prefix client install
```

### Environment variables
Copy the example files (never commit real `.env` files):

- `server/.env` (from `server/.env.example`):
  - `PORT` — server port (default `5000`)
  - `NODE_ENV` — `development`, `production`, or `test`
  - `MONGODB_URI` — MongoDB URI pointing to the main database (e.g., `.../pocketledger`)
  - `MONGODB_URI_TEST` — MongoDB URI pointing to a **separate** test database (e.g., `.../pocketledger_test`)
  - `JWT_SECRET` — long random string (generate with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`)
  - `JWT_EXPIRES_IN` — token lifetime (default `7d`)
  - `CLIENT_URL` — allowed frontend origin (e.g., `http://localhost:5173`)
  - `TRUST_PROXY` — optional (`true` when deployed behind a reverse proxy; default off)
- `client/.env` (optional, from `client/.env.example`):
  - `VITE_API_URL` — leave blank in development to use the Vite `/api` proxy; set to `<server-url>/api` in production

> **Windows DNS note:** If `mongodb+srv://` fails with `querySrv ECONNREFUSED` because Node reports loopback DNS, use the standard replica-set `mongodb://` URI from Atlas instead.

## Running the application
Start the backend and frontend in separate terminals:

```bash
# Terminal 1 - API server (http://localhost:5000)
npm --prefix server run dev

# Terminal 2 - React client (http://localhost:5173)
npm --prefix client run dev
```

Useful scripts:
```bash
# Production build for client
npm --prefix client run build

# Tests
npm --prefix server test
npm --prefix client test
```

## Screenshots

### Login
![PocketLedger login page](docs/screenshots/login.png)

### Register
![PocketLedger register page](docs/screenshots/register.png)

### Dashboard (totals, budget usage & overspend alerts)
![PocketLedger dashboard showing monthly and category overspend alerts](docs/screenshots/dashboard-overspend.png)

### Dashboard (insights, category breakdown & 6-month trend)
![PocketLedger insights, expenses by category, and 6-month trend chart](docs/screenshots/dashboard-charts.png)

### Entries & filters
![PocketLedger entries page with filters](docs/screenshots/entries.png)

### Entries pagination
![PocketLedger entries table showing 23 entries and pagination](docs/screenshots/entries-pagination.png)

### Budget
![PocketLedger budget page with overall and category limits](docs/screenshots/budget.png)

### Automated tests passing
![Vitest test results for server and client](docs/screenshots/tests-passing.png)

### Code0 — Code Graph (dependency & blast-radius view)
![CodeZero Code Graph for PocketLedger server and client](docs/screenshots/code0-graph.png)

### Code0 — Visual Git Tree
![CodeZero Visual Git Tree showing main and release tags](docs/screenshots/code0-git-graph.png)

### Code0 — Security Reviewer session
![CodeZero Security Reviewer pass on PocketLedger](docs/screenshots/code0-security-review.png)

## AI development experience
Development followed a spec-driven, chunk-by-chunk workflow:
1. Locked the specification first in `docs/sdd/00-INDEX.md` through `08-CODE0-USAGE.md`.
2. Built and tested one small chunk at a time (`S0`–`S1`, `B1`–`B12`, `F0`–`F9`, `Q1`–`Q4`, `E1`–`E2`) with Antigravity AI coding assistance, keeping each chunk as its own commit and tracking progress in `CONTEXT.md`.
3. Tagged milestones (`v0.1.0` after backend tests & review, `v0.2.0` after frontend tests, `v1.0.0` after final QA).
4. Ran dedicated **CodeZero AI IDE (Code0)** review sessions across architecture, PR review, and security review—fact-checking every finding against the source code, fixing real issues, rejecting false positives, and recording everything honestly in [`CODE0_LOG.md`](CODE0_LOG.md).

## Key logged tasks (from `CODE0_LOG.md`)
1. **Spec understanding & contradiction audit (`S1`):** Flagged 9 spec ambiguities before coding (notably `validate` running before `requireAuth` in `02-ARCHITECTURE.md`, inclusive UTC `to` date bounds, and `Salary`/`Freelance` exclusion in `PUT /api/budget`). Clarified `02-ARCHITECTURE.md` and `04-API.md` before writing server code.
2. **Backend tests & PR review (`B10`–`B12`):** Configured sequential Vitest runs against `MONGODB_URI_TEST` with a startup safety guard, wrote fixed-fixture tests (`40/40` server tests passing including `E1`), and fixed two review items (`__v` stripped on `.lean()` lists/summary, `req.path` logged on 500s).
3. **Code0 Architecture Check (`[11]`):** Code0 caught 2 real doc ambiguities in `02-ARCHITECTURE.md` (`morgan` dev-only and dual rate limiters), which were updated. Rejected 3 Code0 inaccuracies (false alarm on `summary` user scoping, mislabeling `listEntries` as a service, and saying indexes enforce authorization).
4. **Code0 PR Reviewer pass (`[12]`):** Verdict "Ready to merge" with zero blockers. Rejected its `BudgetUsage` negative-display finding (`"-₹500"`) after verifying `BudgetUsage.jsx:28` already uses `Math.abs(budget.remaining)`.
5. **Code0 Security Reviewer pass (`[13]`):** Added startup validation in `server/src/config/env.js` rejecting wildcard `CLIENT_URL=*` and requiring an explicit `http(s)` origin in production. Verified `helmet()` v9 already sends a default `Content-Security-Policy` header (correcting that finding), and later implemented the remaining follow-ups (`HttpOnly` cookies, production 500 correlation IDs, CSV export, pagination jump) in `[15]`–`[16]`.
6. **Code0 Planned Mode Test Writer (`[14]`):** Code0 drafted `BudgetUsage.test.jsx` and `Filters.test.jsx` on branch `code0/budget-usage-filters-tests` (initial run had 6/19 failures due to missing `hasBudget: true`, invalid ARIA roles, `selectOption` typo, and fake-timer deadlocks). Fixed all 8 issues in the tests without touching app code; `19/19` client tests passed on merge (`24/24` after `exportCsv` and `Pagination` tests in `[15]`).
7. **Production bug fix (`[16]`):** Browser/Incognito QA caught `429` errors from `authLimiter` wrapping `GET /api/auth/me` and `/logout`. Scoped `authLimiter` (20/15 min) strictly to `/login` and `/register`, moved `/me` and `/logout` to `apiLimiter` (300/15 min), and added `Partitioned` (CHIPS) to the production cookie so Chrome Incognito persists sessions cleanly.

## Testing
Run both suites:
```bash
npm --prefix server test
npm --prefix client test
```

Latest verified test results:
- **Server (`server/`):** `8` test files passed, **`42` passed (`42` total)**
  - `auth.test.js` (10): register, duplicate email `409`, weak password/invalid email `400`, login, identical `401` messages, `/me` missing/valid/tampered token, `HttpOnly` cookie auth + logout clearing
  - `entries.test.js` (9): create, validation (`amount: 0`, bad category), unauthenticated `401`, get/update/delete own, bad id `400`, cross-user `404` isolation, list filters, regex-safe search, inclusive date range, sorting, pagination, bad limit & `$`-key `400`
  - `entryQuery.test.js` (4): pure `buildEntryQuery` and `escapeRegex` unit tests
  - `budget.test.js` (4): default shape without doc creation, upsert same document, duplicate/income category/negative validation, cross-user isolation
  - `summary.test.js` (3): empty month zeros + 6 trend items, fixed-fixture totals/category breakdown/overspend math, invalid month `400`
  - `summaryService.test.js` (5): pure UTC `monthRange`, `shiftMonth`, `computeTotals`, `groupExpensesByCategory`, `buildTrend`, `computeBudgetUsage`, `buildSummary`
  - `insights.test.js` (6): pure `buildInsights` rules (empty, overspend, ≥ 80% warning, ≥ 20% savings, steady state) plus `GET /api/summary/insights` auth & validation
  - `errorHandler.test.js` (1): production 500 error-log redaction with correlation `ref` ID
- **Client (`client/`):** `9` test files passed, **`24` passed (`24` total)**
  - `utils.test.js` (3): INR formatting, UTC dates/months, auth validators
  - `ProtectedRoute.test.jsx` (2): redirect when logged out, render when logged in
  - `LoginPage.test.jsx` (3): validation errors, server error display, trimmed login submit & redirect
  - `EntryForm.test.jsx` (2): invalid amount blocked, valid submission payload
  - `InsightsPanel.test.jsx` (2): empty render and `warning`/`info`/`good` insight labels
  - `BudgetUsage.test.jsx` (4): no-budget link, ≥ 80% warning bar, overspent alert without minus sign, category badges (drafted in Code0 Planned Mode, fixed & verified)
  - `Filters.test.jsx` (3): Kind/Category `onChange`, 400 ms search debounce boundary (`399ms`/`+1ms`), Reset button (drafted in Code0 Planned Mode, fixed & verified)
  - `exportCsv.test.js` (3): quoting, newlines, empty list, CSV formula-injection neutralization
  - `Pagination.test.jsx` (2): single-page hidden input, valid jump submit, out-of-range reset

## Known limitations
From [`docs/sdd/01-REQUIREMENTS.md`](docs/sdd/01-REQUIREMENTS.md) and `Q2`:
- Money is stored as a JavaScript `Number` rounded to 2 decimals (not integer paise).
- Dates are treated as UTC (`YYYY-MM-DD` bounds and `YYYY-MM` summaries).
- JWT auth uses an `HttpOnly` cookie (`pl_token`, `SameSite=None; Secure; Partitioned` in production for cross-site Vercel → Railway requests, including CHIPS support in Chrome Incognito); browsers that block even partitioned third-party cookies across separate origins may require hosting both under a shared custom domain.
- No refresh tokens, server-side revocation list, password reset, email verification, multi-currency (INR only), recurring entries, or file uploads.
- Production `npm audit --omit=dev` flags transitive advisories requiring breaking major upgrades that are intentionally not forced:
  - `server/`: `mongodb` driver advisories under pinned `mongoose@8` (`npm audit fix --force` jumps to `mongoose@9`).
  - `client/`: `react-router` advisories under `react-router-dom@6` (`npm audit fix --force` jumps to `react-router-dom@7`; PocketLedger is a client-only SPA with no SSR hydration, and `LoginPage` redirect paths are validated to single-slash relative paths).

## Specification
The full spec-driven development documents are in [`docs/sdd`](docs/sdd/00-INDEX.md).
