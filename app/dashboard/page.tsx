// Server Component — данные тянутся прямо в рендере, без промежуточного API.
// Так делаешь, когда клиенту не нужны интерактивные фильтры на клиенте (у нас — URL params).
// Если бы был живой фильтр без reload — вынес бы через useTransition + server actions.

import { subDays } from 'date-fns';
import { KpiCard } from '@/components/kpi-card';
import { RevenueChart } from '@/components/revenue-chart';
import { SourceBreakdown } from '@/components/source-breakdown';
import { RangePicker } from '@/components/range-picker';
import {
  getKpis,
  getRevenueByDay,
  getRevenueBySource,
} from '@/lib/metrics';

type Search = { from?: string; to?: string };

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const { from: fromParam, to: toParam } = await searchParams;
  const to = toParam ? new Date(toParam) : new Date();
  const from = fromParam ? new Date(fromParam) : subDays(to, 30);
  const range = { from, to };

  const [kpis, revenueByDay, revenueBySource] = await Promise.all([
    getKpis(range),
    getRevenueByDay(range),
    getRevenueBySource(range),
  ]);

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <header className="mb-8 flex items-baseline justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Revenue overview</h1>
          <p className="text-sm text-muted mt-1">
            Sanitized demo based on a production dashboard for a franchise network.
          </p>
        </div>
        <RangePicker from={from} to={to} />
      </header>

      <section className="grid grid-cols-4 gap-4">
        <KpiCard label="Revenue" value={`${kpis.revenue.toLocaleString()} ₽`} />
        <KpiCard label="Orders" value={kpis.orders.toString()} />
        <KpiCard label="Customers" value={kpis.customers.toString()} />
        <KpiCard label="AOV" value={`${kpis.aov.toLocaleString()} ₽`} />
      </section>

      <section className="mt-8 grid grid-cols-3 gap-6">
        <div className="col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-medium text-muted mb-4">Revenue by day</h2>
          <RevenueChart data={revenueByDay} />
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-medium text-muted mb-4">By source</h2>
          <SourceBreakdown data={revenueBySource} />
        </div>
      </section>
    </main>
  );
}
