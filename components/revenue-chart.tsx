'use client';
// Client Component — recharts работает только в браузере (нужен DOM для SVG).
// Server-side мы уже посчитали данные, сюда прилетает готовый массив.

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

type Point = { day: string; revenue: number };

export function RevenueChart({ data }: { data: Point[] }) {
  if (!data.length) {
    return <p className="text-sm text-muted">No data for selected range.</p>;
  }
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 8, right: 16, bottom: 0, left: -20 }}>
          <CartesianGrid stroke="#e2e8f0" strokeDasharray="2 4" vertical={false} />
          <XAxis dataKey="day" fontSize={11} tickLine={false} axisLine={false} />
          <YAxis fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
          <Tooltip
            formatter={(v: number) => [`${v.toLocaleString()} ₽`, 'Revenue']}
            contentStyle={{ borderRadius: 8, borderColor: '#cbd5e1', fontSize: 12 }}
          />
          <Line type="monotone" dataKey="revenue" stroke="#0d1b2a" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
