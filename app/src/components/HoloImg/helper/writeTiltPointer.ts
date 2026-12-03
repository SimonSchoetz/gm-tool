// Every value is unitless, so the stylesheets turn it into degrees, percentages or pixels by multiplying, without dividing one length by another.
export const writeTiltPointer = (
  element: HTMLElement,
  clientX: number,
  clientY: number,
) => {
  const { left, top, width, height } = element.getBoundingClientRect();
  const shorterSide = Math.min(width, height);
  const pointer = {
    '--holo-img-cursor-x': ((clientX - left) / width) * 100,
    '--holo-img-cursor-y': ((clientY - top) / height) * 100,
    '--holo-img-ratio-x': width / shorterSide,
    '--holo-img-ratio-y': height / shorterSide,
  };
  Object.entries(pointer).forEach(([property, value]) => {
    element.style.setProperty(property, String(value));
  });
};
