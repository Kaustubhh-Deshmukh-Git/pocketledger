# 02 - Architecture

## Stack
- MongoDB Atlas (Mongoose 8)
- Express 4 (ESM), Node 20.19+ (or 22)
- React 18+ with Vite (JavaScript), React Router, Axios, Recharts
- Auth: JWT + bcryptjs
- Validation: express-validator (server)
- Tests: Vitest + Supertest (server), Vitest + React Testing Library (client)

## Repository layout
```
pocketledger/
  server/
    server.js                  # connects DB, starts listening
    src/
      app.js                   # builds the express app (no listen)
      config/env.js, db.js
      constants/finance.js     # KINDS, CATEGORIES, METHODS
      models/User.js, Entry.js, Budget.js
      middleware/requireAuth.js, validate.js, notFound.js, errorHandler.js, rateLimiters.js, rejectOperatorKeys.js
      routes/auth.routes.js, entry.routes.js, budget.routes.js, summary.routes.js
      controllers/auth.controller.js, entry.controller.js, budget.controller.js, summary.controller.js
      services/entryQuery.service.js, summary.service.js, insights.service.js
      utils/ApiError.js, asyncHandler.js, token.js, cookies.js
    tests/
  client/
    src/
      api/http.js, auth.api.js, entries.api.js, budget.api.js, summary.api.js
      context/AuthContext.jsx, ToastContext.jsx
      components/ (Layout, Navbar, ProtectedRoute, PublicOnlyRoute, EntryForm, EntryTable, Filters, Pagination, SummaryCards, CategoryChart, TrendChart, RecentEntries, BudgetUsage, InsightsPanel, ConfirmDialog, Loader, EmptyState, ErrorState, ErrorBoundary)
      pages/ LoginPage, RegisterPage, DashboardPage, EntriesPage, BudgetPage, NotFoundPage
      utils/format.js, constants.js, validators.js, getErrorMessage.js, exportCsv.js
  docs/sdd/  docs/screenshots/
```

## Request flow
```
React page -> api/*.js (axios, withCredentials HttpOnly cookie)
  -> Express app: helmet, cors(credentials: true), json(10kb), rejectOperatorKeys, morgan (dev only)
  -> rate limiter (authLimiter on /api/auth/login & /register, apiLimiter on all other /api/* routes)
  -> route -> requireAuth -> validate(rules) -> controller
  -> service (pure logic) / Mongoose model (controllers filter by req.user._id)
  -> { success, data } or errorHandler -> { success:false, message, errors? }
```

## Conventions
- ESM only, `.js` extensions in relative imports, async/await, no `var`, no callbacks.
- Response envelope everywhere: `{ success: true, data }` or `{ success: false, message, errors? }`.
- Controllers are thin. Logic that can be tested without HTTP goes in `services/` as pure functions.
- Every query on Entry and Budget includes the logged-in user's id.
- No `console.log` of passwords, tokens or request bodies.
- Constants shared by server and client are duplicated on purpose; keep both lists identical (see 03-DATA-MODEL).
