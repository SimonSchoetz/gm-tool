import { describe, expect, it } from 'vitest';
import { durationsOf, trendsOf } from '../ci-timings-summary.ts';

type RunDurations = ReturnType<typeof durationsOf>;

const at = (second: number) =>
  new Date(Date.UTC(2026, 0, 1, 0, 0, second)).toISOString();

const durations = (id: number, entries: [string, number][]): RunDurations => ({
  id,
  createdAt: at(0),
  seconds: new Map(entries),
});

describe('trendsOf', () => {
  it('compares the median of the newest runs with the median of the runs before them, newest first', () => {
    const runs = [
      durations(6, [['test', 120]]),
      durations(5, [['test', 100]]),
      durations(4, [['test', 110]]),
      durations(3, [['test', 60]]),
      durations(2, [['test', 90]]),
      durations(1, [['test', 70]]),
      durations(0, [['test', 999]]),
    ];

    expect(trendsOf(runs, 3)).toEqual([
      { metric: 'test', recentMedian: 110, previousMedian: 70 },
    ]);
  });
});
