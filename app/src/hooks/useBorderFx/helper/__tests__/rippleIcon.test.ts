import { describe, expect, it, vi } from 'vitest';
import { rippleIcon } from '../rippleIcon';

const rect = { left: 100, top: 100, width: 20, height: 20, radius: 0 };

type Frame = { transform: string; transformOrigin: string };

const wobble = (over: Partial<Parameters<typeof rippleIcon>[1]> = {}) => {
  const element = document.createElement('button');
  const animate = vi.fn();
  element.animate = animate;
  rippleIcon(element, {
    x: 100,
    y: 110,
    rect,
    strength: 1,
    isEntering: true,
    ...over,
  });
  return animate.mock.calls[0][0] as Frame[];
};

const skewOf = ({ transform }: Frame) =>
  Number(/skew[XY]\((-?[\d.]+)deg\)/.exec(transform)?.[1] ?? 0);

const scaleOf = ({ transform }: Frame) =>
  Number(/scale\(([\d.]+)\)/.exec(transform)?.[1] ?? 1);

describe('rippleIcon', () => {
  it('starts and ends at rest and dies down in between, swinging both ways', () => {
    const frames = wobble();
    const swings = frames.slice(1, -1).map(skewOf);

    expect(frames[0].transform).toBe('none');
    expect(frames.at(-1)?.transform).toBe('none');
    expect(swings.map(Math.abs)).toEqual(
      swings.map(Math.abs).toSorted((a, b) => b - a),
    );
    swings.slice(1).forEach((swing, index) => {
      expect(Math.sign(swing)).toBe(-Math.sign(swings[index]));
    });
  });

  it('plays over a stretch of time', () => {
    const element = document.createElement('button');
    const animate = vi.fn();
    element.animate = animate;

    rippleIcon(element, {
      x: 100,
      y: 110,
      rect,
      strength: 1,
      isEntering: true,
    });

    const options = animate.mock.calls[0][1] as { duration: number };
    expect(options.duration).toBeGreaterThan(0);
  });

  it('never grows the icon', () => {
    expect(Math.max(...wobble().map(scaleOf))).toBe(1);
    expect(scaleOf(wobble()[1])).toBeLessThan(1);
  });

  it.each([
    ['left center', 100, 110],
    ['right center', 120, 110],
    ['center top', 110, 100],
    ['center bottom', 110, 120],
  ])('wobbles from the side crossed: %s', (origin, x, y) => {
    expect(wobble({ x, y })[1].transformOrigin).toBe(origin);
  });

  it('swings the other way round from the opposite side and on leaving', () => {
    const fromLeft = skewOf(wobble()[1]);

    expect(Math.sign(skewOf(wobble({ x: 120 })[1]))).toBe(-Math.sign(fromLeft));
    expect(Math.sign(skewOf(wobble({ isEntering: false })[1]))).toBe(
      -Math.sign(fromLeft),
    );
    expect(Math.sign(skewOf(wobble({ x: 110, y: 120 })[1]))).toBe(
      -Math.sign(skewOf(wobble({ x: 110, y: 100 })[1])),
    );
  });

  it('swings and shrinks less for a weaker crossing', () => {
    const weak = wobble({ strength: 0.35 })[1];
    const full = wobble()[1];

    expect(Math.abs(skewOf(weak))).toBeLessThan(Math.abs(skewOf(full)));
    expect(scaleOf(weak)).toBeGreaterThan(scaleOf(full));
  });
});
