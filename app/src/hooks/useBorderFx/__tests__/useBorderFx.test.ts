import { renderHook } from '@testing-library/react';
import { createRef } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { useBorderFx as UseBorderFx } from '../useBorderFx';

type OuterRef = Parameters<typeof UseBorderFx<HTMLDivElement>>[1];

const refFor = async (kind: 'box' | null, outerRef: OuterRef) => {
  const { useBorderFx } = await import('../useBorderFx');
  return renderHook(() => useBorderFx<HTMLDivElement>(kind, outerRef)).result
    .current;
};

describe('useBorderFx', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("fills and later empties the caller's ref object", async () => {
    const outerRef = createRef<HTMLDivElement>();
    const node = document.createElement('div');

    const detach = (await refFor('box', outerRef))(node);
    expect(outerRef.current).toBe(node);
    detach?.();

    expect(outerRef.current).toBeNull();
  });

  it("calls the caller's ref callback and the cleanup it returns", async () => {
    const cleanup = vi.fn();
    const outerRef = vi.fn(() => cleanup);
    const node = document.createElement('div');

    const detach = (await refFor(null, outerRef))(node);
    expect(outerRef).toHaveBeenCalledWith(node);
    detach?.();

    expect(cleanup).toHaveBeenCalledTimes(1);
  });

  it('tells a ref callback without a cleanup that the node is gone', async () => {
    const outerRef = vi.fn<(node: HTMLDivElement | null) => void>();

    (await refFor(null, outerRef))(document.createElement('div'))?.();

    expect(outerRef).toHaveBeenLastCalledWith(null);
  });

  it('marks only a registered element, and only while it is mounted', async () => {
    const registered = document.createElement('div');
    const forwardedOnly = document.createElement('div');

    const detach = (await refFor('box', null))(registered);
    (await refFor(null, null))(forwardedOnly);
    expect(registered.hasAttribute('data-border-fx')).toBe(true);
    expect(forwardedOnly.hasAttribute('data-border-fx')).toBe(false);
    detach?.();

    expect(registered.hasAttribute('data-border-fx')).toBe(false);
  });

  it('gives an icon no border to draw on', async () => {
    const { useBorderFx } = await import('../useBorderFx');
    const icon = document.createElement('button');
    const { result } = renderHook(() =>
      useBorderFx<HTMLButtonElement>('icon', null, '--test-level'),
    );

    const detach = result.current(icon);

    expect(icon.hasAttribute('data-border-fx')).toBe(false);
    detach?.();
  });

  it('attaches to the ref the caller passes now, not the first one', async () => {
    const { useBorderFx } = await import('../useBorderFx');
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
