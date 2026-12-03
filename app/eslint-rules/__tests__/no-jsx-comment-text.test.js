// @vitest-environment node

// @ts-check
import { describe, expect, it } from 'vitest';
import rule from '../no-jsx-comment-text.js';
import { lintInMemory } from './support/lintInMemory.js';

describe('no-jsx-comment-text', () => {
  const filename = '/p/a.tsx';
  /** @param {string} source */
  const reportingRules = (source) =>
    lintInMemory({
      rule,
      files: {
        [filename]: source,
      },
      filename,
    }).map((message) => message.ruleId);

  it('reports a comment written as JSX children text, which renders in the UI', () => {
    expect(
      reportingRules(
        'export const a = <div>\n  // note\n  <span />\n</div>;\n',
      ),
    ).toEqual(['local/rule-under-test']);
  });

  it('accepts a braced comment in children', () => {
    expect(
      reportingRules(
        'export const a = <div>\n  {/* note */}\n  <span />\n</div>;\n',
      ),
    ).toEqual([]);
  });
});
