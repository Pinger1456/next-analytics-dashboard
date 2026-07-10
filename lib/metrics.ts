// Все SQL-запросы для дашборда живут здесь. Одно место для оптимизаций и индексов.
//
// Специально:
//   - Group-by день/источник — на SQL стороне (Prisma raw), не в JS. На 100K строк
//     разница на порядок.
//   - Все запросы принимают fromDate/toDate — не тянем всю таблицу в память.

import { format } from 'date-fns';
import { prisma } from './db';
import type { DateRange } from './date-range';

export { defaultRange } from './date-range';
export type { DateRange } from './date-range';

export async function getKpis({ from, to }: DateRange) {
  const rows = await prisma.$queryRaw<
    { total: number; orders: bigint; customers: bigint }[]
  >`
    SELECT
      COALESCE(SUM(amount), 0) as total,
      COUNT(*)                 as orders,
      COUNT(DISTINCT customerId) as customers
    FROM "Order"
    WHERE createdAt >= ${from} AND createdAt <= ${to}
  `;
  const r = rows[0];
  const orders = Number(r.orders);
  return {
    revenue: Math.round(r.total),
    orders,
    customers: Number(r.customers),
    aov: orders ? Math.round(r.total / orders) : 0,
  };
}

export async function getRevenueByDay({ from, to }: DateRange) {
  const rows = await prisma.$queryRaw<{ day: string; revenue: number }[]>`
    SELECT
      strftime('%Y-%m-%d', createdAt) as day,
      SUM(amount)                      as revenue
    FROM "Order"
    WHERE createdAt >= ${from} AND createdAt <= ${to}
    GROUP BY day
    ORDER BY day ASC
  `;
  return rows.map((r) => ({
    day: format(new Date(r.day), 'MMM d'),
    revenue: Math.round(r.revenue),
  }));
}

export async function getRevenueBySource({ from, to }: DateRange) {
  const rows = await prisma.$queryRaw<{ source: string; revenue: number }[]>`
    SELECT source, SUM(amount) as revenue
    FROM "Order"
    WHERE createdAt >= ${from} AND createdAt <= ${to}
    GROUP BY source
    ORDER BY revenue DESC
  `;
  return rows.map((r) => ({ source: r.source, revenue: Math.round(r.revenue) }));
}
