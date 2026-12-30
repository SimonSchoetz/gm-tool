// Finds each class passed to `Input` or `SyncedInput` whose stylesheet sets, on the field or its placeholder, a property that `Input.css` sets there, shorthands and longhands included (.claude/rules/src-css.md, A class passed to `Input` or `SyncedInput`).
// A class that reaches the field through a spread is not seen.
import {
  blankNonDeclarationText,
  columnAt,
  lineAt,
} from './css-token-check-find.ts';
import {
  descendantsOf,
  parseTypeScript,
  positionOf,
  ts,
} from './parse-typescript.ts';

type Position = { line: number; column: number };

type PassedClasses = {
  classes: string[];
  unreadable: Position[];
};

type Target = 'field' | 'placeholder';

type StyleRule = {
  selectors: string[];
  declarations: { property: string; offset: number }[];
};

type InputProperties = Record<Target, Set<string>>;

type InputClassHit = Position & {
  className: string;
  selector: string;
  property: string;
};

const FIELD_COMPONENTS = new Set(['Input', 'SyncedInput']);
const INPUT_CLASS = /^input(?:--|$)/;
const CALLER_OWNED_PROPERTIES = new Set(['font-size', 'width']);

// The class texts an expression can evaluate to, or null when it holds a value only known at run time.
const classTextsOf = (expression: ts.Expression): string[] | null => {
  const joined = (parts: readonly ts.Expression[]) => {
    const texts = parts.map(classTextsOf);
    return texts.includes(null) ? null : texts.flatMap((text) => text ?? []);
  };
  if (ts.isStringLiteralLike(expression)) return [expression.text];
  if (ts.isParenthesizedExpression(expression)) {
    return classTextsOf(expression.expression);
  }
  if (ts.isConditionalExpression(expression)) {
    return joined([expression.whenTrue, expression.whenFalse]);
  }
  if (
    ts.isBinaryExpression(expression) &&
    expression.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken
  ) {
    return classTextsOf(expression.right);
  }
  if (
    ts.isCallExpression(expression) &&
    expression.expression.getText() === 'cn'
  ) {
    return joined(expression.arguments);
  }
  return expression.kind === ts.SyntaxKind.NullKeyword ? [] : null;
};

export const passedClassesOf = (
  file: string,
  source: string,
): PassedClasses => {
  const classNames = descendantsOf(parseTypeScript(file, source)).filter(
    (node) =>
      ts.isJsxAttribute(node) &&
      node.name.getText() === 'className' &&
      FIELD_COMPONENTS.has(node.parent.parent.tagName.getText()),
  ) as ts.JsxAttribute[];
  const passed: PassedClasses = { classes: [], unreadable: [] };
  for (const { initializer } of classNames) {
    if (!initializer) continue;
    const expression = ts.isJsxExpression(initializer)
      ? initializer.expression
      : initializer;
    const texts = expression ? classTextsOf(expression) : [];
    if (texts === null) passed.unreadable.push(positionOf(initializer));
    else passed.classes.push(...texts.join(' ').split(/\s+/).filter(Boolean));
  }
  return passed;
};

// Splits at each separator outside parentheses and brackets.
const splitOutsideBrackets = (text: string, separator: RegExp) => {
  const parts = [''];
  let depth = 0;
  for (const character of text) {
    if ('(['.includes(character)) depth++;
    if (')]'.includes(character)) depth--;
    if (depth === 0 && separator.test(character)) parts.push('');
    else parts[parts.length - 1] += character;
  }
  return parts.map((part) => part.trim()).filter(Boolean);
};

const nestedSelectors = (parents: string[], prelude: string) => {
  const selectors = splitOutsideBrackets(prelude, /,/);
  if (parents.length === 0) return selectors;
  return parents.flatMap((parent) =>
    selectors.map((selector) =>
      selector.includes('&')
        ? selector.replaceAll('&', () => parent)
        : `${parent} ${selector}`,
    ),
  );
};

const styleRulesOf = (text: string): StyleRule[] => {
  const rules: StyleRule[] = [];
  const open: StyleRule[] = [];
  let start = 0;
  for (const { 0: delimiter, index } of text.matchAll(/[{};]/g)) {
    const chunk = text.slice(start, index);
    const content = chunk.trim();
    const current = open.at(-1) ?? null;
    if (delimiter === '{') {
      const parents = current?.selectors ?? [];
      const rule: StyleRule = {
        selectors: content.startsWith('@')
          ? parents
          : nestedSelectors(parents, content.replace(/\s+/g, ' ')),
        declarations: [],
      };
      rules.push(rule);
      open.push(rule);
    } else {
      const property = /^[-\w]+(?=\s*:)/.exec(content)?.[0];
      if (property !== undefined) {
        current?.declarations.push({
          property: property.toLowerCase(),
          offset: start + chunk.indexOf(property),
        });
      }
      if (delimiter === '}') open.pop();
    }
    start = index + 1;
  }
  return rules;
};

// The element a selector styles: its classes, and whether the field or its placeholder is meant. Null for another pseudo-element and for an element that is no `input`.
const subjectOf = (selector: string) => {
  const compound = splitOutsideBrackets(selector, /[\s>+~]/).at(-1) ?? '';
  const matched = compound.replace(
    /:(?:not|has)\((?:[^()]|\([^()]*\))*\)/g,
    '',
  );
  const elementName = /^[a-z][-\w]*/i.exec(matched)?.[0] ?? 'input';
  const pseudoElement = /::([-\w]+)/.exec(matched)?.[1] ?? null;
  if (elementName.toLowerCase() !== 'input') return null;
  if (pseudoElement !== null && pseudoElement !== 'placeholder') return null;
  const target: Target = pseudoElement === null ? 'field' : 'placeholder';
  const classes = [...matched.matchAll(/\.([-\w]+)/g)].map(([, name]) => name);
  return { target, classes };
};

const SHORTHAND =
  /^(?:background|border(?:-(?:top|right|bottom|left|block|inline)(?:-(?:start|end))?|-(?:width|style|color|image))?|font|margin|outline|padding|transition)$/;
// Named like a longhand of a shorthand that does not set them.
const NO_LONGHAND =
  /^(?:border-(?:collapse|spacing|(?:[a-z]+-[a-z]+-)?radius)|outline-offset)$/;
const RADIUS = /^border-(?:[a-z]+-[a-z]+-)?radius$/;

const isShorthandOf = (shorthand: string, property: string) =>
  shorthand === 'all' ||
  (shorthand === 'font' && property === 'line-height') ||
  (shorthand === 'border-radius' && RADIUS.test(property)) ||
  (SHORTHAND.test(shorthand) &&
    property.startsWith(`${shorthand}-`) &&
    !NO_LONGHAND.test(property));

const setSameProperty = (first: string, second: string) =>
  first === second ||
  isShorthandOf(first, second) ||
  isShorthandOf(second, first);

export const inputPropertiesOf = (inputCss: string): InputProperties => {
  const properties: InputProperties = {
    field: new Set(),
    placeholder: new Set(),
  };
  const { text } = blankNonDeclarationText(inputCss);
  for (const { selectors, declarations } of styleRulesOf(text)) {
    for (const subject of selectors.map(subjectOf)) {
      if (!subject?.classes.some((name) => INPUT_CLASS.test(name))) continue;
      for (const { property } of declarations) {
        if (!CALLER_OWNED_PROPERTIES.has(property)) {
          properties[subject.target].add(property);
        }
      }
    }
  }
  return properties;
};

export const findInputClassHits = (
  css: string,
  passedClasses: Set<string>,
  inputProperties: InputProperties,
): InputClassHit[] => {
  const { text } = blankNonDeclarationText(css);
  return styleRulesOf(text).flatMap(({ selectors, declarations }) =>
    selectors.flatMap((selector) => {
      const subject = subjectOf(selector);
      const className =
        subject?.classes.find((name) => passedClasses.has(name)) ?? null;
      if (!subject || className === null) return [];
      const ownedByInput = [...inputProperties[subject.target]];
      return declarations
        .filter(({ property }) =>
          ownedByInput.some((owned) => setSameProperty(owned, property)),
        )
        .map(({ property, offset }) => ({
          line: lineAt(text, offset),
          column: columnAt(text, offset),
          className,
          selector,
          property,
        }));
    }),
  );
};
