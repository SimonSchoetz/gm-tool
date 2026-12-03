// @vitest-environment node

// @ts-check
import { describe, expect, it } from 'vitest';
import rule from '../no-undefined-comparison.js';
import { lintInMemory } from './support/lintInMemory.js';

describe('no-undefined-comparison', () => {
  const filename = '/p/__tests__/a.test.ts';
  /** @param {string} source */
  const reportingRules = (source) =>
    lintInMemory({
      rule,
      files: {
        [filename]: source,
      },
      filename,
    }).map((message) => message.ruleId);

  it('reports a branch on undefined', () => {
    expect(
      reportingRules(
        'export const run = (items: string[]) => {\n  const found = items.at(-1);\n  return found === undefined;\n};\n',
      ),
    ).toEqual(['local/rule-under-test']);
  });

  it('accepts telling an omitted optional parameter from a falsy value', () => {
    expect(
      reportingRules(
        'export const run = (zIndex?: number) => zIndex !== undefined;\n',
      ),
    ).toEqual([]);
  });
});
