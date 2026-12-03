export const TILT_POINTER_PROPERTIES = {
  cursorX: '--holo-img-cursor-x',
  cursorY: '--holo-img-cursor-y',
  ratioX: '--holo-img-ratio-x',
  ratioY: '--holo-img-ratio-y',
} as const;

// The pointer of an image nothing hovers: in its middle, over a square.
export const NEUTRAL_TILT_POINTER = {
  [TILT_POINTER_PROPERTIES.cursorX]: '50',
  [TILT_POINTER_PROPERTIES.cursorY]: '50',
  [TILT_POINTER_PROPERTIES.ratioX]: '1',
  [TILT_POINTER_PROPERTIES.ratioY]: '1',
};
