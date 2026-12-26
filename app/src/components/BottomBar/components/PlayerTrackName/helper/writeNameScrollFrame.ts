import { getNameScrollFrame } from './getNameScrollFrame';

export const writeNameScrollFrame = (
  box: HTMLElement | null,
  text: HTMLElement | null,
  elapsedMs: number,
  overflowPx: number,
): void => {
  if (box === null || text === null) return;
  const { offset, hasLeftFade, hasRightFade } = getNameScrollFrame(
    elapsedMs,
    overflowPx,
  );
  text.style.transform = `translateX(${String(-offset)}px)`;
  box.toggleAttribute('data-fade-left', hasLeftFade);
  box.toggleAttribute('data-fade-right', hasRightFade);
};
