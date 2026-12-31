// @ts-check
import ts from 'typescript';

/**
 * A node of the ESTree AST ESLint hands a rule, with the `parent` link ESLint adds during traversal.
 * @typedef {{ type: string, parent?: AstNode | null } & Record<string, any>} AstNode
 */

/**
 * @param {import('typescript').Type} type
 * @returns {boolean} whether every value of `type` is `true` or `false`
 */
const isBoolean = (type) =>
  type.isUnion()
    ? type.types.every(isBoolean)
    : (type.flags & ts.TypeFlags.BooleanLike) !== 0;

/**
 * @param {AstNode} node
 * @returns {boolean} whether `node` is only tested for truthiness, directly or as an operand of a tested logical expression, so its value goes nowhere
 */
const isOnlyTested = (node) => {
  const parent = node.parent;
  if (!parent) {
    return false;
  }
  if (parent.type === 'LogicalExpression') {
    return isOnlyTested(parent);
  }
  return (
    parent.test === node ||
    (parent.type === 'UnaryExpression' && parent.operator === '!')
  );
};

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Disallow `(x && a) || b` as a choice between two values; a condition, whose value is a boolean or is only tested, stays allowed.',
    },
    schema: [],
    messages: {
      logicalValueChoice:
        'Write a choice between two values as `?:`, not `(x && a) || b`, which also yields `b` for a falsy `a`. In a component the choice then moves to a helper/ file (.claude/rules/src-components.md — Component Library).',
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
      LogicalExpression: (node) => {
        if (
          node.operator !== '||' ||
          node.left.type !== 'LogicalExpression' ||
          node.left.operator !== '&&' ||
          isOnlyTested(node) ||
          isBoolean(checker.getTypeAtLocation(esTreeNodeToTSNodeMap.get(node)))
        ) {
          return;
        }
        context.report({ node, messageId: 'logicalValueChoice' });
      },
    };
  },
};
