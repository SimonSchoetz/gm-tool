import type { LexicalNode } from 'lexical';
import { listStoodFor } from './listStoodFor';

// Appends the second sibling's list to the first's, where both stand for lists of one type, and removes the second.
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
