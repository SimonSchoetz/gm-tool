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
  const declared = {
    topLeft: parseFloat(style.borderTopLeftRadius) || 0,
    topRight: parseFloat(style.borderTopRightRadius) || 0,
    bottomRight: parseFloat(style.borderBottomRightRadius) || 0,
    bottomLeft: parseFloat(style.borderBottomLeftRadius) || 0,
  };
  const scale = Math.min(
    1,
    ...[
      width / (declared.topLeft + declared.topRight),
      width / (declared.bottomLeft + declared.bottomRight),
      height / (declared.topLeft + declared.bottomLeft),
      height / (declared.topRight + declared.bottomRight),
    ].filter(Number.isFinite),
  );
  const radii = {
    topLeft: declared.topLeft * scale,
    topRight: declared.topRight * scale,
    bottomRight: declared.bottomRight * scale,
    bottomLeft: declared.bottomLeft * scale,
  };
  return {
    rect: { left, top, width, height, radii },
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
