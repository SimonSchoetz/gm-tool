import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { REDRAW_INTERVAL_MS } from '../../useBorderFx.constants';
import { configureBorderFx, registerBorderFx } from '../borderFxEngine';

const writeSpy = vi.hoisted(() => vi.fn());
vi.mock('../writeBorderImage', () => ({ writeBorderImage: writeSpy }));

let unregisters: (() => void)[] = [];
const frames: FrameRequestCallback[] = [];
let time = 0;

const settle = () => {
  for (let count = 0; frames.length > 0 && count < 2000; count++) {
    time += 16;
    frames.splice(0).forEach((frame) => {
      frame(time);
    });
  }
};

const register = () => {
  const element = document.createElement('div');
  element.getBoundingClientRect = () =>
    DOMRect.fromRect({ x: 100, y: 100, width: 200, height: 40 });
  const unregister = registerBorderFx(element);
  unregisters.push(unregister);
  return { element, unregister };
};

const moveTo = (y: number) => {
  document.dispatchEvent(
    new MouseEvent('pointermove', { clientX: 200, clientY: y }),
  );
};

const crossBorder = () => {
  moveTo(80);
  moveTo(120);
  settle();
};

const drawings = () =>
  writeSpy.mock.calls.filter(([, svg]) => svg !== null).length;

beforeEach(() => {
  writeSpy.mockReset().mockReturnValue(true);
  document.elementFromPoint = () => null;
  vi.stubGlobal('requestAnimationFrame', (frame: FrameRequestCallback) =>
    frames.push(frame),
  );
});

afterEach(() => {
  unregisters.forEach((unregister) => {
    unregister();
  });
  unregisters = [];
  document.documentElement.dispatchEvent(new MouseEvent('mouseleave'));
  settle();
  vi.unstubAllGlobals();
});

describe('borderFxEngine', () => {
  it('stops asking for frames once the light has settled', () => {
    configureBorderFx({ glow: true, motion: false });
    register();

    moveTo(80);
    settle();

    expect(drawings()).toBeGreaterThan(0);
    expect(frames).toEqual([]);
  });

  it('draws a border at most once per redraw interval while the cursor moves', () => {
    configureBorderFx({ glow: true, motion: false });
    register();
    settle();
    writeSpy.mockClear();

    const frameMilliseconds = 16;
    const rounds = 20;
    for (let round = 0; round < rounds; round++) {
      moveTo(80 + round);
      time += frameMilliseconds;
      frames.splice(0).forEach((frame) => {
        frame(time);
      });
    }

    const elapsed = rounds * frameMilliseconds;
    expect(drawings()).toBeGreaterThan(0);
    expect(drawings()).toBeLessThanOrEqual(
      Math.ceil(elapsed / REDRAW_INTERVAL_MS),
    );
  });

  it('stops asking for frames once a ripple has calmed', () => {
    configureBorderFx({ glow: false, motion: true });
    register();

    crossBorder();

    expect(drawings()).toBeGreaterThan(0);
    expect(frames).toEqual([]);
  });

  it('clears a removed element and never draws on it again', () => {
    configureBorderFx({ glow: true, motion: true });
    const { element, unregister } = register();
    moveTo(80);
    settle();

    unregister();
    expect(writeSpy).toHaveBeenLastCalledWith(element, null);
    writeSpy.mockClear();
    crossBorder();

    expect(writeSpy).not.toHaveBeenCalled();
  });

  it('lights no border with Glow off', () => {
    configureBorderFx({ glow: false, motion: true });
    const { element } = register();
    document.elementFromPoint = () => element;

    moveTo(80);
    settle();

    expect(drawings()).toBe(0);

    moveTo(120);
    settle();

    expect(drawings()).toBeGreaterThan(0);
    expect(JSON.stringify(writeSpy.mock.calls)).not.toContain('opacity');
  });

  it('ripples no border with Motion off', () => {
    configureBorderFx({ glow: false, motion: false });
    register();

    crossBorder();

    expect(drawings()).toBe(0);
  });
});
