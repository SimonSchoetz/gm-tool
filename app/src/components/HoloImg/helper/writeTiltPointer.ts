import { TILT_POINTER_PROPERTIES } from '../HoloImg.constants';

// Unitless numbers, since each stylesheet turns a value into degrees, percentages or pixels by multiplying it.
export const writeTiltPointer = (
  element: HTMLElement,
  clientX: number,
  clientY: number,
) => {
  const { left, top, width, height } = element.getBoundingClientRect();
  const shorterSide = Math.min(width, height);
  const pointer = {
    [TILT_POINTER_PROPERTIES.cursorX]: ((clientX - left) / width) * 100,
    [TILT_POINTER_PROPERTIES.cursorY]: ((clientY - top) / height) * 100,
    [TILT_POINTER_PROPERTIES.ratioX]: width / shorterSide,
    [TILT_POINTER_PROPERTIES.ratioY]: height / shorterSide,
  };
  Object.entries(pointer).forEach(([property, value]) => {
    element.style.setProperty(property, String(value));
  });
};
