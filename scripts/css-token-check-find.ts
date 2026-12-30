// Finds raw values in a stylesheet that equal what a design token resolves to, comparing canonical forms: colours as `r,g,b,a` whether written as hex, `rgb()` or `alpha(from … / …)`, lengths as px at a 16px root.
// A value is compared only with the token family its property belongs to, so `border-radius: 8px` matches `--radius-md` and never `--spacing-sm`: an exact match inside a family is a real duplicate, one across families a numeric coincidence. A property in no family is not checked. A token in no family, or whose value is compound (a shadow, a `calc()`), is skipped.
// Also finds each custom property a component stylesheet uses, or a `.ts` or `.tsx` file declares, without the prefix of its component or of one above it in the same module.
import path from 'path';
import { isTestFile, SOURCE_ROOT } from './app-source-files.ts';
import {
  descendantsOf,
  parseTypeScript,
  positionOf,
  ts,
} from './parse-typescript.ts';

type TokenIndex = Map<string, string[]>;

type RawValueHit = {
  line: number;
  column: number;
  value: string;
  tokens: string[];
};

export type PrefixHit = {
  line: number;
  column: number;
  name: string;
  owners: string[];
};

const ROOT_FONT_SIZE_PX = 16;
const ONE_OFF_MARKER = 'one-off';
const OPAQUE_ALPHA = 1;

const NON_COMPONENT_STYLES_ROOT = 'app/src/styles/';

const BORDER_SIDE =
  '(?:-(?:top|right|bottom|left|block|inline)(?:-start|-end)?)?';

const TOKEN_FAMILIES = {
  colour: {
    tokenPrefix: '--color-',
    // A border shorthand carries a colour as well as a width, so its name is in both families.
    property: new RegExp(
      `^(?:color|fill|stroke|background|[a-z-]+-color|border${BORDER_SIDE})$`,
    ),
  },
  spacing: {
    tokenPrefix: '--spacing-',
    property: /^(?:(?:row-|column-)?gap|(?:padding|margin)(?:-[a-z-]+)?)$/,
  },
  border: {
    tokenPrefix: '--border-',
    property: new RegExp(`^border${BORDER_SIDE}(?:-width)?$`),
  },
  radius: {
    tokenPrefix: '--radius-',
    property: /^border(?:-[a-z]+-[a-z]+)?-radius$/,
  },
  zIndex: { tokenPrefix: '--most-front', property: /^z-index$/ },
};

const familiesOfProperty = (property: string) =>
  Object.values(TOKEN_FAMILIES).filter((family) =>
    family.property.test(property),
  );

const familyOfToken = (name: string) =>
  Object.values(TOKEN_FAMILIES).find((family) =>
    name.startsWith(family.tokenPrefix),
  ) ?? null;

export const isComponentStylesheet = (repositoryPath: string) =>
  repositoryPath.endsWith('.css') &&
  repositoryPath.startsWith(SOURCE_ROOT) &&
  !repositoryPath.startsWith(NON_COMPONENT_STYLES_ROOT);

export const isComponentSource = (repositoryPath: string) =>
  /\.tsx?$/.test(repositoryPath) &&
  repositoryPath.startsWith(SOURCE_ROOT) &&
  !isTestFile(repositoryPath);

const NON_DECLARATION_TEXT =
  /\/\*[\s\S]*?\*\/|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|url\([^)]*\)/g;
// A media query's condition is not read as a declaration, since `var()` cannot be used there.
const DECLARATION = /(?:^|[;{}])\s*([-\w]+)\s*:\s*([^;{}]*)(?=[;}])/g;
// No value is read right after `-`: a negative length has no token of its own.
const RAW_VALUE =
  /(?<![-\w.#])(?:#[0-9a-f]{3,8}\b|rgba?\([^()]*\)|\d*\.?\d+(?:px|rem)\b)/gi;
const HEX = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const RGB_FUNCTION = /^rgba?\(([^()]*)\)$/i;
// The colour is read greedily, since it may hold a `/` of its own, as `rgb(0 0 0 / 1)` does.
const ALPHA_FUNCTION = /^alpha\(\s*from\s+(.*\S)\s*\/\s*([\d.]+%?)\s*\)$/i;
const CHANNEL_SEPARATOR = /[\s,/]+/;
const LENGTH = /^(\d*\.?\d+)(px|rem)$/i;
const INTEGER = /^\d+$/;
const VAR_REFERENCE = /var\(\s*(--[-\w]+)\s*\)/g;

type Colour = [red: number, green: number, blue: number, alpha: number];

const colourKey = ([red, green, blue, alpha]: Colour) =>
  `colour:${red},${green},${blue},${Number(alpha.toFixed(2))}`;

const hexColour = (hex: string): Colour => {
  const digits = hex.slice(1);
  const fullDigits = digits.length <= 4 ? digits.replace(/./g, '$&$&') : digits;
  const channel = (index: number) =>
    parseInt(fullDigits.slice(index, index + 2), 16);
  const alpha = fullDigits.length === 8 ? channel(6) / 255 : OPAQUE_ALPHA;
  return [channel(0), channel(2), channel(4), alpha];
};

const parseAlpha = (alpha: string | undefined) => {
  if (alpha === undefined) return OPAQUE_ALPHA;
  return alpha.endsWith('%') ? parseFloat(alpha) / 100 : parseFloat(alpha);
};

const rgbFunctionColour = (args: string): Colour | null => {
  const parts = args.trim().split(CHANNEL_SEPARATOR);
  if (parts.length < 3 || parts.length > 4) return null;
  const channels = parts.slice(0, 3).map(Number);
  const alpha = parseAlpha(parts[3]);
  if (channels.some(Number.isNaN) || Number.isNaN(alpha)) return null;
  return [channels[0], channels[1], channels[2], alpha];
};

const alphaFunctionColour = (colour: string, alpha: string): Colour | null => {
  const base = colourOf(colour);
  if (!base) return null;
  return [base[0], base[1], base[2], parseAlpha(alpha)];
};

const colourOf = (colour: string): Colour | null => {
  const alphaArgs = ALPHA_FUNCTION.exec(colour);
  if (alphaArgs) return alphaFunctionColour(alphaArgs[1], alphaArgs[2]);
  if (HEX.test(colour)) return hexColour(colour);
  const rgbArgs = RGB_FUNCTION.exec(colour)?.[1];
  return rgbArgs === undefined ? null : rgbFunctionColour(rgbArgs);
};

const canonicalKey = (value: string) => {
  const trimmed = value.trim();
  if (INTEGER.test(trimmed)) return `integer:${Number(trimmed)}`;
  const colour = colourOf(trimmed);
  if (colour) return colourKey(colour);
  const length = LENGTH.exec(trimmed);
  if (!length) return null;
  const px =
    parseFloat(length[1]) *
    (length[2].toLowerCase() === 'rem' ? ROOT_FONT_SIZE_PX : 1);
  return `length:${Number(px.toFixed(4))}`;
};

// Comments, strings and url() contents are blanked in place, so offsets into the result are offsets into the source.
export const blankNonDeclarationText = (css: string) => {
  const oneOffLines = new Set<number>();
  const text = css.replace(NON_DECLARATION_TEXT, (match, offset: number) => {
    if (match.startsWith('/*')) {
      const firstLine = lineAt(css, offset);
      match.split('\n').forEach((commentLine, index) => {
        if (commentLine.includes(ONE_OFF_MARKER)) {
          oneOffLines.add(firstLine + index);
        }
      });
    }
    return match.replace(/[^\n]/g, ' ');
  });
  return { text, oneOffLines };
};

export const lineAt = (text: string, offset: number) =>
  text.slice(0, offset).split('\n').length;

export const columnAt = (text: string, offset: number) =>
  offset - text.lastIndexOf('\n', offset - 1);

const declarationsOf = (text: string) =>
  [...text.matchAll(DECLARATION)].map((match) => ({
    property: match[1].toLowerCase(),
    value: match[2],
    valueOffset: match.index + match[0].length - match[2].length,
  }));

const resolveVarReferences = (
  value: string,
  definitions: Map<string, string>,
  visiting: Set<string>,
): string | null => {
  let resolved = value;
  for (const [reference, name] of value.matchAll(VAR_REFERENCE)) {
    const definition = definitions.get(name) ?? null;
    if (definition === null || visiting.has(name)) return null;
    const inner = resolveVarReferences(
      definition,
      definitions,
      new Set(visiting).add(name),
    );
    if (inner === null) return null;
    resolved = resolved.replace(reference, () => inner);
  }
  return resolved;
};

const keyInFamily = (tokenPrefix: string, key: string) =>
  `${tokenPrefix}|${key}`;

const tokenDefinitionsOf = (variableSheets: string[]) => {
  const definitions = new Map<string, string>();
  for (const sheet of variableSheets) {
    for (const { property, value } of declarationsOf(
      blankNonDeclarationText(sheet).text,
    )) {
      definitions.set(property, value.trim());
    }
  }
  return definitions;
};

export const tokenNamesOf = (variableSheets: string[]) =>
  new Set(tokenDefinitionsOf(variableSheets).keys());

export const buildTokenIndex = (variableSheets: string[]): TokenIndex => {
  const definitions = tokenDefinitionsOf(variableSheets);
  const index: TokenIndex = new Map();
  for (const [name, definition] of definitions) {
    const resolved = resolveVarReferences(
      definition,
      definitions,
      new Set([name]),
    );
    if (resolved === null) continue;
    const family = familyOfToken(name);
    const key = canonicalKey(resolved);
    if (family === null || key === null) continue;
    const familyKey = keyInFamily(family.tokenPrefix, key);
    index.set(familyKey, [...(index.get(familyKey) ?? []), name]);
  }
  return index;
};

const rawValuesOf = (property: string, value: string) => {
  const trimmed = value.trim();
  if (TOKEN_FAMILIES.zIndex.property.test(property) && INTEGER.test(trimmed)) {
    return [{ raw: trimmed, offset: 0, key: canonicalKey(trimmed) }];
  }
  return [...value.matchAll(RAW_VALUE)].map((match) => ({
    raw: match[0],
    offset: match.index,
    key: canonicalKey(match[0]),
  }));
};

const tokensEqualTo = (property: string, key: string, index: TokenIndex) =>
  familiesOfProperty(property).flatMap(
    (family) => index.get(keyInFamily(family.tokenPrefix, key)) ?? [],
  );

export const findRawValueHits = (
  css: string,
  index: TokenIndex,
): RawValueHit[] => {
  const { text, oneOffLines } = blankNonDeclarationText(css);
  return declarationsOf(text).flatMap(({ property, value, valueOffset }) =>
    rawValuesOf(property, value).flatMap(({ raw, offset, key }) => {
      const tokens = key === null ? [] : tokensEqualTo(property, key, index);
      const position = valueOffset + offset;
      const line = lineAt(text, position);
      if (tokens.length === 0 || oneOffLines.has(line)) return [];
      return [{ line, column: columnAt(text, position), value: raw, tokens }];
    }),
  );
};

// The `scroll-edge-fade` class declares these for the elements inside it to read.
const SCROLL_EDGE_FADE_INSETS = new Set([
  '--scroll-edge-fade-inset-top',
  '--scroll-edge-fade-inset-bottom',
]);
// An anchor name is a dashed identifier too, but it is neither inside `var()` nor followed by a colon, so it never matches.
const CUSTOM_PROPERTY_USE =
  /var\(\s*(--[-\w]+)|(?<=[;{}]\s*)(--[-\w]+)(?=\s*:)/g;
const COMPONENTS_FOLDER = 'components';

const kebabCase = (componentName: string) =>
  componentName
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase();

// The source root is no module and a `components/` folder groups siblings, so a component file directly in either is above no other stylesheet.
const isAboveInModule = (componentFile: string, stylesheet: string) => {
  const directory = `${path.posix.dirname(componentFile)}/`;
  return (
    directory !== SOURCE_ROOT &&
    path.posix.basename(directory) !== COMPONENTS_FOLDER &&
    stylesheet.startsWith(directory)
  );
};

// A helper, hook or constants file is named for no component, so only the components above it own what it declares.
const isNamedForComponent = (file: string) =>
  !file.endsWith('.ts') ||
  /^[A-Z][A-Za-z0-9]*$/.test(path.posix.parse(file).name);

const ownersOf = (file: string, componentFiles: string[]) => {
  const ownerFiles = componentFiles.filter((componentFile) =>
    isAboveInModule(componentFile, file),
  );
  return [
    ...new Set(
      [file, ...ownerFiles]
        .filter(isNamedForComponent)
        .map((owner) => kebabCase(path.posix.parse(owner).name)),
    ),
  ];
};

const hasOwnerPrefix = (name: string, owners: string[]) =>
  owners.some(
    (owner) =>
      name.startsWith(`--${owner}-`) || name.startsWith(`--rt-${owner}-`),
  );

export const findPrefixHits = (
  css: string,
  stylesheet: string,
  componentFiles: string[],
  tokenNames: Set<string>,
): PrefixHit[] => {
  const owners = ownersOf(stylesheet, componentFiles);
  const { text } = blankNonDeclarationText(css);
  return [...text.matchAll(CUSTOM_PROPERTY_USE)].flatMap((match) => {
    const isRead = match[0].startsWith('var(');
    const name = isRead ? match[1] : match[2];
    const isGlobalRead =
      isRead && (tokenNames.has(name) || SCROLL_EDGE_FADE_INSETS.has(name));
    if (isGlobalRead || hasOwnerPrefix(name, owners)) return [];
    const position = match.index + match[0].length - name.length;
    const line = lineAt(text, position);
    return [{ line, column: columnAt(text, position), name, owners }];
  });
};

const literalsOf = (node: ts.Node): ts.StringLiteralLike[] => {
  if (ts.isStringLiteralLike(node)) return [node];
  if (
    ts.isAsExpression(node) ||
    ts.isSatisfiesExpression(node) ||
    ts.isParenthesizedExpression(node)
  ) {
    return literalsOf(node.expression);
  }
  return ts.isConditionalExpression(node)
    ? [node.whenTrue, node.whenFalse].flatMap(literalsOf)
    : [];
};

// A style object's key or the first argument of `setProperty`; a name held by a variable is not seen.
const declaredNameNode = (node: ts.Node): ts.Node | null => {
  if (ts.isPropertyAssignment(node)) {
    return ts.isComputedPropertyName(node.name)
      ? node.name.expression
      : node.name;
  }
  if (
    ts.isCallExpression(node) &&
    ts.isPropertyAccessExpression(node.expression) &&
    node.expression.name.text === 'setProperty'
  ) {
    return node.arguments.at(0) ?? null;
  }
  return null;
};

export const findDeclaredPrefixHits = (
  source: string,
  file: string,
  componentFiles: string[],
): PrefixHit[] => {
  const owners = ownersOf(file, componentFiles);
  return descendantsOf(parseTypeScript(file, source)).flatMap((node) => {
    const nameNode = declaredNameNode(node);
    if (!nameNode) return [];
    return literalsOf(nameNode)
      .filter(
        ({ text }) => text.startsWith('--') && !hasOwnerPrefix(text, owners),
      )
      .map((literal) => ({
        ...positionOf(literal),
        name: literal.text,
        owners,
      }));
  });
};
