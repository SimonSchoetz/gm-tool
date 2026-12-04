import type { RoundedRect } from './distanceToRoundedRect';

export type BorderBox = {
  rect: RoundedRect;
  rest: { width: number; topLeftColor: string; bottomRightColor: string };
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
      topLeftColor: style.borderTopColor,
      bottomRightColor: style.borderBottomColor,
    },
  };
};
