import { LINE_WIDTH } from '../useBorderFx.constants';
import type { Rgb } from './parseRgb';
import type { RingSample } from './sampleRing';

type Params = {
  // The element's border box.
  width: number;
  height: number;
  samples: RingSample[];
  // The brightness, 0 to 1, of each sample.
  light: number[];
  // The element's own resting border; a `width` of 0 is an element without one.
  rest: { width: number; topLeftColor: string; bottomRightColor: string };
  // The faint light under the cursor, in box-local coordinates.
  inner: { x: number; y: number; strength: number } | null;
  colors: { primary: Rgb; fg: Rgb };
};

// Matches `--reflection-surround` in `styles/variables/misc-variables.css`.
const IMAGE_OUTSET = 16;
const INNER_LIGHT_RADIUS = 220;
const GLOW_SIZE = 12;
const GLOW_STRENGTH = 0.2;

// Samples of nearly equal brightness share one path.
const BRIGHTNESS_STEPS = 24;

const point = ({ x, y }: RingSample) => `${x.toFixed(2)} ${y.toFixed(2)}`;

const openPath = (samples: RingSample[]) => `M${samples.map(point).join('L')}`;

const rgb = (channels: number[]) =>
  `rgb(${channels.map((channel) => Math.round(channel)).join(',')})`;

const restPaths = (samples: RingSample[], rest: Params['rest']) => {
  const start = samples.findIndex(
    (sample, index) => sample.isTopLeft && !samples.at(index - 1)?.isTopLeft,
  );
  const ordered = [...samples.slice(start), ...samples.slice(0, start)];
  const turn = ordered.findIndex((sample) => !sample.isTopLeft);
  const halves = [
    { color: rest.topLeftColor, run: ordered.slice(0, turn + 1) },
    {
      color: rest.bottomRightColor,
      run: [...ordered.slice(turn), ordered[0]],
    },
  ];

  return halves
    .map(
      ({ color, run }) =>
        `<path d="${openPath(run)}" stroke="${color}" stroke-width="${String(rest.width)}"/>`,
    )
    .join('');
};

// One `d` attribute per brightness step that occurs, joining neighbouring segments into one run.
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

// The SVG of one element's border, `IMAGE_OUTSET` px larger than the box on every side.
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
      // The line turns from the primary colour to the foreground one where it is brightest.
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
