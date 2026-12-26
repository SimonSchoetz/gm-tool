import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { stubMatchMedia } from '@/__tests__/support/stubMatchMedia';
import { stubResizeObserver } from '@/__tests__/support/stubResizeObserver';
import {
  NAME_SCROLL_DELAY_MS,
  NAME_SCROLL_PX_PER_SECOND,
} from '../../PlayerTrackName.constants';
import { useNameScroll } from '../useNameScroll';

// The box hides two seconds of travel.
const overflow = 2 * NAME_SCROLL_PX_PER_SECOND;

let observer: ReturnType<typeof stubResizeObserver>;

const renderScroll = (textWidth = 100 + overflow) => {
  const width = { box: 100, text: textWidth };
  const box = document.createElement('div');
  const text = document.createElement('span');
  vi.spyOn(box, 'clientWidth', 'get').mockImplementation(() => width.box);
  vi.spyOn(text, 'offsetWidth', 'get').mockImplementation(() => width.text);
  const view = renderHook(
    ({ nameKey }) => {
      const scroll = useNameScroll(nameKey);
      scroll.boxRef.current = box;
      scroll.textRef.current = text;
      return scroll;
    },
    { initialProps: { nameKey: 'a' } },
  );
  act(() => {
    observer.fireResize();
  });
  const scrolled = () =>
    Number(/-?[\d.]+/.exec(text.style.transform)?.[0] ?? 0) * -1;
  return { ...view, scrolled, box, text, width };
};

const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
// Past the delay, part of the way to the end.
const midTravel = NAME_SCROLL_DELAY_MS + 1000;

beforeEach(() => {
  vi.useFakeTimers();
  observer = stubResizeObserver();
  stubMatchMedia(false);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('useNameScroll', () => {
  it('scrolls only while the pointer is over the name and returns to the start when it leaves', async () => {
    const { result, scrolled } = renderScroll();

    await wait(midTravel);
    expect(scrolled()).toBeCloseTo(0);

    act(() => {
      result.current.onPointerEnter();
    });
    await wait(midTravel);
    expect(scrolled()).toBeGreaterThan(0);

    act(() => {
      result.current.onPointerLeave();
    });
    await wait(midTravel);
    expect(scrolled()).toBeCloseTo(0);
  });

  it('holds where it is on one click and goes on from there on the next', async () => {
    const { result, scrolled } = renderScroll();
    act(() => {
      result.current.onPointerEnter();
    });
    await wait(midTravel);

    act(() => {
      result.current.toggleHold();
    });
    const heldAt = scrolled();
    await wait(500);
    expect(scrolled()).toBe(heldAt);

    act(() => {
      result.current.toggleHold();
    });
    await wait(500);
    expect(scrolled()).toBeGreaterThan(heldAt);
  });

  it('starts another name at its start, not held', async () => {
    const { result, rerender, scrolled } = renderScroll();
    act(() => {
      result.current.onPointerEnter();
    });
    await wait(midTravel);
    act(() => {
      result.current.toggleHold();
    });

    rerender({ nameKey: 'b' });
    expect(scrolled()).toBeCloseTo(0);

    await wait(midTravel);
    expect(scrolled()).toBeGreaterThan(0);
  });

  it('scrolls while the name has the focus and stops once its button is gone', async () => {
    const { result, scrolled } = renderScroll();
    act(() => {
      result.current.onFocus();
    });
    await wait(midTravel);
    expect(scrolled()).toBeGreaterThan(0);

    act(() => {
      result.current.buttonRef()();
    });
    const stoppedAt = scrolled();
    await wait(500);
    expect(scrolled()).toBe(stoppedAt);
  });

  it('knows a name is cut off only while the text is wider than its box, as either changes', () => {
    const { result, box, text, width, unmount } = renderScroll(100);
    expect(result.current.isCutOff).toBe(false);

    width.text = 120;
    act(() => {
      observer.resizeOf(text);
    });
    expect(result.current.isCutOff).toBe(true);

    width.box = 120;
    act(() => {
      observer.resizeOf(box);
    });
    expect(result.current.isCutOff).toBe(false);

    unmount();
    expect(observer.observingCount()).toBe(0);
  });

  it('forgets a hold once the pointer leaves or another name takes its place', async () => {
    const { result, rerender, scrolled } = renderScroll();
    const hover = () => {
      act(() => {
        result.current.onPointerEnter();
      });
    };
    const hold = () => {
      act(() => {
        result.current.toggleHold();
      });
    };
    hover();
    hold();
    act(() => {
      result.current.onPointerLeave();
    });
    hover();
    await wait(midTravel);
    expect(scrolled()).toBeGreaterThan(0);

    hold();
    rerender({ nameKey: 'b' });
    rerender({ nameKey: 'a' });
    await wait(midTravel);
    expect(scrolled()).toBeGreaterThan(0);
  });

  it('returns to the start and stays there when the name loses the focus', async () => {
    const { result, scrolled } = renderScroll();
    act(() => {
      result.current.onFocus();
    });
    await wait(midTravel);

    act(() => {
      result.current.onBlur();
    });
    await wait(midTravel);

    expect(scrolled()).toBeCloseTo(0);
  });

  it("never scrolls while the system's Reduce motion is on", async () => {
    stubMatchMedia(true);
    const { result, scrolled } = renderScroll();

    act(() => {
      result.current.onPointerEnter();
      result.current.onFocus();
    });
    await wait(midTravel);

    expect(scrolled()).toBeCloseTo(0);
  });
});
