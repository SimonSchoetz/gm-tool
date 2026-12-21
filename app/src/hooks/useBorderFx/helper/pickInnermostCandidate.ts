export const pickInnermostCandidate = <T>(
  start: Element | null,
  candidates: ReadonlyMap<Element, T>,
): T | null => {
  let node = start;
  while (node) {
    const candidate = candidates.get(node) ?? null;
    if (candidate !== null) return candidate;
    node = node.parentElement;
  }
  return null;
};
