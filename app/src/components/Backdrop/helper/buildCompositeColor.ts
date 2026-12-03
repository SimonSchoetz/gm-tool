import { Color } from 'pixi.js';
import { getColor } from './getColor';

export const buildCompositeColor = () => {
  const [bgR, bgG, bgB] = new Color(getColor('--color-bg')).toUint8RgbArray();
  const [primaryR, primaryG, primaryB] = new Color(
    getColor('--color-primary'),
  ).toUint8RgbArray();

  const alpha = 0.1;

  const red = Math.round(bgR + primaryR * alpha);
  const green = Math.round(bgG + primaryG * alpha);
  const blue = Math.round(bgB + primaryB * alpha);

  return `rgb(${red}, ${green}, ${blue})`;
};
