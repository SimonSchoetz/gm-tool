import { describe, expect, it } from 'vitest';
import { IMAGE_OUTSET } from '../../useBorderFx.constants';
import { buildBorderSvg } from '../buildBorderSvg';
import { sampleRing, type RingSample } from '../sampleRing';

const samples = sampleRing(100, 40, 10);

const unlit = {
  width: 100,
  height: 40,
  samples,
  light: samples.map(() => 0),
  rest: { width: 0, topLeftColor: 'red', bottomRightColor: 'blue' },
  inner: null,
  colors: {
    primary: [0, 0, 255] as [number, number, number],
    fg: [255, 255, 255] as [number, number, number],
  },
};

const parse = (svg: string) =>
  new DOMParser().parseFromString(svg, 'image/svg+xml');

const pathsOf = (svg: string) =>
  Array.from(parse(svg).querySelectorAll('path'));

const written = ({ x, y }: RingSample) => `${x.toFixed(2)} ${y.toFixed(2)}`;

const closestTo = (x: number, y: number) => {
  const distances = samples.map((sample) =>
    Math.hypot(sample.x - x, sample.y - y),
  );
  return samples[distances.indexOf(Math.min(...distances))];
};

describe('buildBorderSvg', () => {
  it('is larger than the box by the outset on every side, so the ring lies on the box', () => {
    const root = parse(buildBorderSvg(unlit)).documentElement;

    expect(root.getAttribute('width')).toBe(String(100 + 2 * IMAGE_OUTSET));
    expect(root.getAttribute('height')).toBe(String(40 + 2 * IMAGE_OUTSET));
  });

  it('draws nothing for an unlit element without a border of its own', () => {
    expect(pathsOf(buildBorderSvg(unlit))).toEqual([]);
  });

  it('keeps the two colours of the resting border the image replaces, each on its own half', () => {
    const [topLeft, bottomRight] = pathsOf(
      buildBorderSvg({ ...unlit, rest: { ...unlit.rest, width: 1 } }),
    ).map((path) => ({
      color: path.getAttribute('stroke'),
      d: path.getAttribute('d') ?? '',
    }));

    expect(topLeft.color).toBe('red');
    expect(topLeft.d).toContain(written(closestTo(50, 0)));
    expect(topLeft.d).toContain(written(closestTo(0, 20)));
    expect(topLeft.d).not.toContain(written(closestTo(50, 40)));
    expect(bottomRight.color).toBe('blue');
    expect(bottomRight.d).toContain(written(closestTo(50, 40)));
    expect(bottomRight.d).toContain(written(closestTo(100, 20)));
    expect(bottomRight.d).not.toContain(written(closestTo(0, 20)));
  });

  it('draws each lit stretch on its own, along its samples and as strong as its light', () => {
    const lit = [2, 3, 20, 21];
    const light = samples.map((_, index) => (lit.includes(index) ? 0.5 : 0));

    const line = pathsOf(buildBorderSvg({ ...unlit, light })).filter(
      (path) =>
        path.getAttribute('stroke-width') === '2' &&
        path.getAttribute('stroke-opacity') === '0.500',
    );

    expect(line.map((path) => path.getAttribute('d'))).toEqual([
      `M${written(samples[2])}L${written(samples[3])}M${written(samples[20])}L${written(samples[21])}`,
    ]);
  });
});

describe('buildBorderSvg resting border', () => {
  it('leaves no gap where its two halves meet', () => {
    const [first, second] = pathsOf(
      buildBorderSvg({ ...unlit, rest: { ...unlit.rest, width: 1 } }),
    ).map((path) => (path.getAttribute('d') ?? '').slice(1).split('L'));

    expect(first.at(-1)).toBe(second[0]);
    expect(second.at(-1)).toBe(first[0]);
  });
});
