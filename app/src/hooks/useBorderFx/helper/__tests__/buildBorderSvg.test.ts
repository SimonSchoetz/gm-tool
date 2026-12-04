import { describe, expect, it } from 'vitest';
import { LINE_WIDTH } from '../../useBorderFx.constants';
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

const pathsOf = (svg: string) =>
  Array.from(
    new DOMParser()
      .parseFromString(svg, 'image/svg+xml')
      .querySelectorAll('path'),
  );

const written = ({ x, y }: RingSample) => `${x.toFixed(2)} ${y.toFixed(2)}`;

describe('buildBorderSvg', () => {
  it('draws nothing for an unlit element without a border of its own', () => {
    expect(pathsOf(buildBorderSvg(unlit))).toEqual([]);
  });

  it('draws each lit stretch on its own, along its samples and as strong as its light', () => {
    const lit = [2, 3, 20, 21];
    const light = samples.map((_, index) => (lit.includes(index) ? 0.5 : 0));

    const line = pathsOf(buildBorderSvg({ ...unlit, light })).filter(
      (path) =>
        path.getAttribute('stroke-width') === String(LINE_WIDTH) &&
        path.getAttribute('stroke-opacity') === '0.500',
    );

    expect(line.map((path) => path.getAttribute('d'))).toEqual([
      `M${written(samples[2])}L${written(samples[3])}M${written(samples[20])}L${written(samples[21])}`,
    ]);
  });
});
