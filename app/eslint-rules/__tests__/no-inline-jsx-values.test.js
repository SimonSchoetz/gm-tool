// @vitest-environment node

// @ts-check
import { describe, expect, it } from 'vitest';
import rule from '../no-inline-jsx-values.js';
import { lintInMemory } from './support/lintInMemory.js';

describe('no-inline-jsx-values', () => {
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

  it('reports a value built inside a JSX attribute', () => {
    expect(
      reportingRules('export const a = <A options={[1, 2]} />;\n'),
    ).toEqual(['local/rule-under-test']);
  });

  it('accepts a named value handed to a JSX attribute', () => {
    expect(
      reportingRules('export const a = <A onClick={onClick} />;\n'),
    ).toEqual([]);
  });
});
