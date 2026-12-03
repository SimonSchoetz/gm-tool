// @vitest-environment node

// @ts-check
import { describe, expect, it } from 'vitest';
import rule from '../no-wrapped-line-comments.js';
import { lintInMemory } from './support/lintInMemory.js';

describe('no-wrapped-line-comments', () => {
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

  it('reports one sentence wrapped across two line comments', () => {
    expect(
      reportingRules(
        '// This sentence continues\n// onto the next line.\nexport const a = 1;\n',
      ),
    ).toEqual(['local/rule-under-test']);
  });

  it('accepts two comment lines that each end their own sentence', () => {
    expect(
      reportingRules(
        '// First statement.\n// Second statement.\nexport const a = 1;\n',
      ),
    ).toEqual([]);
  });
});
