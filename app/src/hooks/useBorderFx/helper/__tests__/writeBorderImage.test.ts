import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { writeBorderImage } from '../writeBorderImage';

const decode = vi.fn<() => Promise<void>>();
const revoke = vi.fn<(url: string) => void>();
const getAnimations = vi.fn(() => []);
let element: HTMLElement;

const drawing = (width: number) => ({
  width,
  height: 10,
  innerLight: null,
  rest: [],
  glow: [],
  line: [],
});

beforeEach(() => {
  vi.useFakeTimers();
  decode.mockReset().mockResolvedValue();
  revoke.mockReset();
  getAnimations.mockClear();
  vi.stubGlobal(
    'Image',
    class {
      decode = decode;
    },
  );
  let count = 0;
  URL.createObjectURL = () => `blob:${String(++count)}`;
  URL.revokeObjectURL = revoke;
  element = document.createElement('div');
  element.getAnimations = getAnimations;
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('writeBorderImage', () => {
  it('releases a replaced image, and the last one when the element is cleared', async () => {
    writeBorderImage(element, drawing(1));
    await vi.runAllTimersAsync();
    writeBorderImage(element, drawing(2));
    await vi.runAllTimersAsync();
    expect(revoke.mock.calls).toEqual([['blob:1']]);

    writeBorderImage(element, null);

    expect(revoke.mock.calls).toEqual([['blob:1'], ['blob:2']]);
  });

  it('never lists the element animations, whose wrappers keep every replaced image alive', async () => {
    writeBorderImage(element, drawing(1));
    await vi.runAllTimersAsync();
    writeBorderImage(element, drawing(2));
    await vi.runAllTimersAsync();
    writeBorderImage(element, null);

    expect(getAnimations).not.toHaveBeenCalled();
  });

  it('releases an image that finishes loading after the element was cleared', async () => {
    writeBorderImage(element, drawing(1));
    writeBorderImage(element, null);
    await vi.runAllTimersAsync();

    expect(revoke.mock.calls).toEqual([['blob:1']]);
  });

  it('releases an image that fails to load and takes the next one, so the frame loop can stop', async () => {
    vi.spyOn(console, 'error').mockImplementation(vi.fn());
    decode.mockRejectedValueOnce(new Error('bad image'));
    writeBorderImage(element, drawing(1));
    await vi.runAllTimersAsync();

    expect(revoke.mock.calls).toEqual([['blob:1']]);
    expect(writeBorderImage(element, drawing(2))).toBe(true);
  });
});
