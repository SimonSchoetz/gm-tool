import type { LexicalNode } from 'lexical';
import { listStoodFor } from './listStoodFor';

export const joinIfSameType = (
  first: LexicalNode | null,
  second: LexicalNode | null,
): void => {
  const target = listStoodFor(first);
  const source = listStoodFor(second);
  if (source === null || target?.getListType() !== source.getListType()) return;
  target.append(...source.getChildren());
  second?.remove();
};
