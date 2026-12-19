# 05 - Frontend

## Routes
| Path | Page | Access |
|---|---|---|
| `/login`, `/register` | LoginPage, RegisterPage | public only (logged-in users go to `/`) |
| `/` | DashboardPage | protected |
| `/entries` | EntriesPage | protected |
| `/budget` | BudgetPage | protected |
| `*` | NotFoundPage | public |

## State
- `AuthContext`: `{ user, token, loading, login, register, logout }`. Token stored in `localStorage` key `pl_token`. On app start, if a token exists call `GET /auth/me`; on failure clear it.
- `ToastContext`: `showToast(message, type)`.
- Everything else is local component state. No Redux.
- Axios instance `api/http.js`: base URL `import.meta.env.VITE_API_URL || '/api'`; request interceptor adds the token; response interceptor on 401 (except login/register calls) clears the token and sends the user to `/login`.

## Pages and components
- **Layout/Navbar**: brand, links (Dashboard, Entries, Budget), user name, Logout. Responsive.
- **LoginPage / RegisterPage**: controlled forms, same validation rules as the server, field-level server errors, disabled submit while loading.
- **EntriesPage**: Filters (kind, category, search with 400 ms debounce, from/to, sort), EntryTable, Pagination, "Add entry" button, edit and delete actions.
- **EntryForm** (modal): create and edit; fields title, amount, kind, category, method, date, note.
- **ConfirmDialog**: used for delete.
- **DashboardPage**: month picker (`<input type="month">`), SummaryCards (income, expense, savings), CategoryChart (expense by category), TrendChart (6 months income vs expense), BudgetUsage (progress bars + overspend alert), RecentEntries.
- **BudgetPage**: monthly limit + category limit rows (add/remove; a category can be used once), Save.

## UX rules
- Every data view has a loading state, an empty state and an error state with a retry button.
- Currency shown as `₹` with `en-IN` grouping, no decimals unless needed. Dates `DD MMM YYYY`.
- Income green, expense red, overspend red banner, near limit (>= 80%) amber.
- Forms: labels linked to inputs, error text under the field, focus moves to the first invalid field.
- Works from 360px wide; tables scroll horizontally inside their own container on small screens.
- No `dangerouslySetInnerHTML`.
