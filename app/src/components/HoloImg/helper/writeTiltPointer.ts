// Writes the pointer's position over the element as percentages of its sides, and each side as a multiple of the shorter one, all unitless.
export const writeTiltPointer = (
  element: HTMLElement,
  clientX: number,
  clientY: number,
) => {
  const { left, top, width, height } = element.getBoundingClientRect();
  const shorterSide = Math.min(width, height);
  const pointer = {
    '--tilt-fx-cursor-x': ((clientX - left) / width) * 100,
    '--tilt-fx-cursor-y': ((clientY - top) / height) * 100,
    '--tilt-fx-ratio-x': width / shorterSide,
    '--tilt-fx-ratio-y': height / shorterSide,
  };
  Object.entries(pointer).forEach(([property, value]) => {
    element.style.setProperty(property, String(value));
  });
};
