import { describe, expect, it } from 'vitest';
import { LIGHT_FALLOFF, LIGHT_REACH } from '../../useBorderFx.constants';
import { lightBrightness } from '../lightBrightness';

describe('lightBrightness', () => {
  it('gives nothing at the reach and beyond it', () => {
    expect(lightBrightness(LIGHT_REACH)).toBe(0);
    expect(lightBrightness(LIGHT_REACH + 50)).toBe(0);
  });

  it('is full on the border and anywhere inside it', () => {
    expect(lightBrightness(0)).toBe(1);
    expect(lightBrightness(-30)).toBe(1);
  });

  it('falls off along the curve in between', () => {
    expect(lightBrightness(LIGHT_REACH / 2)).toBeCloseTo(0.5 ** LIGHT_FALLOFF);
  });
});
