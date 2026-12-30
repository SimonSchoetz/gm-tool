export type FadeClock = {
  start: (onTick: () => void) => void;
  stop: () => void;
};

// The ticks come from a worker: a hidden window slows the page's own timers to one a second.
export const createFadeClock = (): FadeClock => {
  let worker: Worker | null = null;
  return {
    start: (onTick) => {
      worker ??= new Worker(new URL('./fadeClock.worker.ts', import.meta.url));
      worker.onmessage = () => {
        onTick();
      };
      worker.postMessage(true);
    },
    stop: () => {
      worker?.postMessage(false);
    },
  };
};
