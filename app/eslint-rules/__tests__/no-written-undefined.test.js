// @vitest-environment node

// @ts-check
import { describe, expect, it } from 'vitest';
import rule, {
  isDomAttributeOrStyleProperty,
  isThirdPartyFile,
  isWrittenValue,
  receiverOf,
} from '../no-written-undefined.js';
import { lintInMemory } from './support/lintInMemory.js';

describe('isThirdPartyFile', () => {
  it('holds for a file under node_modules only, and not for a call without a declaration', () => {
    expect(isThirdPartyFile('/p/node_modules/lib/index.d.ts')).toBe(true);
    expect(isThirdPartyFile('/p/src/node_modules.ts')).toBe(false);
    expect(isThirdPartyFile(null)).toBe(false);
  });
});

describe('receiverOf', () => {
  it('returns the call that takes a value as an argument, through an object literal around it', () => {
    /** @type {any} */
    const node = {};
    /** @type {any} */
    const object = { type: 'ObjectExpression' };
    const call = { type: 'CallExpression', arguments: [object] };
    node.parent = object;
    object.parent = call;

    expect(receiverOf(node)).toEqual({ kind: 'argument', call });
  });

  it('returns null for a value a variable takes', () => {
    expect(receiverOf({ parent: { type: 'VariableDeclarator' } })).toBeNull();
  });
});

describe('isDomAttributeOrStyleProperty', () => {
  /** @param {string} element @param {string} name */
  const attribute = (element, name) => ({
    name: { name },
    parent: { name: { type: 'JSXIdentifier', name: element } },
  });

  it('holds for an attribute of an intrinsic element and a property of a style object, and for nothing else', () => {
    expect(isDomAttributeOrStyleProperty(attribute('div', 'id'), false)).toBe(
      true,
    );
    expect(isDomAttributeOrStyleProperty(attribute('Own', 'style'), true)).toBe(
      true,
    );
    expect(isDomAttributeOrStyleProperty(attribute('Own', 'id'), false)).toBe(
      false,
    );
    expect(isDomAttributeOrStyleProperty(attribute('div', 'data'), true)).toBe(
      false,
    );
  });
});

describe('isWrittenValue', () => {
  it('fails for a comparison operand and a case test, and holds for a returned value', () => {
    const caseNode = {};
    Object.assign(caseNode, { parent: { type: 'SwitchCase', test: caseNode } });

    expect(isWrittenValue({ parent: { type: 'BinaryExpression' } })).toBe(
      false,
    );
    expect(isWrittenValue(caseNode)).toBe(false);
    expect(isWrittenValue({ parent: { type: 'ReturnStatement' } })).toBe(true);
  });
});

describe('no-written-undefined through ESLint', () => {
  const message =
    'Never write `undefined` as a value (app/CLAUDE.md — TypeScript Coding Style): `null` is "no value", and an optional property or argument is left out. A third-party call argument, a DOM attribute and a style-object property stay allowed.';

  const prelude = [
    "import { take, Box } from './node_modules/lib/index';",
    'declare const own: (value?: unknown) => void;',
    'declare const flag: boolean;',
    'declare const loose: any;',
    'declare const Own: (props: { onClick?: unknown }) => null;',
  ];
  const library =
    'export declare const take: (...values: unknown[]) => void;\nexport declare class Box { constructor(value: unknown); }\n';

  /** @param {string} line */
  const lint = (line) => {
    const filename = '/p/__tests__/a.test.tsx';
    return lintInMemory({
      rule,
      files: {
        '/p/__tests__/node_modules/lib/index.d.ts': library,
        [filename]: [...prelude, line].join('\n'),
      },
      filename,
    }).map(({ line: reported, message: text }) => [reported, text]);
  };
  const reported = [[prelude.length + 1, message]];

  it.each([
    ['a variable initializer', 'export const a = undefined;'],
    ['an assigned value', 'export let a: unknown; a = undefined;'],
    ['a returned value', 'export const a = () => undefined;'],
    ['a callback returned to a package', 'take(() => undefined);'],
    ['a parameter default', 'export const a = (b: unknown = undefined) => b;'],
    ['an argument of a project function', 'own(undefined);'],
    ['a property of a project function argument', 'own({ name: undefined });'],
    ['an element of a project function argument', 'own([flag, undefined]);'],
    ['an argument of a call without a declaration', 'loose(undefined);'],
    ['a value in the callee of a call', '(flag ? own : undefined)?.();'],
    [
      'a prop of a project component',
      'export const a = <Own onClick={undefined} />;',
    ],
    [
      'an object in a DOM attribute',
      'export const a = <div data={{ a: undefined }} />;',
    ],
    ['a JSX child', 'export const a = <div>{undefined}</div>;'],
    ['the discriminant of a switch', 'switch (undefined) { default: break; }'],
  ])('reports %s', (_name, line) => {
    expect(lint(line)).toEqual(reported);
  });

  it.each([
    ['an argument of a package function', 'take(1, undefined);'],
    [
      'a value nested in a package function argument',
      'take([{ a: flag ? undefined : 1 }]);',
    ],
    [
      'a spread, asserted value in a package function argument',
      'take(...[undefined as unknown]);',
    ],
    [
      'an argument of a package constructor',
      'export const a = new Box(undefined);',
    ],
    [
      'an argument of a built-in',
      'export const a = [1].indexOf(1, undefined);',
    ],
    [
      'a DOM attribute',
      'export const a = <div onClick={flag ? own : undefined} />;',
    ],
    [
      'a style-object property',
      "export const a = <div style={{ display: flag ? undefined : 'none' }} />;",
    ],
    [
      'a comparison operand',
      'export const a = (b?: number) => b === undefined;',
    ],
    [
      'a switch case',
      'export const a = (b?: number) => { switch (b) { case undefined: return 1; default: return 2; } };',
    ],
  ])('passes %s', (_name, line) => {
    expect(lint(line)).toEqual([]);
  });

  it('returns no visitors without a program or a node map from the parser', () => {
    for (const parserServices of [
      undefined,
      { program: {} },
      { esTreeNodeToTSNodeMap: new Map() },
    ]) {
      expect(
        rule.create(/** @type {any} */ ({ sourceCode: { parserServices } })),
      ).toEqual({});
    }
  });
});
