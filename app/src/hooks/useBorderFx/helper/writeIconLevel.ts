import { LIGHT_EPSILON } from '../useBorderFx.constants';

// Publishes how near the cursor is, 0 to 1, in the icon's own custom property, which its stylesheet mixes the colour from.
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
