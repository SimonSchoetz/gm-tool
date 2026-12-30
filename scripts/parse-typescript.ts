// TypeScript is installed only under `app/`, which is no ancestor of this folder, so a bare `typescript` specifier does not resolve here.
import ts from '../app/node_modules/typescript/lib/typescript.js';

export { ts };

export const parseTypeScript = (file: string, source: string) =>
  ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );

export const descendantsOf = (node: ts.Node): ts.Node[] => {
  const children: ts.Node[] = [];
  ts.forEachChild(node, (child) => {
    children.push(child);
  });
  return children.flatMap((child) => [child, ...descendantsOf(child)]);
};

export const positionOf = (node: ts.Node) => {
  const { line, character } = node
    .getSourceFile()
    .getLineAndCharacterOfPosition(node.getStart());
  return { line: line + 1, column: character + 1 };
};
