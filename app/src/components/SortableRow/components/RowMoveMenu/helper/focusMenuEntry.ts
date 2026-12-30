export const focusMenuEntry = (menu: HTMLElement, step: 'first' | 1 | -1) => {
  const entries = [
    ...menu.querySelectorAll<HTMLElement>('[role="menuitem"]:not(:disabled)'),
  ];
  if (entries.length === 0) return;

  const current = entries.findIndex(
    (entry) => entry === document.activeElement,
  );
  const next =
    step === 'first' ? 0 : (current + step + entries.length) % entries.length;
  entries.at(next)?.focus();
};
