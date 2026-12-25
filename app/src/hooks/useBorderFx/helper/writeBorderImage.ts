import type { BorderDrawing } from './buildBorderDrawing';
import { renderBorderImage } from './renderBorderImage';

const IMAGE_REVOKE_DELAY_MS = 100;

type ShownImage = {
  key: string | null;
  url: string | null;
  isLoading: boolean;
};

const shownImages = new WeakMap<HTMLElement, ShownImage>();

const showSource = (element: HTMLElement, source: string) => {
  const { borderImageSource } = element.style;
  if (borderImageSource !== '' && borderImageSource !== 'none') {
    // `none` and an image do not interpolate, so neither change starts a transition.
    element.style.borderImageSource = 'none';
    getComputedStyle(element).getPropertyValue('border-image-source');
  }
  element.style.borderImageSource = source;
};

export const writeBorderImage = (
  element: HTMLElement,
  drawing: BorderDrawing | null,
): boolean => {
  const current = shownImages.get(element) ?? null;

  if (drawing === null) {
    if (current?.url) URL.revokeObjectURL(current.url);
    shownImages.delete(element);
    showSource(element, 'none');
    return true;
  }

  const key = JSON.stringify(drawing);
  if (current?.key === key) return true;
  if (current?.isLoading) return false;

  const shown = current ?? {
    key: null,
    url: null,
    isLoading: false,
  };
  shownImages.set(element, shown);
  shown.key = key;
  shown.isLoading = true;

  const url = URL.createObjectURL(renderBorderImage(drawing));
  const image = new Image();
  image.src = url;

  void image
    .decode()
    .then(() => {
      if (shownImages.get(element) !== shown) {
        URL.revokeObjectURL(url);
        return;
      }
      const previous = shown.url;
      shown.url = url;
      shown.isLoading = false;
      showSource(element, `url("${url}")`);
      if (previous) {
        // The frame on screen may still paint the previous image.
        setTimeout(() => {
          URL.revokeObjectURL(previous);
        }, IMAGE_REVOKE_DELAY_MS);
      }
    })
    .catch((error: unknown) => {
      URL.revokeObjectURL(url);
      shown.isLoading = false;
      console.error('Failed to draw a border image', error);
    });

  return true;
};
