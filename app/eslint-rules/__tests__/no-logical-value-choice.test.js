// @vitest-environment node

// @ts-check
import { describe, expect, it } from 'vitest';
import rule from '../no-logical-value-choice.js';
import { lintInMemory } from './support/lintInMemory.js';

describe('no-logical-value-choice', () => {
  const filename = '/p/a.ts';
  /** @param {string} source */
  const reportedLines = (source) =>
    lintInMemory({
      rule,
      files: { [filename]: source },
      filename,
    }).map((message) => message.line);

  it('reports a choice between two values, one that may also be a boolean included', () => {
    expect(
      reportedLines(
        `export const label = (name: string | null, id: string) =>
  (!!name && name) || id;
export const size = (isWide: boolean, width: number) =>
  (isWide && width) || false;
`,
      ),
    ).toEqual([2, 4]);
  });

  it('accepts a boolean, a value that is only tested, and a choice written another way', () => {
    expect(
      reportedLines(
        `export const isShown = (a: boolean, b: boolean, c: boolean) => (a && b) || c;
export const isMissing = (a: string, b: string, c: string) => !((a && b) || c);
export const pick = (a: string, b: string, c: string) => {
  if (((a && b) || c) && a) return a;
  return (a && b) || c ? b : c;
};
export const either = (a: string, b: string) => a || b;
export const nullish = (a: string | null, b: string) => a ?? b;
`,
      ),
    ).toEqual([]);
  });
});
