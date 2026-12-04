import { describe, expect, it } from 'vitest';
import { INSIDE_LEVEL } from '../../useBorderFx.constants';
import { computeBorderLight } from '../computeBorderLight';
import { lightBrightness } from '../lightBrightness';
import { sampleRing } from '../sampleRing';
import { roundedRect } from './support/roundedRect';

const samples = sampleRing(
  roundedRect.width,
  roundedRect.height,
  roundedRect.radius,
);

const dark = {
  samples,
  rect: roundedRect,
  cursor: null,
  level: 0,
  inside: 0,
  sources: [],
};

// The index of the sample closest to a point in the box's own coordinates.
const at = (x: number, y: number) => {
  const distances = samples.map((sample) =>
    Math.hypot(sample.x - x, sample.y - y),
  );
  return distances.indexOf(Math.min(...distances));
};

describe('computeBorderLight', () => {
  it('lights the border brightest where it is nearest the cursor, following it along', () => {
    for (const x of [40, 160]) {
      const light = computeBorderLight({
        ...dark,
        cursor: { x: roundedRect.left + x, y: roundedRect.top - 20 },
        level: lightBrightness(20),
      });

      expect(light.indexOf(Math.max(...light))).toBe(at(x, 0));
      expect(light[at(x, 40)]).toBeLessThan(light[at(x, 0)]);
    }
  });

  it('keeps the whole border at the inside level or brighter under a hovering cursor', () => {
    const light = computeBorderLight({
      ...dark,
      cursor: { x: roundedRect.left + 20, y: roundedRect.top + 5 },
      level: 1,
      inside: 1,
    });

    expect(Math.min(...light)).toBeGreaterThanOrEqual(INSIDE_LEVEL);
    expect(light[at(20, 0)]).toBeGreaterThan(light[at(180, 40)]);
  });

  it('lights the stretch facing a hovered element, never brighter than that element', () => {
    const above = { ...roundedRect, top: roundedRect.top - 70 };

    const light = computeBorderLight({
      ...dark,
      sources: [{ rect: above, inside: 1 }],
    });

    expect(light[at(40, 0)]).toBeCloseTo(light[at(160, 0)]);
    expect(light[at(100, 40)]).toBeLessThan(light[at(100, 0)]);
    expect(Math.max(...light)).toBeCloseTo(
      lightBrightness(30) * INSIDE_LEVEL,
      2,
    );
  });

  it('leaves a border dark with neither a cursor light nor a hovered element', () => {
    expect(Math.max(...computeBorderLight(dark))).toBe(0);
  });
});

describe('computeBorderLight while a light fades', () => {
  it('scales the hovered glow with the cursor light that is still building up', () => {
    const light = computeBorderLight({
      ...dark,
      cursor: { x: roundedRect.left + 20, y: roundedRect.top + 5 },
      level: 0.5,
      inside: 1,
    });

    expect(light[at(180, 40)]).toBeCloseTo(INSIDE_LEVEL * 0.5);
  });

  it('gives a neighbour only as much light as the hovered element has taken over', () => {
    const above = { ...roundedRect, top: roundedRect.top - 70 };

    const light = computeBorderLight({
      ...dark,
      sources: [{ rect: above, inside: 0.5 }],
    });

    expect(Math.max(...light)).toBeCloseTo(
      lightBrightness(30) * INSIDE_LEVEL * 0.5,
      2,
    );
  });
});
