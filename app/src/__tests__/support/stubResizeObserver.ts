import { vi } from 'vitest';

type ResizeObserverStub = {
  fireResize: () => void;
  resizeOf: (target: Element) => void;
  observingCount: () => number;
};

const requireElement = (target: unknown) => {
  if (!(target instanceof Element)) {
    throw new TypeError('parameter 1 is not of type Element');
  }
};

// Undone by `vi.unstubAllGlobals`, which the caller runs.
export const stubResizeObserver = (): ResizeObserverStub => {
  const observing = new Map<
    ResizeObserver,
    { callback: ResizeObserverCallback; targets: Set<Element> }
  >();

  // A function expression, since an arrow function cannot be constructed.
  vi.stubGlobal('ResizeObserver', function (callback: ResizeObserverCallback) {
    const targets = new Set<Element>();
    const observer: ResizeObserver = {
      observe: (target) => {
        requireElement(target);
        targets.add(target);
      },
      unobserve: (target) => {
        requireElement(target);
        targets.delete(target);
      },
      disconnect: () => {
        targets.clear();
      },
    };
    observing.set(observer, { callback, targets });
    return observer;
  });

  const fire = (shouldFire: (targets: Set<Element>) => boolean) => {
    observing.forEach(({ callback, targets }, observer) => {
      if (shouldFire(targets)) callback([], observer);
    });
  };

  return {
    fireResize: () => {
      fire((targets) => targets.size > 0);
    },
    resizeOf: (target) => {
      fire((targets) => targets.has(target));
    },
    observingCount: () =>
      Array.from(observing.values()).filter(({ targets }) => targets.size > 0)
        .length,
  };
};
