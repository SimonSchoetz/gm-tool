import { IMAGE_REVOKE_DELAY_MS } from '../useBorderFx.constants';

type ShownImage = {
  svg: string | null;
  url: string | null;
  isLoading: boolean;
};

const shownImages = new WeakMap<HTMLElement, ShownImage>();

// WebKit cross-fades a changed `border-image-source` under a transition of all properties, so a border redrawn each frame would never arrive.
const showSource = (element: HTMLElement, source: string) => {
  element.style.borderImageSource = source;
  for (const animation of element.getAnimations()) {
    if (
      'transitionProperty' in animation &&
      animation.transitionProperty === 'border-image-source'
    ) {
      animation.finish();
    }
  }
};

export const writeBorderImage = (
  element: HTMLElement,
  svg: string | null,
): boolean => {
  const current = shownImages.get(element) ?? null;

  if (svg === null) {
    if (current?.url) URL.revokeObjectURL(current.url);
    shownImages.delete(element);
    showSource(element, 'none');
    return true;
  }

  if (current?.svg === svg) return true;
  if (current?.isLoading) return false;

  const shown = current ?? {
    svg: null,
    url: null,
    isLoading: false,
  };
  shownImages.set(element, shown);
  shown.svg = svg;
  shown.isLoading = true;

  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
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
