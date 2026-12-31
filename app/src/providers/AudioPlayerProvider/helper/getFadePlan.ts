import { MS_PER_SECOND } from '@domain/audio-tracks';
export type FadePlan = { outMs: number; delayMs: number; inMs: number };

export type Transition =
  'press' | 'crossfade' | 'full' | { secondsLeft: number };

export const CROSSFADE_SECONDS = 3;
const CROSSFADE_MS = CROSSFADE_SECONDS * MS_PER_SECOND;
const CUT_MS = 500;

export const getFadePlan = (
  transition: Transition,
  isSounding: boolean,
): FadePlan => {
  if (typeof transition !== 'string') {
    const total = Math.min(
      CROSSFADE_MS,
      transition.secondsLeft * MS_PER_SECOND,
    );
    return { outMs: total, delayMs: total / 3, inMs: (total * 2) / 3 };
  }
  if (transition !== 'crossfade') {
    return { outMs: CUT_MS, delayMs: 0, inMs: 0 };
  }
  const inMs = (CROSSFADE_MS * 2) / 3;
  return isSounding
    ? { outMs: CROSSFADE_MS, delayMs: CROSSFADE_MS / 3, inMs }
    : { outMs: 0, delayMs: 0, inMs };
};
