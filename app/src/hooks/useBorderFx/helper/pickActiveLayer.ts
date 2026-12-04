export const pickActiveLayer = (root: ParentNode): Element | null =>
  Array.from(root.querySelectorAll("[aria-modal='true']")).at(-1) ?? null;
