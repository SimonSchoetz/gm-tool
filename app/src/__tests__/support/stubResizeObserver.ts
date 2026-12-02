import { vi } from 'vitest';

type ResizeObserverStub = {
  fireResize: () => void;
  observingCount: () => number;
};

// Stands in for `ResizeObserver`, which jsdom lacks: `fireResize` reports a size change to every observer that still observes something. Undone by `vi.unstubAllGlobals`.
export const stubResizeObserver = (): ResizeObserverStub => {
  const observing = new Set<StubObserver>();

  class StubObserver implements ResizeObserver {
    readonly callback: ResizeObserverCallback;

    constructor(callback: ResizeObserverCallback) {
      this.callback = callback;
    }

    observe() {
      observing.add(this);
    }

    unobserve() {
      observing.delete(this);
    }

    disconnect() {
      observing.delete(this);
    }
  }

  vi.stubGlobal('ResizeObserver', StubObserver);

  return {
    fireResize: () => {
      observing.forEach((observer) => {
        observer.callback([], observer);
      });
    },
    observingCount: () => observing.size,
  };
};
