import { describe, expect, it } from 'vitest';
import { RIPPLE_LIGHT, RIPPLE_PEAK } from '../../useBorderFx.constants';
import { addWaveLight } from '../addWaveLight';

describe('addWaveLight', () => {
  it('lights the moving samples, by how far they moved, either way', () => {
    expect(addWaveLight([0, 0, 0], [0, RIPPLE_PEAK / 4, -RIPPLE_PEAK])).toEqual(
      [0, RIPPLE_LIGHT / 2, RIPPLE_LIGHT],
    );
  });

  it('adds to the light already there without passing full brightness', () => {
    expect(addWaveLight([0.2, 0.9], [RIPPLE_PEAK, RIPPLE_PEAK])).toEqual([
      0.2 + RIPPLE_LIGHT,
      1,
    ]);
  });
});
