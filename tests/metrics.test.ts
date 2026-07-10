import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultRange } from '../lib/date-range';

test('defaultRange returns 30-day window ending now', () => {
  const before = Date.now();
  const { from, to } = defaultRange();
  const after = Date.now();

  assert.ok(to.getTime() >= before && to.getTime() <= after, 'to is now-ish');
  const span = to.getTime() - from.getTime();
  const day = 24 * 60 * 60 * 1000;
  assert.ok(span >= 29.5 * day && span <= 30.5 * day, 'span is ~30 days');
});

test('defaultRange from < to', () => {
  const { from, to } = defaultRange();
  assert.ok(from.getTime() < to.getTime());
});
