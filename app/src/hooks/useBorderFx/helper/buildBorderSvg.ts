import type { BorderBox } from './measureBorderBox';
import type { Rgb } from './parseRgb';
import type { BorderSide, RingSample } from './sampleRing';

const LINE_WIDTH = 2;

type Params = {
  width: number;
  height: number;
  samples: RingSample[];
  light: number[];
  rest: BorderBox['rest'];
  inner: { x: number; y: number; strength: number } | null;
  colors: { primary: Rgb; fg: Rgb };
};

// Matches `--reflection-surround` in `styles/variables/misc-variables.css`.
const IMAGE_OUTSET = 16;
const INNER_LIGHT_RADIUS = 220;
const GLOW_SIZE = 12;
const GLOW_STRENGTH = 0.2;

const BRIGHTNESS_STEPS = 24;

// What `getComputedStyle` reports for `transparent`.
const TRANSPARENT = 'rgba(0, 0, 0, 0)';

const point = ({ x, y }: RingSample) => `${x.toFixed(2)} ${y.toFixed(2)}`;

const openPath = (samples: RingSample[]) => `M${samples.map(point).join('L')}`;

const rgb = (channels: number[]) =>
  `rgb(${channels.map((channel) => Math.round(channel)).join(',')})`;

const restPaths = (samples: RingSample[], rest: Params['rest']) => {
  const start = samples.findIndex(
    (sample, index) => sample.side !== samples.at(index - 1)?.side,
  );
  const ordered = [...samples.slice(start), ...samples.slice(0, start)];
  const runs = ordered.reduce<{ side: BorderSide; run: RingSample[] }[]>(
    (all, sample) => {
      const last = all.at(-1) ?? null;
      if (last?.side === sample.side) last.run.push(sample);
      else all.push({ side: sample.side, run: [sample] });
      return all;
    },
    [],
  );

  return runs
    .map(({ side, run }, index) => ({
      color: rest.colors[side],
      run: [...run, runs[(index + 1) % runs.length].run[0]],
    }))
    .filter(({ color }) => color !== TRANSPARENT)
    .map(
      ({ color, run }) =>
        `<path d="${openPath(run)}" stroke="${color}" stroke-width="${String(rest.width)}"/>`,
    )
    .join('');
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

export const buildBorderSvg = ({
  width,
  height,
  samples,
  light,
  rest,
  inner,
  colors: { primary, fg },
}: Params): string => {
  const imageWidth = width + 2 * IMAGE_OUTSET;
  const imageHeight = height + 2 * IMAGE_OUTSET;
  const outset = String(-IMAGE_OUTSET);
  const lit = pathsByBrightness(samples, light);

  const innerLight = inner
    ? `<radialGradient id="i" gradientUnits="userSpaceOnUse" cx="${inner.x.toFixed(2)}" cy="${inner.y.toFixed(2)}" r="${String(INNER_LIGHT_RADIUS)}"><stop offset="0" stop-color="${rgb(primary)}" stop-opacity="${inner.strength.toFixed(3)}"/><stop offset="1" stop-color="${rgb(primary)}" stop-opacity="0"/></radialGradient><path d="${openPath(samples)}Z" fill="url(#i)"/>`
    : '';

  const glow = lit
    .map(
      ({ d, level }) =>
        `<path d="${d}" stroke="${rgb(primary)}" stroke-width="${String(LINE_WIDTH + GLOW_SIZE * 0.45)}" stroke-opacity="${Math.min(1, level * GLOW_STRENGTH * 1.3).toFixed(3)}"/>`,
    )
    .join('');

  const line = lit
    .map(({ d, level }) => {
      const toForeground = level * level * 0.9;
      const color = rgb(
        primary.map(
          (channel, index) => channel + (fg[index] - channel) * toForeground,
        ),
      );
      return `<path d="${d}" stroke="${color}" stroke-width="${String(LINE_WIDTH)}" stroke-opacity="${level.toFixed(3)}"/>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${String(imageWidth)}" height="${String(imageHeight)}"><g transform="translate(${String(IMAGE_OUTSET)} ${String(IMAGE_OUTSET)})" fill="none" stroke-linejoin="round">${innerLight}${rest.width > 0 ? restPaths(samples, rest) : ''}<filter id="g" filterUnits="userSpaceOnUse" x="${outset}" y="${outset}" width="${String(imageWidth)}" height="${String(imageHeight)}"><feGaussianBlur stdDeviation="${String(GLOW_SIZE / 2.5)}"/></filter><g filter="url(#g)">${glow}</g>${line}</g></svg>`;
};
