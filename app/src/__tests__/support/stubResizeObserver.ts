import { vi } from 'vitest';

type ResizeObserverStub = {
  fireResize: () => void;
  observingCount: () => number;
};

// Undone by `vi.unstubAllGlobals`, which the caller runs.
export const stubResizeObserver = (): ResizeObserverStub => {
  const observing = new Map<ResizeObserver, ResizeObserverCallback>();

  vi.stubGlobal(
    'ResizeObserver',
    // A function expression, since an arrow function cannot be constructed.
    vi.fn(function (callback: ResizeObserverCallback): ResizeObserver {
      const observer: ResizeObserver = {
        observe: () => {
          observing.set(observer, callback);
        },
        unobserve: () => {
          observing.delete(observer);
        },
        disconnect: () => {
          observing.delete(observer);
        },
      };
      return observer;
    }),
  );

  return {
    fireResize: () => {
      observing.forEach((callback, observer) => {
        callback([], observer);
      });
    },
    observingCount: () => observing.size,
  };
};
