# next-analytics-dashboard

![Next.js 15](https://img.shields.io/badge/Next.js-15-000000?logo=next.js&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?logo=prisma&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-8884D8)
![Tailwind](https://img.shields.io/badge/Tailwind-06B6D4?logo=tailwindcss&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)
[![CI](https://github.com/Pinger1456/next-analytics-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/Pinger1456/next-analytics-dashboard/actions/workflows/ci.yml)

Sanitized skeleton of a production analytics dashboard I built for a franchise network. Same shape, mock data, no client business logic.

**Stack:** Next.js 15 (App Router) · React 19 · Prisma · SQLite (swap to Postgres by changing one line) · Recharts · Tailwind.

## Screenshot

![Dashboard preview](./docs/dashboard.svg)

_Server-rendered dashboard with KPI cards, revenue line chart, source-breakdown bars, and URL-driven range picker (7d / 30d / 90d)._

## Data flow

```mermaid
flowchart LR
    URL["/dashboard?from=&to="] --> P[app/dashboard/page.tsx<br/>Server Component]
    P --> M[lib/metrics.ts]
    M -- prisma.$queryRaw --> DB[(SQLite / Postgres)]
    M --> K[getKpis]
    M --> R[getRevenueByDay]
    M --> S[getRevenueBySource]
    K --> KC[KpiCard × 4<br/>server]
    R --> RC[RevenueChart<br/>'use client']
    S --> SC[SourceBreakdown<br/>server]
    P --> RP[RangePicker<br/>'use client' → router.push]
    RP -.updates URL.-> URL
```

Server Components everywhere except charts. Aggregations run as `GROUP BY` in SQL, not in JS.

## What it does

- Server-rendered dashboard at `/dashboard`
- KPI cards (revenue / orders / customers / AOV)
- Line chart: revenue by day
- Horizontal bar breakdown by traffic source
- Date range presets (7d / 30d / 90d) as URL params — no client state

## Why this shape

- **Server Components everywhere except charts.** The dashboard page pulls data directly from Prisma; only `RevenueChart` and the range picker are `'use client'`. This means less JS to the browser, faster first paint, and no `/api/*` boilerplate.
- **Range in URL, not state.** Presets change `?from=&to=`, page re-renders on the server. Copy-paste-able links, works with browser back button, works with SSR caching.
- **SQL for aggregations, not JavaScript.** `getRevenueByDay` etc. run `GROUP BY` in SQLite/Postgres via `prisma.$queryRaw`. On 100K rows this is 10-100× faster than pulling rows to Node and folding.
- **SQLite for dev, Postgres for prod.** One-line datasource change in `schema.prisma`, everything else stays.

## Run

```bash
npm install
npm run db:push
npm run db:seed
npm run dev
```

Open `http://localhost:3000`. Redirects to `/dashboard`.

## Structure

```
app/
├── layout.tsx
├── page.tsx                 # → /dashboard
└── dashboard/page.tsx       # Server Component: fetches + renders
components/
├── kpi-card.tsx             # server
├── revenue-chart.tsx        # 'use client' (recharts needs DOM)
├── source-breakdown.tsx     # server
└── range-picker.tsx         # 'use client' (router.push)
lib/
├── db.ts                    # prisma singleton
└── metrics.ts               # all queries — one place to optimize
prisma/
├── schema.prisma
└── seed.ts                  # 800 mock orders across 120 days
```

## What's NOT here

- No auth. Wrap `/dashboard` in middleware or use `next-auth` for production.
- No caching layer. `revalidate` on the page or React Cache for repeated calls would be the first step.
- No client-side interactivity beyond range presets. Real dashboard would have compare-vs-prev-period, drilldowns, export CSV.
- No tests. In the prod version, `getKpis()` / `getRevenueByDay()` are unit-tested against a fixed seed.

## Interview crib sheet

See [`INTERVIEW_NOTES.md`](./INTERVIEW_NOTES.md).
