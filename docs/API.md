# GrowMore API Documentation

This document describes the API routes implemented under `src/app/api`.

## Base URL

- Local: `http://localhost:3000`
- Production: your deployed domain

All routes are relative to `/api`.

## Authentication Model

- Login sets an HTTP-only cookie named `token`.
- Protected endpoints verify this JWT cookie using `JWT_SECRET`.
- Cookie expiry is set to 7 days at login.

## Response Conventions

- Most endpoints return JSON (`NextResponse.json`).
- Status codes vary by route and are documented below.
- Some protected route failures currently return `500` with error text (implementation detail), not always `401`.

---

## `POST /api/register`

Create a new user.

Request body:

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "phone": "9876543210",
  "password": "strongPassword"
}
```

Validation rules:

- `phone` must match exactly 10 digits (`^\d{10}$`).
- `email` must be unique.

Success response:

- Status: `201`

```json
{
  "message": "User registered successfully"
}
```

Error responses:

- `400` if phone is invalid or email already exists
- `500` on server/db error

---

## `POST /api/login`

Authenticate user and set JWT cookie.

Request body:

```json
{
  "email": "jane@example.com",
  "password": "strongPassword"
}
```

Success response:

- Status: `200`
- Sets cookie: `token` (HTTP-only, max-age 7 days)

```json
{
  "message": "Login successful"
}
```

Error responses:

- `401` invalid email/password
- `500` server error

---

## `POST /api/logout`

Clear auth cookie.

Request body: none

Success response:

- Status: `200`
- Cookie `token` is reset with `maxAge: 0`

```json
{
  "message": "Logged out successfully"
}
```

---

## `GET /api/check-login`

Check whether user is authenticated.

Request requirements:

- `token` cookie must be present and valid.

Success response:

- Status: `200`

```json
{
  "message": "Logged in"
}
```

Error response:

- `401` when missing/invalid token

```json
{
  "error": "Not logged in"
}
```

---

## `POST /api/forgot-password`

Verify that a user email exists before reset.

Request body:

```json
{
  "email": "jane@example.com"
}
```

Success response:

- Status: `200`

```json
{
  "message": "Email verified. Proceed to reset password."
}
```

Error responses:

- `404` if email not found
- `500` on server/db error

Note:

- No reset token/email is generated in current implementation.

---

## `POST /api/reset-password`

Reset password using email lookup.

Request body:

```json
{
  "email": "jane@example.com",
  "password": "newStrongPassword"
}
```

Behavior:

- Finds user by `email`.
- Hashes `password` with bcrypt salt rounds = 10.
- Updates stored password.

Success response:

- Status: `200`

```json
{
  "message": "Password updated successfully"
}
```

Error responses:

- `404` if email not found
- `500` on server/db error

---

## `GET /api/account`

Fetch authenticated user profile and watchlist.

Authentication:

- Requires valid `token` cookie.

Success response:

- Status: `200`

```json
{
  "user": {
    "_id": "...",
    "name": "Jane Doe",
    "email": "jane@example.com",
    "phone": "9876543210"
  },
  "watchlist": [
    {
      "_id": "...",
      "userId": "...",
      "schemeCode": "118834",
      "schemeName": "Fund Name",
      "createdAt": "...",
      "updatedAt": "..."
    }
  ]
}
```

Error responses:

- `404` if user not found
- `500` for authentication or server errors (current behavior)

---

## `GET /api/funds`

Return paginated fund data from MongoDB.

Query params:

- `page` (default `1`, minimum `1`)
- `limit` (default `50`, min `1`, max `100`)

Example:

- `GET /api/funds?page=2&limit=25`

Success response:

- Status: `200`

```json
{
  "funds": [
    {
      "schemeCode": "118834",
      "schemeName": "Fund Name"
    }
  ],
  "count": 25,
  "pagination": {
    "page": 2,
    "limit": 25,
    "totalCount": 8000,
    "totalPages": 320,
    "hasMore": true
  }
}
```

Empty database response (page 1):

```json
{
  "funds": [],
  "count": 0,
  "pagination": {
    "page": 1,
    "limit": 50,
    "totalCount": 0,
    "totalPages": 0
  },
  "message": "No funds found in database. Please ensure data is seeded."
}
```

Error response:

- `500` fetch failure

---

## `GET /api/watchlist`

Return watchlist for logged-in user.

Behavior:

- If user is not authenticated, route returns an empty watchlist instead of error.

Success response:

- Status: `200`

```json
{
  "watchlist": [
    {
      "_id": "...",
      "userId": "...",
      "schemeCode": "118834",
      "schemeName": "Fund Name",
      "fund_house": "...",
      "scheme_category": "...",
      "scheme_type": "...",
      "nav": "123.45",
      "date": "06-03-2026",
      "createdAt": "...",
      "updatedAt": "..."
    }
  ]
}
```

Unauthenticated response:

```json
{
  "watchlist": []
}
```

Error response:

- `500` on server/db failure

---

## `POST /api/watchlist`

Toggle watchlist entry for authenticated user.

Authentication:

- Requires valid `token` cookie.

Request body:

```json
{
  "schemeCode": "118834",
  "schemeName": "Fund Name",
  "fund_house": "Fund House",
  "scheme_category": "Equity",
  "scheme_type": "Open Ended",
  "nav": "123.45",
  "date": "06-03-2026"
}
```

Behavior:

- If item exists for `{ userId, schemeCode }`, it is removed.
- If not, it is inserted.
- Returns updated full watchlist.

Success response:

- Status: `200`

```json
{
  "watchlist": [
    {
      "schemeCode": "118834",
      "schemeName": "Fund Name"
    }
  ]
}
```

Error response:

- `500` update failure

---

## `GET /api/cron/sync-funds`

Sync active funds from `https://api.mfapi.in/mf` into MongoDB.

Access control:

- Query param `secret` is validated.
- In production, request is authorized when:
  - `secret === CRON_SECRET`, or
  - `secret === demo`
- In development, auth check is bypassed.
- If `CRON_SECRET` is missing in production, route returns `500`.

Example:

- `GET /api/cron/sync-funds?secret=your_cron_secret`

Behavior summary:

- Fetches master fund list.
- Processes in batches of 50.
- Fetches detail per scheme with retry (up to 2 retries).
- Marks fund active if latest NAV date is within 10 days.
- Upserts active funds into DB.

Success response:

- Status: `200`

```json
{
  "message": "✅ Active funds synced successfully",
  "totalActive": 1234,
  "totalFailed": 12
}
```

Error responses:

- `401` unauthorized secret in non-dev environments
- `500` configuration or sync error

---

## Data Models Used by APIs

### User

- `name: string`
- `email: string` (unique)
- `phone: string` (required)
- `password: string` (bcrypt hash)

### Watchlist

- `userId: ObjectId` (required)
- `schemeCode: string` (required)
- `schemeName: string`
- `fund_house: string`
- `scheme_category: string`
- `scheme_type: string`
- `nav: string`
- `date: string`
- `createdAt: Date`
- `updatedAt: Date`

Unique index: `{ userId: 1, schemeCode: 1 }`

### Fund

Common fields returned by list endpoints:

- `schemeCode: string` (unique)
- `schemeName: string`
- `fund_house: string`
- `scheme_category: string`
- `scheme_type: string`
- `nav: string`
- `date: string`
- `meta: mixed`
- `data: mixed`
- `createdAt: Date`
- `updatedAt: Date`
