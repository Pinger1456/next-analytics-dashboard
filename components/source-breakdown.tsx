// Server Component — простые полоски, DOM без интерактива. Recharts не нужен.

type Row = { source: string; revenue: number };

export function SourceBreakdown({ data }: { data: Row[] }) {
  if (!data.length) return <p className="text-sm text-muted">No sources.</p>;

  const max = Math.max(...data.map((d) => d.revenue));

  return (
    <ul className="space-y-3">
      {data.map((row) => (
        <li key={row.source}>
          <div className="flex justify-between text-sm mb-1">
            <span className="font-medium text-ink">{row.source}</span>
            <span className="text-muted tabular-nums">{row.revenue.toLocaleString()} ₽</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-ink"
              style={{ width: `${(row.revenue / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
