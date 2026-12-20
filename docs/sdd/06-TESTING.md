# 06 - Testing

## Server (Vitest + Supertest)
- Import `app` from `src/app.js` (no listening server).
- Use a **separate** database: `MONGODB_URI_TEST`. The setup file must throw if it equals `MONGODB_URI`.
- Clear all collections before each test. Run test files sequentially (`fileParallelism: false`).
- `NODE_ENV=test` (set in the test script/config) disables rate limiting.

### Named test cases
**auth**: register ok; register duplicate email 409; register weak password 400; register invalid email 400; login ok; login wrong password 401; login unknown email 401 (same message); me without token 401; me with token 200; me with tampered token 401; HttpOnly cookie auth + logout clearing.

**entries**: create ok; create amount 0 -> 400; create bad category -> 400; create without token 401; get own entry; get invalid id 400; get other user's entry 404; update own; update other user's 404; delete own; delete other user's 404; list returns only own entries; filter by kind; filter by category; search by q; q with regex characters does not crash; date range inclusive; sort high/low; pagination (total, pages, page 2); bad limit 400; `$`-key in query -> 400. Unit tests for `buildEntryQuery`.

**budget**: GET default when none; PUT creates; PUT updates same document; duplicate category 400; negative limit 400; isolation between users.

**summary**: empty month returns zeros and 6 trend items; totals and savings correct for fixed fixtures; byCategory expenses only and sorted; percent sums close to 100; budget usedPercent/remaining/overspent correct; per-category overspend; invalid month 400; entries of other users excluded. Unit tests for the pure functions in `summary.service.js`.

**insights & security**: pure `buildInsights` rules + `GET /api/summary/insights` auth/validation (`insights.test.js`); production 500 error-log redaction with correlation `ref` ID (`errorHandler.test.js`).

## Client (Vitest + React Testing Library + jsdom)
`format` & `validators` utils; `exportCsv` (quoting, newlines, formula-injection neutralization); `LoginPage` (validation errors, server error, submit); `ProtectedRoute` (redirect when logged out); `EntryForm` (blocks invalid amount, submits valid data); `InsightsPanel` (empty state & accessible labels); `BudgetUsage` (no-budget link, >= 80% warning bar, overspent alert without minus sign, badges); `Filters` (Kind/Category `onChange`, 400 ms search debounce, Reset); `Pagination` (hidden single-page jump, valid jump, out-of-range reset).

## Manual QA checklist (run in chunk Q1)
1. Register, refresh page, still logged in. Logout, protected URLs redirect to login.
2. Add income and 3 expenses in different categories. Edit one. Delete one.
3. Filters: kind, category, search, date range, sort, and pagination with 12+ entries.
4. Dashboard numbers match a hand calculation for the month; change the month and check the trend.
5. Set monthly limit 1000 and Food limit 300; add Food expense 350: both overspend warnings show.
6. Open the app with two accounts in two browsers: no data leaks.
7. Stop the server: UI shows an error state with retry, not a blank page.
8. Resize to 360px: nothing breaks.
