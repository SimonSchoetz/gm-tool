// `target` when it is a list item that draws a checkbox: an item of a check list that is no nesting wrapper, an item holding only a sub-list.
export const findCheckItem = (
  target: EventTarget | null,
): HTMLLIElement | null => {
  if (!(target instanceof HTMLLIElement)) return null;

  // Lexical marks a list's element with the list's type in this internal field.
  const list: (ParentNode & { __lexicalListType?: string }) | null =
    target.parentNode;
  if (list?.__lexicalListType !== 'check') return null;

  const isNestingWrapper = Array.from(target.children).some(
    (child) => child.tagName === 'UL' || child.tagName === 'OL',
  );
  return isNestingWrapper ? null : target;
};
