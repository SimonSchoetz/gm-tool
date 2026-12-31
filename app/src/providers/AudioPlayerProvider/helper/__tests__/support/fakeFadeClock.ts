import { vi } from 'vitest';
import type { FadeClock } from '../../createFadeClock';

export const fakeFadeClock = () => {
  let now = 0;
  let tick: (() => void) | null = null;
  vi.spyOn(performance, 'now').mockImplementation(() => now);
  const clock: FadeClock = {
    start: (onTick) => {
      tick = onTick;
    },
    stop: () => {
      tick = null;
    },
  };

  return {
    clock,
    isRunning: (): boolean => tick !== null,
    advance: (ms: number): void => {
      now += ms;
      tick?.();
    },
  };
};
