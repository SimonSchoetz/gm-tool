// @vitest-environment node

// @ts-check
import { describe, expect, it } from 'vitest';
import rule from '../no-unnormalized-lookup-result.js';
import { lintInMemory } from './support/lintInMemory.js';

describe('no-unnormalized-lookup-result', () => {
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

  it('reports a lookup result stored as it came', () => {
    expect(
      reportingRules(
        'export const run = (items: string[]) => {\n  const found = items.pop();\n  return found;\n};\n',
      ),
    ).toEqual(['local/rule-under-test']);
  });

  it('accepts a lookup result normalised with ??', () => {
    expect(
      reportingRules(
        'export const run = (items: string[]) => {\n  const found = items.pop() ?? null;\n  return found;\n};\n',
      ),
    ).toEqual([]);
  });
});
