import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LIGHT_REACH } from '../../useBorderFx.constants';
import type { buildBorderSvg } from '../buildBorderSvg';
import { sampleRing } from '../sampleRing';

type Drawing = Parameters<typeof buildBorderSvg>[0];

const { writeSpy, rippleSpy } = vi.hoisted(() => ({
  writeSpy: vi.fn(),
  rippleSpy: vi.fn(),
}));

// The drawing the engine asks for is read as data; how it looks as SVG is `buildBorderSvg`'s own concern.
vi.mock('../buildBorderSvg', () => ({
  buildBorderSvg: (drawing: Drawing) => JSON.stringify(drawing),
}));
vi.mock('../writeBorderImage', () => ({ writeBorderImage: writeSpy }));
vi.mock('../rippleIcon', () => ({ rippleIcon: rippleSpy }));

type Engine = typeof import('../borderFxEngine');

let engine: Engine;
let frames: FrameRequestCallback[] = [];
let time = 0;
let unregisters: (() => void)[] = [];

const runFrame = (after = 16) => {
  const pending = frames;
  frames = [];
  time += after;
  pending.forEach((frame) => {
    frame(time);
  });
};

// Runs frames until none is asked for, as the browser would.
const settle = () => {
  for (let count = 0; frames.length > 0 && count < 2000; count++) runFrame();
};

type Box = { left: number; top: number; width: number; height: number };

const placed = (
  { left, top, width, height }: Box,
  parent: HTMLElement = document.body,
) => {
  const element = document.createElement('div');
  element.getBoundingClientRect = () =>
    DOMRect.fromRect({ x: left, y: top, width, height });
  parent.append(element);
  return element;
};

const register = (
  element: HTMLElement,
  levelProperty: string | null = null,
) => {
  const unregister = engine.registerBorderFx(element, levelProperty);
  unregisters.push(unregister);
  return unregister;
};

const moveTo = (x: number, y: number, timeStamp = 0) => {
  const event = new MouseEvent('pointermove', { clientX: x, clientY: y });
  Object.defineProperty(event, 'timeStamp', { value: timeStamp });
  document.dispatchEvent(event);
};

const hovering = (element: Element | null) => {
  document.elementFromPoint = () => element;
};

const writesTo = (element: HTMLElement) =>
  writeSpy.mock.calls
    .filter(([written]) => written === element)
    .map(([, svg]) => svg as string | null);

const shownOn = (element: HTMLElement): Drawing | null => {
  const last = writesTo(element).at(-1) ?? null;
  return last === null ? null : (JSON.parse(last) as Drawing);
};

const brightest = (element: HTMLElement) =>
  Math.max(...(shownOn(element)?.light ?? [0]));

const levelOf = (element: HTMLElement) =>
  Number(element.style.getPropertyValue('--test-level'));

const isDented = (element: HTMLElement) => {
  const drawing = shownOn(element);
  if (!drawing) return false;
  return (
    JSON.stringify(drawing.samples) !==
    JSON.stringify(sampleRing(drawing.width, drawing.height, 0))
  );
};

const box: Box = { left: 100, top: 100, width: 200, height: 40 };

beforeEach(async () => {
  vi.resetModules();
  writeSpy.mockReset().mockReturnValue(true);
  rippleSpy.mockReset();
  frames = [];
  time = 0;
  unregisters = [];
  document.body.innerHTML = '';
  hovering(null);
  vi.stubGlobal('requestAnimationFrame', (frame: FrameRequestCallback) =>
    frames.push(frame),
  );
  engine = await import('../borderFxEngine');
});

afterEach(() => {
  unregisters.forEach((unregister) => {
    unregister();
  });
  vi.unstubAllGlobals();
});

describe('borderFxEngine reach', () => {
  it('draws nothing on an element the cursor never came near', () => {
    const element = placed(box);
    register(element);
    settle();

    moveTo(200, box.top - LIGHT_REACH - 1);
    settle();

    expect(writesTo(element)).toEqual([]);
  });

  it('lights a border within reach and hands its own back once, when the cursor has gone', () => {
    const element = placed(box);
    register(element);

    moveTo(200, 60);
    settle();
    expect(brightest(element)).toBeGreaterThan(0);

    moveTo(200, 900);
    settle();
    moveTo(210, 900);
    settle();

    expect(writesTo(element).filter((svg) => svg === null)).toHaveLength(1);
    expect(writesTo(element).at(-1)).toBeNull();
  });

  it('lets the light go when the cursor leaves the window', () => {
    const element = placed(box);
    register(element);
    moveTo(200, 60);
    settle();

    document.documentElement.dispatchEvent(new MouseEvent('mouseleave'));
    settle();

    expect(writesTo(element).at(-1)).toBeNull();
  });

  it('lights only elements of the topmost dialog while one is open, and leaves those that take no room alone', () => {
    const behind = placed(box);
    const dialog = document.createElement('div');
    const within = placed({ ...box, top: 40 }, dialog);
    const hidden = placed({ ...box, width: 0 });
    register(behind);
    register(within);
    register(hidden);
    moveTo(200, 90);
    settle();
    expect(brightest(behind)).toBeGreaterThan(0);

    dialog.setAttribute('aria-modal', 'true');
    document.body.append(dialog);
    moveTo(201, 90);
    settle();

    expect(writesTo(behind).at(-1)).toBeNull();
    expect(brightest(within)).toBeGreaterThan(0);
    expect(writesTo(hidden)).toEqual([]);
  });
});

describe('borderFxEngine hovered element', () => {
  const below = { ...box, top: 180 };

  it('makes the hovered element the light for those within reach of it, instead of the cursor', () => {
    const hovered = placed(box);
    const near = placed(below);
    const far = placed({ ...box, top: 140 + LIGHT_REACH + 1 });
    register(hovered);
    register(near);
    register(far);
    hovering(hovered);

    moveTo(150, 130);
    settle();

    expect(shownOn(hovered)?.inner).toEqual({ x: 50, y: 30, strength: 0.04 });
    expect(Math.min(...(shownOn(hovered)?.light ?? []))).toBeGreaterThanOrEqual(
      0.6,
    );
    expect(brightest(near)).toBeGreaterThan(0);
    expect(brightest(near)).toBeLessThanOrEqual(0.6);
    expect(shownOn(near)?.inner).toBeNull();
    // Facing the hovered element, the neighbour is lit alike along its width, not brightest under the cursor.
    const light = shownOn(near)?.light ?? [];
    expect(light[10]).toBeCloseTo(light[40]);
    expect(writesTo(far)).toEqual([]);
  });

  it('builds its glow up over frames, from nothing', () => {
    const hovered = placed(box);
    register(hovered);
    settle();
    hovering(hovered);

    moveTo(150, 130);
    runFrame();

    expect(shownOn(hovered)?.inner?.strength).toBeLessThan(0.01);
    expect(Math.min(...(shownOn(hovered)?.light ?? []))).toBeLessThan(0.03);
  });

  it('goes on to the hover glow when the cursor light is already full', () => {
    const element = placed(box);
    register(element);
    moveTo(150, 130);
    settle();

    hovering(element);
    moveTo(151, 130);
    settle();

    expect(shownOn(element)?.inner?.strength).toBeCloseTo(0.04);
  });

  it('takes the neighbour light away with the hovered element', () => {
    const hovered = placed(box);
    const near = placed({ ...box, top: 260 });
    register(near);
    const unregister = register(hovered);
    hovering(hovered);
    moveTo(150, 101);
    settle();
    expect(brightest(near)).toBeGreaterThan(0);

    hovering(null);
    unregister();
    settle();

    expect(writesTo(near).at(-1)).toBeNull();
    expect(writesTo(hovered).at(-1)).toBeNull();
    expect(hovered.hasAttribute('data-border-fx')).toBe(false);
  });

  it('keeps the whole glow of the box around a hovered icon, and lets the icon follow the cursor', () => {
    const outer = placed(box);
    const icon = placed({ left: 270, top: 110, width: 20, height: 20 }, outer);
    register(outer);
    register(icon, '--test-level');
    hovering(icon);

    moveTo(280, 120);
    settle();

    expect(shownOn(outer)?.inner?.strength).toBeCloseTo(0.04);
    expect(levelOf(icon)).toBe(1);
  });
});

describe('borderFxEngine icons', () => {
  const small = { left: 100, top: 100, width: 20, height: 20 };

  it('keeps an icon at its distance level while another element is hovered, and drops it when unmounted', () => {
    const hovered = placed({ ...box, top: 200 });
    const icon = placed(small);
    register(hovered);
    const unregister = register(icon, '--test-level');
    hovering(hovered);

    moveTo(150, 201);
    settle();
    expect(levelOf(icon)).toBeGreaterThan(0);
    expect(levelOf(icon)).toBeLessThan(1);
    unregister();

    expect(icon.style.getPropertyValue('--test-level')).toBe('');
    expect(writesTo(icon)).toEqual([]);
  });

  it('wobbles an icon once for each crossing, as strongly as the cursor was fast', () => {
    const icon = placed(small);
    register(icon, '--test-level');
    register(placed({ ...box, top: 600 }));
    moveTo(40, 110, 1000);
    settle();

    moveTo(110, 110, 1100);
    settle();

    expect(rippleSpy).toHaveBeenCalledTimes(1);
    const [wobbled, crossing] = rippleSpy.mock.calls[0] as [
      HTMLElement,
      { isEntering: boolean; strength: number; x: number },
    ];
    expect(wobbled).toBe(icon);
    expect(crossing.isEntering).toBe(true);
    expect(crossing.x).toBeCloseTo(100, 1);
    expect(crossing.strength).toBeCloseTo(0.7 / 1.2);
  });

  it('starts no wobble from where the cursor was before it left the window', () => {
    const icon = placed(small);
    register(icon, '--test-level');
    moveTo(40, 110);
    settle();
    document.documentElement.dispatchEvent(new MouseEvent('mouseleave'));
    settle();

    moveTo(110, 110);
    settle();

    expect(rippleSpy).not.toHaveBeenCalled();
  });
});

describe('borderFxEngine switches', () => {
  const cross = (element: HTMLElement) => {
    moveTo(200, 80, 0);
    settle();
    hovering(element);
    moveTo(200, 120, 20);
    runFrame();
  };

  it('ripples a crossed border and lights its moving part, until it rests again', () => {
    const element = placed(box);
    register(element);

    cross(element);
    expect(isDented(element)).toBe(true);
    settle();

    expect(isDented(element)).toBe(false);
    expect(frames).toEqual([]);
  });

  it('ripples nothing and wobbles nothing with motion off', () => {
    const element = placed(box);
    const icon = placed({ left: 190, top: 100, width: 20, height: 20 });
    register(element);
    register(icon, '--test-level');
    engine.configureBorderFx({ glow: true, motion: false });

    cross(element);

    expect(isDented(element)).toBe(false);
    expect(rippleSpy).not.toHaveBeenCalled();
  });

  it('lights nothing with glow off, while a crossed border still ripples unlit and is handed back afterwards', () => {
    const element = placed(box);
    const icon = placed({ ...box, top: 150 });
    register(element);
    register(icon, '--test-level');
    engine.configureBorderFx({ glow: false, motion: true });

    cross(element);
    expect(isDented(element)).toBe(true);
    expect(brightest(element)).toBe(0);
    expect(shownOn(element)?.inner).toBeNull();
    expect(levelOf(icon)).toBe(0);
    settle();

    expect(writesTo(element).at(-1)).toBeNull();
  });

  it('lights the part of a border that still moves after the cursor has gone', () => {
    const element = placed(box);
    register(element);
    cross(element);
    hovering(null);

    moveTo(200, 900, 40);
    for (let count = 0; count < 70; count++) runFrame();

    expect(isDented(element)).toBe(true);
    expect(brightest(element)).toBeGreaterThan(0);
  });

  it('drops a ripple running behind a dialog that opens', () => {
    const element = placed(box);
    register(element);
    cross(element);
    const dialog = document.createElement('div');
    dialog.setAttribute('aria-modal', 'true');
    document.body.append(dialog);
    hovering(null);
    settle();

    dialog.remove();
    document.documentElement.dispatchEvent(new MouseEvent('mouseleave'));
    runFrame();

    expect(isDented(element)).toBe(false);
  });
});

describe('borderFxEngine frame loop', () => {
  it('stops asking for frames once the light has settled', () => {
    const element = placed(box);
    register(element);
    hovering(element);

    moveTo(200, 120);
    settle();

    expect(frames).toEqual([]);
  });

  it.each([
    ['a scroll', (element: HTMLElement) => element, 'scroll'],
    ['a focus arriving', (element: HTMLElement) => element, 'focusin'],
    ['a focus leaving', (element: HTMLElement) => element, 'focusout'],
    ['a transition ending', (element: HTMLElement) => element, 'transitionend'],
    [
      'a transition cancelled',
      (element: HTMLElement) => element,
      'transitioncancel',
    ],
    ['a resize', () => window, 'resize'],
  ])('looks again after %s under a still cursor', (_, target, type) => {
    const element = placed(box);
    register(element);
    moveTo(200, 60);
    settle();

    element.style.borderTop = '1px solid rgb(1, 2, 3)';
    target(element).dispatchEvent(new Event(type));
    settle();

    expect(shownOn(element)?.rest.topLeftColor).toBe('rgb(1, 2, 3)');
  });

  it('looks again when an element arrives, leaves or a switch changes', () => {
    register(placed(box));
    settle();

    const unregister = register(placed(box));
    expect(frames).toHaveLength(1);
    settle();
    unregister();
    expect(frames).toHaveLength(1);
    settle();
    engine.configureBorderFx({ glow: false, motion: false });

    expect(frames).toHaveLength(1);
  });

  it('offers a drawing again while the element cannot take it yet', () => {
    const element = placed(box);
    register(element);
    hovering(element);
    moveTo(200, 120);
    settle();
    writeSpy.mockReturnValue(false);

    moveTo(201, 120);
    runFrame();
    runFrame();
    expect(frames).toHaveLength(1);
    writeSpy.mockReturnValue(true);
    settle();

    expect(frames).toEqual([]);
  });

  it('fades by the time that passed, never in one jump after a stall, and starts the next fade afresh', () => {
    const icon = placed({ left: 100, top: 100, width: 20, height: 20 });
    register(icon, '--test-level');
    settle();
    const step = (seconds: number) => 1 - Math.exp(-seconds / 0.15);

    moveTo(110, 110);
    runFrame();
    expect(levelOf(icon)).toBeCloseTo(step(1 / 60), 3);
    runFrame(10);
    expect(levelOf(icon)).toBeCloseTo(step(1 / 60 + 0.01), 3);
    runFrame(5000);
    expect(levelOf(icon)).toBeCloseTo(step(1 / 60 + 0.01 + 0.033), 3);
    settle();
    document.documentElement.dispatchEvent(new MouseEvent('mouseleave'));
    runFrame(5000);

    expect(levelOf(icon)).toBeCloseTo(1 - step(1 / 60), 3);
  });
});
