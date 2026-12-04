import { describe, expect, it } from 'vitest';
import { displaceSamples } from '../displaceSamples';

const top = { x: 10, y: 0, nx: 0, ny: -1, isTopLeft: true };
const right = { x: 20, y: 5, nx: 1, ny: 0, isTopLeft: false };

describe('displaceSamples', () => {
  it('moves each sample along its own normal, outward for a positive value', () => {
    expect(displaceSamples([top, right], [3, -2])).toEqual([
      { ...top, y: -3 },
      { ...right, x: 18 },
    ]);
  });
});
