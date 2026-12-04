import { renderHook } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { useBorderFx } from '../useBorderFx';

const refFor = (
  kind: 'box' | null,
  outerRef: Parameters<typeof useBorderFx<HTMLDivElement>>[1],
) =>
  renderHook(() => useBorderFx<HTMLDivElement>(kind, outerRef)).result.current;

describe('useBorderFx', () => {
  it("fills and later empties the caller's ref object", () => {
    const outerRef = createRef<HTMLDivElement>();
    const node = document.createElement('div');

    const detach = refFor('box', outerRef)(node);
    expect(outerRef.current).toBe(node);
    detach?.();

    expect(outerRef.current).toBeNull();
  });

  it("calls the caller's ref callback and the cleanup it returns", () => {
    const cleanup = vi.fn();
    const outerRef = vi.fn(() => cleanup);
    const node = document.createElement('div');

    const detach = refFor(null, outerRef)(node);
    expect(outerRef).toHaveBeenCalledWith(node);
    detach?.();

    expect(cleanup).toHaveBeenCalledTimes(1);
  });

  it('tells a ref callback without a cleanup that the node is gone', () => {
    const outerRef = vi.fn<(node: HTMLDivElement | null) => void>();

    refFor(null, outerRef)(document.createElement('div'))?.();

    expect(outerRef).toHaveBeenLastCalledWith(null);
  });

  it('marks only a registered element, and only while it is mounted', () => {
    const registered = document.createElement('div');
    const forwardedOnly = document.createElement('div');

    const detach = refFor('box', null)(registered);
    refFor(null, null)(forwardedOnly);
    expect(registered.hasAttribute('data-border-fx')).toBe(true);
    expect(forwardedOnly.hasAttribute('data-border-fx')).toBe(false);
    detach?.();

    expect(registered.hasAttribute('data-border-fx')).toBe(false);
  });

  it('gives an icon no border to draw on', () => {
    const icon = document.createElement('button');
    const { result } = renderHook(() =>
      useBorderFx<HTMLButtonElement>('icon', null, '--test-level'),
    );

    result.current(icon);

    expect(icon.hasAttribute('data-border-fx')).toBe(false);
  });
});

describe('useBorderFx with a changing ref', () => {
  it('attaches to the ref the caller passes now, not the first one', () => {
    const first = createRef<HTMLDivElement>();
    const second = createRef<HTMLDivElement>();
    const { result, rerender } = renderHook(
      (outerRef) => useBorderFx<HTMLDivElement>(null, outerRef),
      { initialProps: first },
    );
    const node = document.createElement('div');

    rerender(second);
    result.current(node);

    expect(second.current).toBe(node);
  });
});
