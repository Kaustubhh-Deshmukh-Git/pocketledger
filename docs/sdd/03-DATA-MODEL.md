# 03 - Data model

## Shared constants (server `constants/finance.js`, client `utils/constants.js`)
- KINDS: `income`, `expense`
- CATEGORIES: `Salary`, `Freelance`, `Food`, `Rent`, `Transport`, `Shopping`, `Entertainment`, `Bills`, `Health`, `Education`, `Other`
- METHODS: `cash`, `card`, `upi`, `bank`, `other`

## User
| Field | Type | Rules |
|---|---|---|
| name | String | required, trim, 2-50 chars |
| email | String | required, unique, lowercase, trim, valid email |
| password | String | required, `select: false`, stored as bcrypt hash (cost 10) |
| createdAt, updatedAt | Date | timestamps |

- Hash in a `pre('save')` hook only when `password` is modified.
- Method `matchesPassword(plain)` compares with bcrypt.
- `toJSON` removes `password` and `__v`.

## Entry
| Field | Type | Rules |
|---|---|---|
| user | ObjectId (ref User) | required, indexed |
| title | String | required, trim, 1-100 chars |
| amount | Number | required, min 0.01, max 1000000000 |
| kind | String | required, enum KINDS |
| category | String | required, enum CATEGORIES |
| method | String | enum METHODS, default `other` |
| note | String | trim, max 300, default "" |
| date | Date | required, default now |
| createdAt, updatedAt | Date | timestamps |

Indexes: `{ user: 1, date: -1 }`, `{ user: 1, kind: 1, category: 1 }`.

## Budget
| Field | Type | Rules |
|---|---|---|
| user | ObjectId (ref User) | required, **unique** (one budget per user) |
| monthlyLimit | Number | min 0, default 0 (0 = no overall limit) |
| categoryLimits | [{ category, limit }] | category enum CATEGORIES (not Salary/Freelance), limit > 0, no duplicate categories |
| createdAt, updatedAt | Date | timestamps |
