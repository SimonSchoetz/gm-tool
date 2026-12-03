// @vitest-environment node

// @ts-check
import { describe, expect, it } from 'vitest';
import rule from '../no-constant-argument.js';
import { lintInMemory } from './support/lintInMemory.js';

describe('no-constant-argument', () => {
  const filename = '/p/a.ts';
  /** @param {string} source */
  const reportingRules = (source) =>
    lintInMemory({
      rule,
      files: {
        [filename]: source,
      },
      filename,
    }).map((message) => message.ruleId);

  it('reports a parameter every call gives the same value', () => {
    expect(
      reportingRules(
        'export const same = (min: number) => min;\nsame(1);\nsame(1);\n',
      ),
    ).toEqual(['local/rule-under-test']);
  });

  it('accepts a parameter whose calls differ', () => {
    expect(
      reportingRules('export const f = (n: number) => n;\nf(1);\nf(2);\n'),
    ).toEqual([]);
  });
});
