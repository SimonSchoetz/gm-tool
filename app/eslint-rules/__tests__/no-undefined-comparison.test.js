// @vitest-environment node

// @ts-check
import { describe, expect, it } from 'vitest';
import rule, { comparedWithUndefined } from '../no-undefined-comparison.js';
import { lintInMemory } from './support/lintInMemory.js';

const left = { type: 'Identifier', name: 'value' };
const undefinedOperand = { type: 'Identifier', name: 'undefined' };

describe('comparedWithUndefined', () => {
  it.each(['===', '!==', '==', '!='])(
    'returns the other operand of a %s comparison with undefined on either side',
    (operator) => {
      expect(
        comparedWithUndefined({ operator, left, right: undefinedOperand }),
      ).toBe(left);
      expect(
        comparedWithUndefined({
          operator,
          left: undefinedOperand,
          right: left,
        }),
      ).toBe(left);
    },
  );

  it('returns null for another operator, and for a comparison without undefined', () => {
    expect(
      comparedWithUndefined({ operator: '<', left, right: undefinedOperand }),
    ).toBeNull();
    expect(
      comparedWithUndefined({
        operator: '===',
        left,
        right: { type: 'Identifier', name: 'other' },
      }),
    ).toBeNull();
    expect(
      comparedWithUndefined({
        operator: '===',
        left,
        right: { type: 'Literal', name: 'undefined' },
      }),
    ).toBeNull();
  });
});

describe('no-undefined-comparison through ESLint', () => {
  const message =
    'Never branch on `undefined` (app/CLAUDE.md — TypeScript Coding Style): normalise the value with `?? null` and compare it with `null`, or test it for truthiness. Comparing a `?:` prop or parameter with `undefined` stays allowed.';

  /** @param {string} code */
  const lint = (code) =>
    lintInMemory({
      rule,
      files: { '/p/__tests__/a.test.ts': code },
      filename: '/p/__tests__/a.test.ts',
    }).map(({ line, message: text }) => [line, text]);

  it.each([
    [
      'a local variable holding an .at() result',
      'export const run = (items: string[]) => {\n  const found = items.at(-1);\n  return found === undefined;\n};\n',
    ],
    [
      'a call result',
      'type Item = { getChecked: () => boolean | undefined };\nexport const run = (item: Item) =>\n  item.getChecked() !== undefined;\n',
    ],
    [
      'a required parameter typed | undefined, with undefined on the left',
      '// A parameter the caller must pass.\nexport const run = (zIndex: number | undefined) =>\n  undefined == zIndex;\n',
    ],
    [
      'a property declared | undefined but not optional',
      'type Props = { zIndex: number | undefined };\nexport const run = (props: Props) =>\n  props.zIndex != undefined;\n',
    ],
    [
      'a destructured property with a default',
      'type Props = { zIndex?: number };\nexport const run = ({ zIndex = 1 }: Props) =>\n  zIndex === undefined;\n',
    ],
  ])(
    'reports a comparison with undefined of %s in a test file',
    (_name, code) => {
      expect(lint(code)).toEqual([[3, message]]);
    },
  );

  it.each([
    [
      'an optional parameter',
      'export const run = (zIndex?: number) => zIndex !== undefined;\n',
    ],
    [
      'an optional property read through its object',
      'type Props = { zIndex?: number };\nexport const run = (props: Props) => props.zIndex !== undefined;\n',
    ],
    [
      'an optional property read through an optional chain',
      'type Props = { zIndex?: number };\nexport const run = (props: Props | null) =>\n  props?.zIndex !== undefined;\n',
    ],
    [
      'a property of a Partial',
      'type Patch = Partial<{ name: string }>;\nexport const run = (patch: Patch) => patch.name !== undefined;\n',
    ],
    [
      'a destructured optional prop, also renamed',
      'type Props = { zIndex?: number; level?: number };\nexport const run = ({ zIndex, level: depth }: Props) =>\n  zIndex !== undefined && depth === undefined;\n',
    ],
  ])(
    'passes a comparison with undefined of %s in a test file',
    (_name, code) => {
      expect(lint(code)).toEqual([]);
    },
  );

  it('passes an array-destructured element, which declares no property', () => {
    expect(
      lint(
        'export const run = ([first]: [number?]) => {\n  const second = first;\n  return [first, second];\n};\n',
      ),
    ).toEqual([]);
  });

  it('reports an array-destructured element compared with undefined', () => {
    expect(
      lint(
        'export const run = ([first]: [number?]) =>\n  first === undefined;\n',
      ),
    ).toEqual([[2, message]]);
  });

  it('returns no visitors without a program or a node map from the parser', () => {
    expect(
      rule.create(
        /** @type {any} */ ({ sourceCode: { parserServices: undefined } }),
      ),
    ).toEqual({});
    expect(
      rule.create(
        /** @type {any} */ ({
          sourceCode: { parserServices: { program: {} } },
        }),
      ),
    ).toEqual({});
    expect(
      rule.create(
        /** @type {any} */ ({
          sourceCode: { parserServices: { esTreeNodeToTSNodeMap: new Map() } },
        }),
      ),
    ).toEqual({});
  });
});
