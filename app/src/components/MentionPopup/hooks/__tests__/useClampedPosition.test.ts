import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { stubResizeObserver } from '@/__tests__/support/stubResizeObserver';
import type { PopupPlacement, PopupPosition } from '../../types/popup.type';
import { useClampedPosition } from '../useClampedPosition';

const size = { width: 0, height: 0 };

const popupElement = () => {
  const element = document.createElement('div');
  vi.spyOn(element, 'getBoundingClientRect').mockImplementation(
    () => ({ ...size }) as DOMRect,
  );
  return element;
};

const renderClamp = (
  position: PopupPosition,
  placement: PopupPlacement,
  element: HTMLElement | null = popupElement(),
) => {
  const popupRef = { current: element };
  const onRender = vi.fn();
  const hook = renderHook(
    (props: { position: PopupPosition; placement: PopupPlacement }) => {
      onRender();
      return useClampedPosition(popupRef, props.position, props.placement);
    },
    { initialProps: { position, placement } },
  );
  return { ...hook, onRender };
};

describe('useClampedPosition', () => {
  let stub: ReturnType<typeof stubResizeObserver>;

  beforeEach(() => {
    stub = stubResizeObserver();
    size.width = 100;
    size.height = 50;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const grow = () => {
    size.width = 400;
    size.height = 300;
    act(() => {
      stub.fireResize();
    });
  };

  it('moves a popup below its anchor back inside the window when it grows', () => {
    const position = {
      x: window.innerWidth - 150,
      y: window.innerHeight - 80,
    };
    const { result } = renderClamp(position, 'below');
    expect(result.current).toEqual(position);

    grow();

    expect(result.current).toEqual({
      x: window.innerWidth - size.width,
      y: window.innerHeight - size.height,
    });
  });

  it('moves a popup above its anchor down when it grows taller than the room above', () => {
    const { result } = renderClamp({ x: 5, y: 80 }, 'above');

    grow();

    expect(result.current).toEqual({ x: 5, y: size.height });
  });

  it('keeps a popup below its anchor from starting above the window', () => {
    const { result } = renderClamp({ x: 5, y: -30 }, 'below');

    expect(result.current).toEqual({ x: 5, y: 0 });
  });

  it('keeps a popup above its anchor from going below the window', () => {
    const { result } = renderClamp(
      { x: 5, y: window.innerHeight + 500 },
      'above',
    );

    expect(result.current).toEqual({ x: 5, y: window.innerHeight });
  });

  it('does not render again on a size change that moves nothing', () => {
    const { onRender } = renderClamp({ x: 5, y: 8 }, 'below');
    const renders = onRender.mock.calls.length;

    grow();

    expect(onRender).toHaveBeenCalledTimes(renders);
  });

  it('clamps again for a new position and for a new placement', () => {
    const { result, rerender } = renderClamp({ x: 5, y: 8 }, 'below');

    rerender({ position: { x: -20, y: 8 }, placement: 'below' });
    expect(result.current).toEqual({ x: 0, y: 8 });

    rerender({ position: { x: -20, y: 8 }, placement: 'above' });
    expect(result.current).toEqual({ x: 0, y: size.height });

    rerender({ position: { x: -20, y: 90 }, placement: 'above' });
    expect(result.current).toEqual({ x: 0, y: 90 });
  });

  it('stops observing once unmounted', () => {
    const { unmount } = renderClamp({ x: 5, y: 8 }, 'below');

    unmount();

    expect(stub.observingCount()).toBe(0);
  });

  it('returns the given position and observes nothing without an element', () => {
    const { result } = renderClamp({ x: -20, y: -20 }, 'below', null);

    expect(result.current).toEqual({ x: -20, y: -20 });
    expect(stub.observingCount()).toBe(0);
  });
});
