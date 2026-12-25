import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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

const register = (element: HTMLElement = document.createElement('div')) => {
  element.getBoundingClientRect = () =>
    DOMRect.fromRect({ x: 100, y: 100, width: 200, height: 40 });
  const unregister = registerBorderFx(element, 'full');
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
  writeSpy.mock.calls.filter(([, drawing]) => drawing !== null).length;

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
    writeSpy.mock.calls
      .filter(([, drawing]) => drawing !== null)
      .forEach(([, drawing]) => {
        expect(drawing).toMatchObject({ innerLight: null, glow: [], line: [] });
      });
  });

  it('keeps drawing a focused field without a cursor, then stops asking for frames and clears it on blur', () => {
    configureBorderFx({ glow: true, motion: false });
    const input = document.createElement('input');
    document.body.append(input);
    register(input);

    input.focus();
    settle();

    expect(writeSpy).toHaveBeenLastCalledWith(input, expect.any(Object));
    expect(frames).toEqual([]);

    input.blur();
    settle();

    expect(writeSpy).toHaveBeenLastCalledWith(input, null);
    input.remove();
  });

  it('draws nothing for a focused field with Glow off', () => {
    configureBorderFx({ glow: false, motion: false });
    const input = document.createElement('input');
    document.body.append(input);
    register(input);

    input.focus();
    settle();

    expect(drawings()).toBe(0);
    input.remove();
  });

  it('ripples no border with Motion off', () => {
    configureBorderFx({ glow: false, motion: false });
    register();

    crossBorder();

    expect(drawings()).toBe(0);
  });
});
