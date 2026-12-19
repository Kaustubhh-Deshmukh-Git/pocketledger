# 01 - Requirements

## Problem
People can see their bank balance drop but not where the money went, and they only learn they overspent after the month ends.

## Solution
**PocketLedger** is a MERN web app where a user records income and expenses, sets a monthly budget with optional per-category limits, and sees a dashboard that shows totals, category breakdown, a 6-month trend and a clear overspend warning.

## Users
One role: `user`. Every user sees only their own data.

## Functional requirements
| ID | Requirement |
|---|---|
| FR1 | Register, log in, log out. Passwords hashed. JWT sessions (7 days). |
| FR2 | Create, read, update, delete entries (income or expense). |
| FR3 | List entries with filter (kind, category, date range), text search, sort, and pagination. |
| FR4 | Set a monthly budget and per-category limits. |
| FR5 | Dashboard for a chosen month: income, expense, savings, expense by category, 6-month trend, 5 recent entries, budget usage with overspend flags. |
| FR6 | Validation on client and server. Consistent error responses. No raw stack traces to the client. |
| FR7 (optional) | Rule-based insights from the month's data (no external AI API). |

## Non-functional requirements
- Security: bcrypt (cost 10), no secrets in git, helmet, CORS limited to the client origin, rate limit on auth routes, every query scoped by `user`, NoSQL-operator keys rejected.
- Quality: structured folders, small functions, consistent naming, shared error format.
- Testing: automated API tests for all main workflows, a few frontend component tests, manual QA checklist.
- Documentation: README with setup, architecture, screenshots, Code0 usage, known limitations.

## Acceptance criteria (the app is done when)
1. A new user can register, log in, and stays logged in after a page refresh.
2. A user can add, edit and delete an entry, and the list updates without a manual reload.
3. Filters, search, sorting and pagination work together and the page count is correct.
4. After setting a budget, adding an expense that crosses it shows an overspend warning on the dashboard.
5. User A can never read, change or delete user B's data (verified by tests).
6. `npm test` passes in `server/` and `client/`.
7. A fresh clone can be set up and run by following the README only.

## Out of scope (do not build)
OpenAI or any LLM calls, PDF export, Redux, profile page, password reset, email verification, multi-currency (INR only), recurring entries, file uploads.

## Known limitations to document in the README
- Money is stored as a JS Number with 2 decimals (not integer paise).
- Dates are treated as UTC.
- JWT is stored in an `HttpOnly` cookie (`pl_token`, `SameSite=None; Secure` in production for cross-site Vercel -> Railway deployments; browsers that block third-party cookies across separate origins may require a shared custom domain).
- No refresh tokens, no server-side revocation list, no password reset.
