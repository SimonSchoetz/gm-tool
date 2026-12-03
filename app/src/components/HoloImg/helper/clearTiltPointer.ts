import { NEUTRAL_TILT_POINTER } from '../HoloImg.constants';

export const clearTiltPointer = (element: HTMLElement) => {
  Object.entries(NEUTRAL_TILT_POINTER).forEach(([property, value]) => {
    element.style.setProperty(property, value);
  });
};
