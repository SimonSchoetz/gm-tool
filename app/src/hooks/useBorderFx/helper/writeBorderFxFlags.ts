// The root attributes the stylesheets gate the hover looks on.
export const writeBorderFxFlags = (
  root: HTMLElement,
  { glow, motion }: { glow: boolean; motion: boolean },
): void => {
  root.dataset.borderGlow = glow ? 'on' : 'off';
  root.dataset.borderMotion = motion ? 'on' : 'off';
};
