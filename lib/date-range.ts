// Pure date-range helpers. Kept out of metrics.ts so tests don't need Prisma.

import { subDays } from 'date-fns';

export type DateRange = { from: Date; to: Date };

export function defaultRange(): DateRange {
  const to = new Date();
  return { from: subDays(to, 30), to };
}
