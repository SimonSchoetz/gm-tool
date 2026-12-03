import { describe, it, expect } from 'vitest';
import {
  entryFor,
  matchLedger,
  type LedgerEntry,
  type MutatedRanges,
  type SourceLines,
  type LocatedMutant,
} from '../mutation-check-ledger.ts';

// The same guard line stands in two functions.
const NAME_FIELD = [
  'export const shownName = (entry: Entry | null) => {',
  "  if (entry === null) return '';",
  '  return entry.name;',
  '};',
  'export const automaticName = (entry: Entry | null) => {',
  "  if (entry === null) return '';",
  '  return entry.automaticName;',
  '};',
];

const sourcesOf =
  (files: Record<string, string[]>): SourceLines =>
  (file) =>
    files[file] ?? null;

const sourceLines = sourcesOf({ 'src/NameField.tsx': NAME_FIELD });

const survivor = (overrides: Partial<LocatedMutant> = {}): LocatedMutant => ({
  file: 'src/NameField.tsx',
  line: 2,
  column: 30,
  endLine: 2,
  mutator: 'StringLiteral',
  replacement: '"Stryker was here!"',
  ...overrides,
});

const entry = (overrides: Partial<LedgerEntry> = {}): LedgerEntry => ({
  ...entryFor(
    survivor(),
    sourceLines,
    'the field renders nothing while the entry is null',
  ),
  ...overrides,
});

const ranges = (
  file: string,
  value: { start: number; end: number }[],
): MutatedRanges => new Map([[file, value]]);

describe('matchLedger', () => {
  it('accepts a survivor its entry names and reports nothing', () => {
    const result = matchLedger({
      entries: [entry()],
      mutants: [survivor()],
      sourceLines,
      mutatedRanges: ranges('src/NameField.tsx', [{ start: 2, end: 2 }]),
    });

    expect(result).toEqual({ unmatched: [], stale: [] });
  });

  it.each([
    ['another mutator', { mutator: 'ConditionalExpression' }],
    ['another replacement', { replacement: '""' }],
    ['the identical line further down', { line: 6 }],
  ])(
    'does not accept a survivor that differs from the entry by %s',
    (_name, overrides) => {
      const other = survivor(overrides);

      const result = matchLedger({
        entries: [entry()],
        mutants: [other],
        sourceLines,
        mutatedRanges: ranges('src/NameField.tsx', [{ start: 2, end: 6 }]),
      });

      expect(result.unmatched).toEqual([other]);
    },
  );
});
