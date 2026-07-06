# GrowMore

GrowMore is a Next.js mutual fund platform for browsing, comparing, and tracking Indian mutual funds, with calculator tools (SIP, SWP, goal planning) and JWT-based user auth.

## Tech Stack

- Next.js App Router (React 19)
- MongoDB + Mongoose
- Tailwind CSS
- JWT auth (`jsonwebtoken`) + password hashing (`bcryptjs`)
- Axios for external MFAPI sync

## Features

- Mutual fund list with pagination (`/mutual-funds`)
- Fund comparison (`/compare-funds`)
- SIP, SWP, and goal calculators with interactive charts
- Fund detail page with NAV history chart, derived returns, and built-in SIP/SWP/lumpsum calculators
- Indian numbering format (Lakh, Crore) across all calculators and charts
- User register/login/logout flow
- Account page with watchlist data
- Watchlist add/remove via API toggle endpoint
- Cron-style fund sync route using mfapi.in
- Sitemap at `/sitemap.xml` for SEO
- Responsive design with Tailwind CSS breakpoints

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Install and Run

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Build and Start

```bash
npm run build
npm run start
```

## Environment Variables

Create `.env.local`:

```env
JWT_SECRET=replace_with_secure_secret
CRON_SECRET=replace_with_cron_secret
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

Notes:

- `JWT_SECRET` is used by auth-protected APIs.
- `CRON_SECRET` protects `GET /api/cron/sync-funds` in non-development environments.
- `NEXT_PUBLIC_SITE_URL` is used by `src/app/sitemap.js`.
- Current database connection is defined directly in `src/lib/mongodb.js`.

## Available Scripts

- `npm run dev` - Start local dev server
- `npm run build` - Create production build
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Project Structure

```text
src/
  app/
    api/
      account/
      check-login/
      cron/sync-funds/
      forgot-password/
      funds/
      login/
      logout/
      register/
      reset-password/
      watchlist/
    components/
    mutual-funds/
      [fundId]/
    compare-funds/
    sip-calculator/
    swp/
    goal-calculator/
    account/
    login/
    register/
    forgot-password/
    reset-password/
    watchlist/
    sitemap.js
  lib/
    format.js       # Centralized Indian numbering (Lakh/Crore)
    mongodb.js
  models/
```

## API Documentation

Detailed API docs are available in `docs/API.md`.

## Security Notes

- Auth state is stored in an HTTP-only `token` cookie.
- Passwords are hashed with `bcryptjs`.
- API auth is JWT-based for protected routes.

## Data Source

- Mutual fund sync source: `https://api.mfapi.in/mf`
