# 04 - API contract

Base path `/api`. JSON only. All routes except `/api/health`, `/api/auth/register`, `/api/auth/login`, `/api/auth/logout` accept either the `HttpOnly` `pl_token` cookie or `Authorization: Bearer <token>`.

## Envelope
Success: `{ "success": true, "data": ... }`
Error: `{ "success": false, "message": "Human readable", "errors": [{ "field": "email", "message": "Invalid email" }] }` (`errors` only for validation failures)

## Status codes
| Code | Meaning |
|---|---|
| 200 / 201 | OK / created |
| 400 | Validation failed, bad ObjectId, bad query param |
| 401 | Missing, invalid or expired token; wrong login credentials |
| 404 | Route not found, or entry not found **or owned by someone else** |
| 409 | Duplicate email |
| 429 | Rate limit hit |
| 500 | Unexpected error (generic message in production) |

## Health
`GET /api/health` -> `200 { status: "ok", uptime }`

## Auth
| Endpoint | Body | Success | Errors |
|---|---|---|---|
| `POST /api/auth/register` | `name, email, password` | `201 { user, token }` | 400 validation, 409 email exists |
| `POST /api/auth/login` | `email, password` | `200 { user, token }` | 400 validation, 401 "Invalid email or password" (same text for unknown email and wrong password) |
| `GET /api/auth/me` | - | `200 { user }` | 401 |
| `POST /api/auth/logout` | - | `200 { ok: true }` (clears `pl_token` cookie) | - |

Rules: name 2-50 chars; email valid (normalized to lowercase); password min 8 chars with at least one letter and one number.
Token payload `{ sub: <userId> }`, expiry from `JWT_EXPIRES_IN` (7d).

## Entries (all protected, all scoped to the logged-in user)
| Endpoint | Notes |
|---|---|
| `POST /api/entries` | body per Entry model; `201 { entry }` |
| `GET /api/entries/:id` | 400 invalid id, 404 not found/not yours |
| `PUT /api/entries/:id` | full update with same rules as create (omitted `method` resets to `other`, omitted `note` resets to `""`); `200 { entry }` |
| `DELETE /api/entries/:id` | `200 { id }` |
| `GET /api/entries` | list, see below |

### List query parameters
| Param | Rule | Default |
|---|---|---|
| page | integer >= 1 | 1 |
| limit | integer 1-50 | 10 |
| kind | income \| expense | all |
| category | one of CATEGORIES | all |
| q | text, max 100, matched (case-insensitive, regex-escaped) against title and note | none |
| from, to | `YYYY-MM-DD`, inclusive in UTC (`from` `00:00:00.000Z` to `to` `23:59:59.999Z`), from <= to | none |
| sort | `newest` \| `oldest` \| `high` \| `low` | `newest` |

Response: `{ items: [Entry], page, limit, total, pages }`. `pages = max(1, ceil(total / limit))`.
Any invalid param -> 400 with `errors`.

## Budget (protected)
| Endpoint | Behaviour |
|---|---|
| `GET /api/budget` | `200 { budget }`; if none exists returns `{ monthlyLimit: 0, categoryLimits: [] }` (does not create) |
| `PUT /api/budget` | body `{ monthlyLimit, categoryLimits }`; upsert; 400 on duplicate category, negative limit, `Salary`/`Freelance`, or invalid category |

## Summary (protected)
`GET /api/summary?month=YYYY-MM` (default: current UTC month; must match `^\d{4}-(0[1-9]|1[0-2])$`, invalid -> 400)

```json
{
  "month": "2026-12",
  "totals": { "income": 0, "expense": 0, "savings": 0 },
  "byCategory": [ { "category": "Food", "total": 0, "percent": 0 } ],
  "trend": [ { "month": "2026-07", "income": 0, "expense": 0 } ],
  "recent": [ "...5 newest entries of the month" ],
  "budget": {
    "hasBudget": false, "monthlyLimit": 0, "spent": 0, "remaining": 0,
    "usedPercent": 0, "overspent": false,
    "categories": [ { "category": "Food", "limit": 0, "spent": 0, "usedPercent": 0, "overspent": false } ]
  }
}
```
Rules:
- `savings = income - expense`.
- `byCategory` counts **expenses only**, sorted by total desc; `percent` = share of total expense, 1 decimal (`[]` when total expense is `0`).
- `trend` has exactly 6 items, oldest first, ending with the requested month (zeros when empty).
- `recent` is sorted by `{ date: -1, createdAt: -1 }`.
- `spent` = total expense of the month. `remaining = monthlyLimit - spent` (may be negative).
- `usedPercent = monthlyLimit > 0 ? round(spent / monthlyLimit * 100) : 0`. `overspent = monthlyLimit > 0 && spent > monthlyLimit`.
- `hasBudget = monthlyLimit > 0 || categoryLimits.length > 0`.
- Per-category `spent` = that category's expense total in the month; `usedPercent` uses `Math.round(spent / limit * 100)`; `overspent = spent > limit`.
- Amounts rounded to 2 decimals.

## Optional (E1) `GET /api/summary/insights?month=YYYY-MM`
`200 { insights: [ { type: "warning"|"info"|"good", message } ] }` built from rules only (see PROMPTS E1).

## Security rules
- Rate limits: `/api/auth/login` and `/api/auth/register` 20 requests / 15 min / IP (`authLimiter`); all other `/api/*` routes including `/api/auth/me` and `/api/auth/logout` 300 / 15 min / IP (`apiLimiter`). Skipped when `NODE_ENV=test`.
- Auth cookie (`pl_token`) is `HttpOnly`, `Secure`, `SameSite=None`, and `Partitioned` (CHIPS) in production; `CLIENT_URL` must be an explicit `http(s)` origin (never `*`).
- Reject request bodies and query objects that contain keys starting with `$` or containing `.` (NoSQL operator injection) with 400.
- Production 500 errors log only the error name and an 8-char correlation `ref` ID (never raw `err.message`).
- Body size limit 10kb.
