import { describe, expect, it } from 'vitest';
import { durationsOf, trendsOf } from '../ci-timings-summary.ts';

const testRun = (
  id: number,
  seconds: number,
): ReturnType<typeof durationsOf> => ({
  id,
  createdAt: '2026-01-01T00:00:00.000Z',
  seconds: new Map([['test', seconds]]),
});

describe('trendsOf', () => {
  it('compares the median of the newest runs with the median of the runs before them, newest first', () => {
    const runs = [120, 100, 110, 60, 90, 70, 999].map((seconds, index) =>
      testRun(6 - index, seconds),
    );

    expect(trendsOf(runs, 3)).toEqual([
      { metric: 'test', recentMedian: 110, previousMedian: 70 },
    ]);
  });
});
