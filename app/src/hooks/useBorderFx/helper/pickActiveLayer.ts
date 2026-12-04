// The topmost modal dialog, which alone may react while it is open; `null` while none is.
export const pickActiveLayer = (root: ParentNode): Element | null =>
  Array.from(root.querySelectorAll("[aria-modal='true']")).at(-1) ?? null;
