# Interview Notes — next-analytics-dashboard

## Одно предложение

> "Продакшн-скелет Next.js 15 дашборда: Server Components тянут агрегаты через Prisma напрямую, чарты — единственные client components. Фильтры — URL params, никакого клиентского стейта. SQLite для dev, Postgres для прод — меняется одной строчкой."

## Ключевые решения

### 1. Server Components + Prisma напрямую, без /api/*

- Server Component `dashboard/page.tsx` вызывает `getKpis()` / `getRevenueByDay()`, которые дёргают Prisma. Всё в одном рендере на сервере.
- Плюсы: нет промежуточного HTTP-hop, нет отдельных API-роутов для валидации, меньше JS в bundle.
- Минусы: нельзя переиспользовать эндпоинт снаружи (мобилка / сторонний клиент). Если понадобится — выделю в `app/api/metrics/route.ts`, но пока YAGNI.

### 2. Client Components — только там, где нужен DOM

- `revenue-chart.tsx` — Recharts рендерит SVG, требует DOM.
- `range-picker.tsx` — использует `useRouter().push()`.
- Всё остальное — server. Это давит bundle размер и время FCP.

### 3. URL params вместо client state для фильтров

- Дашборд с фильтрами обычно ставят на useState + fetchData. Проблемы: back button не работает, ссылку не пошлёшь, SSR-cache бесполезен.
- URL params — работают из коробки: shareable, кешируемые, back-button-корректные.
- Trade-off: клик по preset триггерит full server round-trip. Для мгновенного UX — Server Actions + `useTransition`, но здесь по бенчмарку это <100ms, не оптимизирую.

### 4. Агрегация в SQL, не в JS

- `prisma.$queryRaw` с `GROUP BY strftime('%Y-%m-%d', createdAt)`. На SQLite для demo, на Postgres — `DATE_TRUNC('day', ...)`.
- Тянуть 100K строк в JS и folding — плохо: memory + latency.
- **Индексы**: `createdAt` и `source` — под запросы range-filter и group-by.

### 5. SQLite ↔ Postgres

- В `schema.prisma`: `provider = "sqlite"` → `"postgresql"`. Всё. Единственное различие в коде — SQLite `strftime`, Postgres `DATE_TRUNC`. Я бы обернул в helper функцию, если бы это был не demo.

### 6. Prisma singleton в `lib/db.ts`

- Классический паттерн: в dev-режиме HMR перезагружает модули, каждый раз создаёт новый Prisma-клиент, коннекты копятся. `global.prisma` — dev-only trick.

## Вопросы, которые почти наверняка зададут

**Q: Почему не tRPC / GraphQL / React Query?**
A: (1) Server Components покрывают 90% случаев без библиотек. (2) tRPC круто для типизации, но у меня и так end-to-end TS: server function → server component. (3) Для реального дашборда с частыми live-обновлениями — React Query имеет смысл, но здесь reload по кнопке достаточно.

**Q: Как ты сделаешь compare vs previous period?**
A: Второй параллельный запрос с shifted range (`from = from - (to - from)`, `to = from`). Merge результатов в page.tsx, передаю в KPI cards как `delta`. Ключевое — оба запроса `Promise.all`, чтобы не сериализовать.

**Q: Как кэшируешь тяжёлые агрегаты?**
A: Next.js 15 auto-static для страниц без dynamic-функций — не мой случай (я использую `searchParams`). Варианты: (1) `unstable_cache` вокруг метрик с revalidate 60s. (2) MATERIALIZED VIEW в Postgres на дневные агрегаты, обновляемый крон-джобой.

**Q: SSR медленный при cold connection к БД. Что делать?**
A: (1) Connection pooling — Prisma по умолчанию, но в serverless-контексте нужен PgBouncer. (2) `edge` runtime тут не подходит — Prisma требует node runtime. (3) Warm-up query в middleware.

**Q: Как ты тестировал бы это?**
A: `getKpis()` — юниты против фиксированного seed. `dashboard/page.tsx` — Playwright с seed-БД: (a) базовый рендер, (b) переключение range, (c) пустая БД → "no data" state. Screenshot-тесты на recharts опасны — SVG-diff нестабилен, лучше проверять текст KPI и наличие path элементов.

**Q: Recharts vs Chart.js vs D3?**
A: Recharts — declarative React-компоненты, кастомизация через props. Достаточно для 80% дашбордов. Chart.js — imperative, приходится тащить refs. D3 — если нужны нестандартные визуализации (Sankey, network graph). Для нашего кейса Recharts — минимум работы.

## Что честно НЕ знаешь

- Не пробовал React 19 Suspense boundaries в этом дашборде (для параллельного стриминга). Знаю про API, не крутил под нагрузкой.
- Не гонял под 10K RPS. Для реального прод-объёма пришлось бы измерять и, возможно, вынести аналитику в отдельный ClickHouse-инстанс (у меня был опыт с `@clickhouse/client` в другом проекте).
- Prisma raw SQL vs типизированный API — в спорных случаях выбирал raw для перфа. Знаю, что теряю type safety на выходе — компенсирую `$queryRaw<T[]>` дженериком.

## Что показать live

```bash
npm install
npm run db:push && npm run db:seed
npm run dev
```

Открой `/dashboard`, потыкай пресеты 7d/30d/90d — URL меняется, страница ререндерится с сервера. Открой DevTools → Network → покажи, что в HTML прилетает уже собранная страница (SSR), а не пустой div + JSON. Это визуально впечатляет — многие ожидают SPA-flow с /api-запросом.

Дальше — покажи `lib/metrics.ts` → `$queryRaw`. Скажи: "Аналитика на 100K строк не должна ехать через JS heap. SQL group-by, индексы на createdAt и source."

Потом — `app/dashboard/page.tsx`, укажи на `Promise.all` — три запроса параллельно, ~30ms вместо 90ms.
