import { renderHook } from '@testing-library/react';
import { createRef } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { BorderFxLook } from '../helper/borderFxEngine';
import type { useBorderFx as UseBorderFx } from '../useBorderFx';

type OuterRef = Parameters<typeof UseBorderFx<HTMLDivElement>>[1];

const refFor = async (look: BorderFxLook | null, outerRef: OuterRef) => {
  const { useBorderFx } = await import('../useBorderFx');
  return renderHook(() => useBorderFx<HTMLDivElement>(look, outerRef)).result
    .current;
};

describe('useBorderFx', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("fills and later empties the caller's ref object", async () => {
    const outerRef = createRef<HTMLDivElement>();
    const node = document.createElement('div');

    const detach = (await refFor('full', outerRef))(node);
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

  it('cleans up a removed element', async () => {
    const node = document.createElement('div');

    const detach = (await refFor('full', null))(node);
    expect(node.hasAttribute('data-border-fx')).toBe(true);
    detach?.();

    expect(node.hasAttribute('data-border-fx')).toBe(false);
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
