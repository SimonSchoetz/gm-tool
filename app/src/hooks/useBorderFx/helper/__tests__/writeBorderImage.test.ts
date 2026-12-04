import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { IMAGE_REVOKE_DELAY_MS } from '../../useBorderFx.constants';

let decodes: (() => void)[] = [];
const blobs: Blob[] = [];
const revoked: string[] = [];

beforeEach(() => {
  vi.resetModules();
  decodes = [];
  blobs.length = 0;
  revoked.length = 0;
  vi.stubGlobal(
    'Image',
    class {
      src = '';
      decode = () =>
        new Promise<void>((resolve) => {
          decodes.push(resolve);
        });
    },
  );
  vi.spyOn(URL, 'createObjectURL').mockImplementation((blob) => {
    blobs.push(blob as Blob);
    return `blob:${String(blobs.length)}`;
  });
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation((url) => {
    revoked.push(url);
  });
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const load = async () => (await import('../writeBorderImage')).writeBorderImage;

const finishDecode = async () => {
  decodes.shift()?.();
  await vi.advanceTimersByTimeAsync(0);
};

const shownUrl = (element: HTMLElement) => element.style.borderImageSource;

// jsdom runs no animations, so an element answers with the ones given here.
const createElement = (animations: object[] = []) => {
  const element = document.createElement('div');
  element.getAnimations = () => animations as Animation[];
  return element;
};

describe('writeBorderImage', () => {
  it('shows the drawing as an SVG image, and only once it is decoded', async () => {
    const writeBorderImage = await load();
    const element = createElement();

    writeBorderImage(element, '<svg/>');
    expect(shownUrl(element)).toBe('');
    await finishDecode();

    expect(shownUrl(element)).toBe('url("blob:1")');
    expect(blobs[0].type).toBe('image/svg+xml');
    expect(await blobs[0].text()).toBe('<svg/>');
  });

  it('ends a cross-fade of the new image at once and leaves the other animations running', async () => {
    const writeBorderImage = await load();
    const finished: string[] = [];
    const transition = (transitionProperty: string) => ({
      transitionProperty,
      finish: () => {
        finished.push(`${transitionProperty} at ${shownUrl(element)}`);
      },
    });
    const element = createElement([
      transition('box-shadow'),
      transition('border-image-source'),
      { finish: () => finished.push('keyframes') },
    ]);

    writeBorderImage(element, '<svg/>');
    await finishDecode();
    writeBorderImage(element, null);

    expect(finished).toEqual([
      'border-image-source at url("blob:1")',
      'border-image-source at none',
    ]);
  });

  it('declines a newer drawing while one is loading, and takes it afterwards', async () => {
    const writeBorderImage = await load();
    const element = createElement();
    writeBorderImage(element, '<svg id="a"/>');

    expect(writeBorderImage(element, '<svg id="b"/>')).toBe(false);
    await finishDecode();

    expect(writeBorderImage(element, '<svg id="b"/>')).toBe(true);
    await finishDecode();
    expect(shownUrl(element)).toBe('url("blob:2")');
  });

  it('releases the replaced image only after the new one has had time to paint', async () => {
    const writeBorderImage = await load();
    const element = createElement();
    writeBorderImage(element, '<svg id="a"/>');
    await finishDecode();
    writeBorderImage(element, '<svg id="b"/>');
    await finishDecode();

    expect(revoked).toEqual([]);
    await vi.advanceTimersByTimeAsync(IMAGE_REVOKE_DELAY_MS);

    expect(revoked).toEqual(['blob:1']);
  });

  it('never shows a drawing that finishes loading after the element was cleared', async () => {
    const writeBorderImage = await load();
    const element = createElement();
    writeBorderImage(element, '<svg/>');

    expect(writeBorderImage(element, null)).toBe(true);
    await finishDecode();

    expect(shownUrl(element)).toBe('none');
    expect(revoked).toEqual(['blob:1']);
  });

  it('releases the shown image when the element is cleared', async () => {
    const writeBorderImage = await load();
    const element = createElement();
    writeBorderImage(element, '<svg/>');
    await finishDecode();

    writeBorderImage(element, null);

    expect(shownUrl(element)).toBe('none');
    expect(revoked).toEqual(['blob:1']);
  });

  it('clears an element that never showed an image', async () => {
    const writeBorderImage = await load();
    const element = createElement();

    expect(writeBorderImage(element, null)).toBe(true);
    expect(revoked).toEqual([]);
  });

  it('counts the drawing already shown as taken without loading it anew', async () => {
    const writeBorderImage = await load();
    const element = createElement();
    writeBorderImage(element, '<svg/>');
    await finishDecode();

    expect(writeBorderImage(element, '<svg/>')).toBe(true);

    expect(decodes).toHaveLength(0);
  });

  it('takes a new drawing after one failed to decode', async () => {
    vi.spyOn(console, 'error').mockImplementation(vi.fn());
    vi.stubGlobal(
      'Image',
      class {
        src = '';
        decode = () => Promise.reject(new Error('bad image'));
      },
    );
    const writeBorderImage = await load();
    const element = createElement();
    writeBorderImage(element, '<svg id="a"/>');
    await vi.advanceTimersByTimeAsync(0);

    expect(writeBorderImage(element, '<svg id="b"/>')).toBe(true);
    expect(revoked).toContain('blob:1');
  });
});
