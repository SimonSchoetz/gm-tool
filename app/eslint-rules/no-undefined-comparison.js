// @ts-check
import ts from 'typescript';

const COMPARISON_OPERATORS = new Set(['===', '!==', '==', '!=']);

/**
 * @param {{ type: string, name?: string }} node an ESTree node
 * @returns {boolean} whether `node` is the identifier `undefined`
 */
const isUndefinedIdentifier = (node) =>
  node.type === 'Identifier' && node.name === 'undefined';

/**
 * @param {{ operator: string, left: { type: string, name?: string }, right: { type: string, name?: string } }} node an ESTree `BinaryExpression`
 * @returns {{ type: string } | null} the operand compared with `undefined` by `===`, `!==`, `==` or `!=`, or `null` when `node` is no such comparison
 */
export const comparedWithUndefined = (node) => {
  if (!COMPARISON_OPERATORS.has(node.operator)) {
    return null;
  }
  if (isUndefinedIdentifier(node.right)) {
    return node.left;
  }
  return isUndefinedIdentifier(node.left) ? node.right : null;
};

/**
 * @param {import('typescript').Symbol | undefined} symbol
 * @returns {boolean} whether `symbol` is a property declared optional, with `?:` or through a mapped type such as `Partial`
 */
const isOptionalProperty = (symbol) =>
  symbol !== undefined && (symbol.flags & ts.SymbolFlags.Optional) !== 0;

/**
 * Tells whether a compared expression is what app/CLAUDE.md — TypeScript Coding Style exempts from its `undefined` branch ban: a prop or parameter declared optional with `?:`, read as delivered — by name, through a property access, or destructured without a default.
 * @param {import('typescript').TypeChecker} checker
 * @param {import('typescript').Node} expression the TypeScript node of the operand compared with `undefined`
 * @returns {boolean}
 */
export const isOptionalAsDelivered = (checker, expression) => {
  const named = ts.isPropertyAccessExpression(expression)
    ? expression.name
    : expression;
  const symbol = checker.getSymbolAtLocation(named);
  if (symbol === undefined) {
    return false;
  }
  if (isOptionalProperty(symbol)) {
    return true;
  }
  const declaration = symbol.valueDeclaration;
  if (declaration === undefined) {
    return false;
  }
  if (ts.isParameter(declaration)) {
    return declaration.questionToken !== undefined;
  }
  if (
    ts.isBindingElement(declaration) &&
    declaration.initializer === undefined &&
    ts.isObjectBindingPattern(declaration.parent)
  ) {
    const propertyName = declaration.propertyName ?? declaration.name;
    return (
      ts.isIdentifier(propertyName) &&
      isOptionalProperty(
        checker
          .getTypeAtLocation(declaration.parent)
          .getProperty(propertyName.text),
      )
    );
  }
  return false;
};

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Disallow comparing a value with `undefined`, except a prop or parameter declared optional with `?:`.',
    },
    schema: [],
    messages: {
      undefinedComparison:
        'Never branch on `undefined` (app/CLAUDE.md — TypeScript Coding Style): normalise the value with `?? null` and compare it with `null`, or test it for truthiness. Comparing a `?:` prop or parameter with `undefined` stays allowed.',
    },
  },
  create(context) {
    const services = context.sourceCode.parserServices;
    /** @type {import('typescript').Program | null | undefined} */
    const program = services?.program;
    const esTreeNodeToTSNodeMap = services?.esTreeNodeToTSNodeMap;
    if (!program || !esTreeNodeToTSNodeMap) {
      return {};
    }
    const checker = program.getTypeChecker();

    return {
      BinaryExpression: (node) => {
        const compared = comparedWithUndefined(node);
        if (
          compared === null ||
          isOptionalAsDelivered(checker, esTreeNodeToTSNodeMap.get(compared))
        ) {
          return;
        }
        context.report({ node, messageId: 'undefinedComparison' });
      },
    };
  },
};
