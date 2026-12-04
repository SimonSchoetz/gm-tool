import { IMAGE_REVOKE_DELAY_MS } from '../useBorderFx.constants';

type ShownImage = {
  svg: string | null;
  url: string | null;
  isLoading: boolean;
};

const shownImages = new WeakMap<HTMLElement, ShownImage>();

// WebKit cross-fades a changed `border-image-source` on an element whose transition covers every property, so a border redrawn each frame would never arrive; the element's other transitions run on.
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

// Shows `svg` as the element's `border-image-source` once it is decoded, or clears it for `null`. One image loads per element at a time: `false` means `svg` was not taken, so the caller has to offer its newest drawing again.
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
      // Cleared while loading: this drawing is stale and is never shown.
      if (shownImages.get(element) !== shown) {
        URL.revokeObjectURL(url);
        return;
      }
      const previous = shown.url;
      shown.url = url;
      shown.isLoading = false;
      showSource(element, `url("${url}")`);
      if (previous) {
        setTimeout(() => {
          URL.revokeObjectURL(previous);
        }, IMAGE_REVOKE_DELAY_MS);
      }
    })
    .catch((error: unknown) => {
      // No component owns this load, so there is no Error Boundary to hand it to; the element keeps what it shows.
      URL.revokeObjectURL(url);
      shown.isLoading = false;
      console.error('Failed to draw a border image', error);
    });

  return true;
};
