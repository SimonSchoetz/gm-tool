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

  it('reports the resize of one element only to the observers still observing it', () => {
    const stub = stubResizeObserver();
    const first = document.createElement('div');
    const second = document.createElement('div');
    const watchesBoth = vi.fn();
    const watchesSecond = vi.fn();
    const both = new ResizeObserver(watchesBoth);
    both.observe(first);
    both.observe(second);
    new ResizeObserver(watchesSecond).observe(second);

    both.unobserve(second);
    stub.resizeOf(second);

    expect(watchesBoth).not.toHaveBeenCalled();
    expect(watchesSecond).toHaveBeenCalledOnce();

    stub.resizeOf(first);

    expect(watchesBoth).toHaveBeenCalledExactlyOnceWith([], both);
    expect(stub.observingCount()).toBe(2);
  });

  it('rejects a target that is not an element, as a browser does', () => {
    stubResizeObserver();
    const observer = new ResizeObserver(vi.fn());
    const text = document.createTextNode('row');

    expect(() => {
      observer.observe(text as unknown as Element);
    }).toThrow(TypeError);
    expect(() => {
      observer.unobserve(text as unknown as Element);
    }).toThrow(TypeError);
  });
});
