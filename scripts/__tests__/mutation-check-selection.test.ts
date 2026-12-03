import { describe, it, expect, vi } from 'vitest';
import { lineRangesFor, selectFiles } from '../mutation-check-selection.ts';

describe('selectFiles', () => {
  const changedPaths = ['util/b.ts', 'util/a.ts', 'util/__tests__/a.test.ts'];
  const trackedPaths = [
    'util/a.ts',
    'util/b.ts',
    'util/c.ts',
    'util/c.ts',
    'src/types/x.d.ts',
  ];
  const lists = () => ({
    all: false,
    listChangedPaths: vi.fn(() => changedPaths),
    listTrackedPaths: vi.fn(() => trackedPaths),
  });

  it('without all, selects only the changed production sources, sorted, and never lists the tracked ones', () => {
    const input = lists();

    expect(selectFiles({ ...input, requestedFiles: [] }).selected).toEqual([
      'util/a.ts',
      'util/b.ts',
    ]);
    expect(input.listTrackedPaths).not.toHaveBeenCalled();
  });
});

describe('lineRangesFor', () => {
  it('gives no line for a file the branch did not change, though it has ledger entries', () => {
    expect(
      lineRangesFor({
        all: false,
        appRelativePath: 'util/other.ts',
        untrackedPaths: new Set(),
        changedLines: new Map([['app/util/a.ts', [{ start: 3, end: 5 }]]]),
        ledgerSpans: () => [{ start: 20, end: 21 }],
      }),
    ).toEqual([]);
  });
});
