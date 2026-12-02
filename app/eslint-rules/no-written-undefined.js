// @ts-check

/** Expressions whose value is, or holds, the value of the child the walk came from. */
const VALUE_WRAPPERS = new Set([
  'ArrayExpression',
  'ConditionalExpression',
  'LogicalExpression',
  'ObjectExpression',
  'Property',
  'SpreadElement',
  'TSAsExpression',
  'TSNonNullExpression',
  'TSSatisfiesExpression',
]);

/**
 * @typedef {{ kind: 'argument', call: any } | { kind: 'attribute', attribute: any, inObject: boolean }} Receiver
 */

/**
 * Finds what receives a value, looking out through the literals, conditionals and assertions around it.
 * @param {any} node an ESTree node with `parent` links
 * @returns {Receiver | null} the call or JSX attribute that takes the value, or `null` when anything else does, such as a variable, an assignment, a return or a default
 */
export const receiverOf = (node) => {
  let current = node;
  let inObject = false;
  while (VALUE_WRAPPERS.has(current.parent.type)) {
    current = current.parent;
    inObject ||= current.type === 'ObjectExpression';
  }
  const { parent } = current;
  if (parent.type === 'CallExpression' || parent.type === 'NewExpression') {
    return parent.arguments.includes(current)
      ? { kind: 'argument', call: parent }
      : null;
  }
  if (
    parent.type === 'JSXExpressionContainer' &&
    parent.parent.type === 'JSXAttribute'
  ) {
    return { kind: 'attribute', attribute: parent.parent, inObject };
  }
  return null;
};

/**
 * @param {any} attribute an ESTree `JSXAttribute`
 * @param {boolean} inObject whether the value sits in an object literal inside the attribute
 * @returns {boolean} whether the value is a DOM attribute or a style-object property
 */
export const isDomAttributeOrStyleProperty = (attribute, inObject) => {
  if (inObject) {
    return attribute.name.name === 'style';
  }
  const element = attribute.parent.name;
  return element.type === 'JSXIdentifier' && /^[a-z]/.test(element.name);
};

/**
 * @param {string | null} fileName the file declaring the called signature, or `null` when the call resolves to no declaration
 * @returns {boolean} whether a package or the compiler's own libraries declare it
 */
export const isThirdPartyFile = (fileName) =>
  fileName !== null && fileName.includes('/node_modules/');

/**
 * @param {any} node the ESTree identifier `undefined`
 * @returns {boolean} whether it is written as a value, as opposed to an operand of a comparison, which `local/no-undefined-comparison` judges
 */
export const isWrittenValue = (node) =>
  node.parent.type !== 'BinaryExpression' &&
  !(node.parent.type === 'SwitchCase' && node.parent.test === node);

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Disallow writing `undefined` as a value, except as a third-party call argument, a DOM attribute or a style-object property.',
    },
    schema: [],
    messages: {
      writtenUndefined:
        'Never write `undefined` as a value (app/CLAUDE.md — TypeScript Coding Style): `null` is "no value", and an optional property or argument is left out. A third-party call argument, a DOM attribute and a style-object property stay allowed.',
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

    /** @param {any} node */
    const isExempt = (node) => {
      const receiver = receiverOf(node);
      if (receiver === null) {
        return false;
      }
      if (receiver.kind === 'attribute') {
        return isDomAttributeOrStyleProperty(
          receiver.attribute,
          receiver.inObject,
        );
      }
      const signature = checker.getResolvedSignature(
        esTreeNodeToTSNodeMap.get(receiver.call),
      );
      return isThirdPartyFile(
        signature?.declaration?.getSourceFile().fileName ?? null,
      );
    };

    return {
      "Identifier[name='undefined']": (/** @type {any} */ node) => {
        if (isWrittenValue(node) && !isExempt(node)) {
          context.report({ node, messageId: 'writtenUndefined' });
        }
      },
    };
  },
};
