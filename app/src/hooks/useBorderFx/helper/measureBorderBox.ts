import type { RoundedRect } from './distanceToRoundedRect';
import type { BorderSide } from './sampleRing';

export type BorderBox = {
  rect: RoundedRect;
  rest: { width: number; colors: Record<BorderSide, string> };
};

export const measureBorderBox = (element: HTMLElement): BorderBox | null => {
  const { left, top, width, height } = element.getBoundingClientRect();
  if (width === 0 || height === 0) return null;
  const style = getComputedStyle(element);
  const radius = Math.min(
    parseFloat(style.borderTopLeftRadius) || 0,
    width / 2,
    height / 2,
  );
  return {
    rect: { left, top, width, height, radius },
    rest: {
      width: parseFloat(style.borderTopWidth) || 0,
      colors: {
        top: style.borderTopColor,
        right: style.borderRightColor,
        bottom: style.borderBottomColor,
        left: style.borderLeftColor,
      },
    },
  };
};
