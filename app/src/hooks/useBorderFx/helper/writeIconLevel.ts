import { LIGHT_EPSILON } from '../useBorderFx.constants';

export const writeIconLevel = (
  element: HTMLElement,
  property: string,
  level: number,
): void => {
  if (level > LIGHT_EPSILON) {
    element.style.setProperty(property, level.toFixed(3));
  } else {
    element.style.removeProperty(property);
  }
};
