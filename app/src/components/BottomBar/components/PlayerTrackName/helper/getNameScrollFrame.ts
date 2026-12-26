import {
  NAME_SCROLL_DELAY_MS,
  NAME_SCROLL_PX_PER_SECOND,
  NAME_SCROLL_REST_MS,
} from '../PlayerTrackName.constants';

type NameScrollFrame = {
  offset: number;
  hasLeftFade: boolean;
  hasRightFade: boolean;
};

export const getNameScrollFrame = (
  elapsedMs: number,
  overflowPx: number,
): NameScrollFrame => {
  const travelMs = (overflowPx / NAME_SCROLL_PX_PER_SECOND) * 1000;
  const inCycle =
    elapsedMs % (NAME_SCROLL_DELAY_MS + travelMs + NAME_SCROLL_REST_MS);
  const travelled =
    (Math.max(0, inCycle - NAME_SCROLL_DELAY_MS) * NAME_SCROLL_PX_PER_SECOND) /
    1000;
  const offset = Math.min(overflowPx, travelled);
  return {
    offset,
    hasLeftFade: offset > 0,
    hasRightFade: offset < overflowPx,
  };
};
