type ShownImage = {
  svg: string | null;
  url: string | null;
  // Held so the image behind the shown URL stays alive.
  image: HTMLImageElement | null;
  isLoading: boolean;
};

// How long a replaced URL stays valid, so the frame that still shows it can paint.
const REVOKE_DELAY_MS = 100;

const shownImages = new WeakMap<HTMLElement, ShownImage>();

// Shows `svg` as the element's `border-image-source` once it is decoded, or clears it for `null`. One image loads per element at a time: `false` means `svg` was not taken, so the caller has to offer its newest drawing again.
export const writeBorderImage = (
  element: HTMLElement,
  svg: string | null,
): boolean => {
  const current = shownImages.get(element) ?? null;

  if (svg === null) {
    if (current?.url) URL.revokeObjectURL(current.url);
    shownImages.delete(element);
    element.style.borderImageSource = 'none';
    return true;
  }

  if (current?.svg === svg) return true;
  if (current?.isLoading) return false;

  const shown = current ?? {
    svg: null,
    url: null,
    image: null,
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
      shown.image = image;
      shown.isLoading = false;
      element.style.borderImageSource = `url("${url}")`;
      if (previous) {
        setTimeout(() => {
          URL.revokeObjectURL(previous);
        }, REVOKE_DELAY_MS);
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
