# next-analytics-dashboard

Sanitized skeleton of a production analytics dashboard I built for a franchise network. Same shape, mock data, no client business logic.

**Stack:** Next.js 15 (App Router) · React 19 · Prisma · SQLite (swap to Postgres by changing one line) · Recharts · Tailwind.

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
