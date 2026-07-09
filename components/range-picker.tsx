'use client';
// Пресеты периодов через URL params — Server Component page.tsx их читает и
// заново рендерится. Без стейта на клиенте.

import { useRouter } from 'next/navigation';
import { subDays, format } from 'date-fns';

const PRESETS = [
  { label: '7d', days: 7 },
  { label: '30d', days: 30 },
  { label: '90d', days: 90 },
];

export function RangePicker({ from, to }: { from: Date; to: Date }) {
  const router = useRouter();
  const currentDays = Math.round(
    (to.getTime() - from.getTime()) / (24 * 3600 * 1000)
  );

  const set = (days: number) => {
    const nextTo = new Date();
    const nextFrom = subDays(nextTo, days);
    const q = new URLSearchParams({
      from: format(nextFrom, 'yyyy-MM-dd'),
      to: format(nextTo, 'yyyy-MM-dd'),
    });
    router.push(`/dashboard?${q.toString()}`);
  };

  return (
    <div className="flex items-center gap-1 rounded-full bg-white border border-slate-200 p-1">
      {PRESETS.map((p) => (
        <button
          key={p.label}
          onClick={() => set(p.days)}
          className={`px-3 py-1 text-sm rounded-full transition ${
            currentDays === p.days
              ? 'bg-ink text-white'
              : 'text-muted hover:text-ink'
          }`}
        >
          {p.label}
        </button>
      ))}
    </div>
  );
}
