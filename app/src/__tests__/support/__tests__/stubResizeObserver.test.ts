import { afterEach, describe, expect, it, vi } from 'vitest';
import { stubResizeObserver } from '../stubResizeObserver';

describe('stubResizeObserver', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('reports a resize to every observer that observes, with itself as the observer', () => {
    const stub = stubResizeObserver();
    const first = vi.fn();
    const second = vi.fn();
    const observer = new ResizeObserver(first);
    observer.observe(document.body);
    new ResizeObserver(second).observe(document.body);

    stub.fireResize();

    expect(first).toHaveBeenCalledExactlyOnceWith([], observer);
    expect(second).toHaveBeenCalledOnce();
    expect(stub.observingCount()).toBe(2);
  });

  it('reports nothing to an observer that has not observed, was disconnected or stopped observing', () => {
    const stub = stubResizeObserver();
    const callback = vi.fn();
    new ResizeObserver(callback);
    const disconnected = new ResizeObserver(callback);
    disconnected.observe(document.body);
    disconnected.disconnect();
    const unobserved = new ResizeObserver(callback);
    unobserved.observe(document.body);
    unobserved.unobserve(document.body);

    stub.fireResize();

    expect(callback).not.toHaveBeenCalled();
    expect(stub.observingCount()).toBe(0);
  });
});
