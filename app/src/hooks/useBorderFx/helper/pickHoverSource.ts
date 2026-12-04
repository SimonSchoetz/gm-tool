// The value of the innermost candidate that is the hovered node or contains it.
export const pickHoverSource = <T>(
  hovered: Element | null,
  candidates: ReadonlyMap<Element, T>,
): T | null => {
  let node = hovered;
  while (node) {
    const candidate = candidates.get(node) ?? null;
    if (candidate !== null) return candidate;
    node = node.parentElement;
  }
  return null;
};
