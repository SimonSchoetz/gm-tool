import { GLOW_SIZE } from '../useBorderFx.constants';
import type { BorderBox } from './measureBorderBox';
import type { RingSample } from './sampleRing';

type Stroke = { d: string; color: string; width: number; opacity: number };

export type BorderDrawing = {
  width: number;
  height: number;
  innerLight: {
    d: string;
    x: number;
    y: number;
    color: string;
    opacity: number;
  } | null;
  rest: Stroke[];
  glow: Stroke[];
  line: Stroke[];
};

const LINE_WIDTH = 2;

type Params = {
  width: number;
  height: number;
  samples: RingSample[];
  light: number[];
  rest: BorderBox['rest'];
  inner: { x: number; y: number; strength: number } | null;
  colors: { lightColor: string; fg: string };
};

const GLOW_STRENGTH = 0.2;

const BRIGHTNESS_STEPS = 24;

const point = ({ x, y }: RingSample) => `${x.toFixed(2)} ${y.toFixed(2)}`;

const openPath = (samples: RingSample[]) => `M${samples.map(point).join('L')}`;

const isTopLeft = ({ side }: RingSample) => side === 'top' || side === 'left';

const restPaths = (samples: RingSample[], rest: Params['rest']): Stroke[] => {
  const start = samples.findIndex(
    (sample, index) =>
      isTopLeft(sample) && !isTopLeft(samples.at(index - 1) ?? sample),
  );
  const ordered = [...samples.slice(start), ...samples.slice(0, start)];
  const turn = ordered.findIndex((sample) => !isTopLeft(sample));
  const halves = [
    { color: rest.topLeftColor, run: ordered.slice(0, turn + 1) },
    {
      color: rest.bottomRightColor,
      run: [...ordered.slice(turn), ordered[0]],
    },
  ];

  return halves.map(({ color, run }) => ({
    d: openPath(run),
    color,
    width: rest.width,
    opacity: 1,
  }));
};

const pathsByBrightness = (samples: RingSample[], light: number[]) => {
  const paths = new Map<number, string>();
  let previous = 0;
  samples.forEach((sample, index) => {
    const next = (index + 1) % samples.length;
    const step = Math.round(
      ((light[index] + light[next]) / 2) * BRIGHTNESS_STEPS,
    );
    if (step > 0) {
      const lead = step === previous ? '' : `M${point(sample)}`;
      paths.set(
        step,
        `${paths.get(step) ?? ''}${lead}L${point(samples[next])}`,
      );
    }
    previous = step;
  });
  return [...paths].map(([step, d]) => ({ d, level: step / BRIGHTNESS_STEPS }));
};

export const buildBorderDrawing = ({
  width,
  height,
  samples,
  light,
  rest,
  inner,
  colors: { lightColor, fg },
}: Params): BorderDrawing => {
  const lit = pathsByBrightness(samples, light);

  return {
    width,
    height,
    innerLight: inner && {
      d: `${openPath(samples)}Z`,
      x: inner.x,
      y: inner.y,
      color: lightColor,
      opacity: inner.strength,
    },
    rest: rest.width > 0 ? restPaths(samples, rest) : [],
    glow: lit.map(({ d, level }) => ({
      d,
      color: lightColor,
      width: LINE_WIDTH + GLOW_SIZE * 0.45,
      opacity: Math.min(1, level * GLOW_STRENGTH * 1.3),
    })),
    line: lit.map(({ d, level }) => ({
      d,
      color: `color-mix(in srgb, ${fg} ${(level * level * 90).toFixed(1)}%, ${lightColor})`,
      width: LINE_WIDTH,
      opacity: level,
    })),
  };
};
