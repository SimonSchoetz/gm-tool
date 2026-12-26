import { describe, it, expect, vi } from 'vitest';
import {
  filesFailingTheRun,
  lineRangesFor,
  missingPaths,
  scopeOfRequestedFiles,
  selectFiles,
} from '../mutation-check-selection.ts';

describe('selectFiles', () => {
  const changedPaths = [
    'util/b.ts',
    'util/a.ts',
    'util/__tests__/a.test.ts',
    'src/hooks/useBorderFx/useBorderFx.ts',
  ];

  it('without all, selects only the changed production sources, sorted, and never lists the tracked ones', () => {
    const listTrackedPaths = vi.fn((): string[] => []);

    const { selected } = selectFiles({
      all: false,
      listChangedPaths: () => changedPaths,
      listTrackedPaths,
      requestedFiles: [],
    });

    expect(selected).toEqual(['util/a.ts', 'util/b.ts']);
    expect(listTrackedPaths).not.toHaveBeenCalled();
  });
});

describe('scopeOfRequestedFiles', () => {
  const statusesOf = (all: boolean) =>
    scopeOfRequestedFiles({
      all,
      baseBranch: 'main',
      candidates: [],
      changedRustFiles: ['src-tauri/src/changed.rs'],
      requestedFiles: [
        'src-tauri/src/changed.rs',
        'src-tauri/src/unchanged.rs',
        'src-tauri/build.rs',
      ],
      exists: () => true,
      hasOwnTestFile: () => false,
    }).map(({ status }) => status);

  it('mutates a given Rust source that changed, or any with all, and no other .rs file', () => {
    expect(statusesOf(false)).toEqual(['mutated', 'outOfScope', 'outOfScope']);
    expect(statusesOf(true)).toEqual(['mutated', 'mutated', 'outOfScope']);
  });
});

describe('filesFailingTheRun', () => {
  it('fails an out-of-scope .rs file even when no given file is mutated', () => {
    const outOfScope = {
      file: 'src-tauri/src/a.rs',
      status: 'outOfScope' as const,
      reason: 'not changed against main',
    };

    expect(filesFailingTheRun([outOfScope])).toEqual([outOfScope]);
  });

  it('fails an out-of-scope file only when another given file is mutated', () => {
    const outOfScope = {
      file: 'src/a.tsx',
      status: 'outOfScope' as const,
      reason: 'not a production source',
    };
    const untested = {
      file: 'util/b.ts',
      status: 'untested' as const,
      reason: 'no own test file',
    };
    const mutated = {
      file: 'util/c.ts',
      status: 'mutated' as const,
      reason: null,
    };

    expect(filesFailingTheRun([outOfScope, untested])).toEqual([]);
    expect(filesFailingTheRun([outOfScope, untested, mutated])).toEqual([
      outOfScope,
    ]);
  });
});

describe('missingPaths', () => {
  it('names each path found neither from the repository root nor under app/', () => {
    const existing = new Set(['scripts/a.ts', 'app/util/b.ts']);

    expect(
      missingPaths({
        givenPaths: [
          'scripts/a.ts',
          'util/b.ts',
          'app/util/b.ts',
          'util/typo.ts',
          'app/scripts/a.ts',
        ],
        exists: (file) => existing.has(file),
      }),
    ).toEqual(['util/typo.ts', 'app/scripts/a.ts']);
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
