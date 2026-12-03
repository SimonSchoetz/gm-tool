// @vitest-environment node

// @ts-check
import { describe, expect, it } from 'vitest';
import rule from '../no-written-undefined.js';
import { lintInMemory } from './support/lintInMemory.js';

describe('no-written-undefined', () => {
  const filename = '/p/__tests__/a.test.ts';
  /** @param {string} source */
  const reportingRules = (source) =>
    lintInMemory({
      rule,
      files: {
        '/p/__tests__/node_modules/lib/index.d.ts':
          'export declare const take: (...values: unknown[]) => void;\n',
        [filename]: source,
      },
      filename,
    }).map((message) => message.ruleId);

  it('reports undefined written as a value', () => {
    expect(
      reportingRules(
        "import { take } from './node_modules/lib/index';\nexport const run = () => take;\nexport const a = undefined;\n",
      ),
    ).toEqual(['local/rule-under-test']);
  });

  it('accepts undefined handed to a package function', () => {
    expect(
      reportingRules(
        "import { take } from './node_modules/lib/index';\ntake(1, undefined);\n",
      ),
    ).toEqual([]);
  });
});
