import { INSIDE_LEVEL, LIGHT_EPSILON } from '../useBorderFx.constants';
import {
  distanceToRoundedRect,
  type RoundedRect,
} from './distanceToRoundedRect';
import { lightAlongBorder } from './lightAlongBorder';
import { lightBrightness } from './lightBrightness';
import type { RingSample } from './sampleRing';

type Params = {
  samples: RingSample[];
  rect: RoundedRect;
  cursor: { x: number; y: number } | null;
  // How strongly the cursor lights this border, 0 to 1.
  level: number;
  // How far the border has gone over into the glow of a hovered element, 0 to 1.
  inside: number;
  // Hovered elements that light this one, each with its own `inside`.
  sources: { rect: RoundedRect; inside: number }[];
};

// The brightness, 0 to 1, of each sample of one element's border.
export const computeBorderLight = ({
  samples,
  rect,
  cursor,
  level,
  inside,
  sources,
}: Params): number[] => {
  const light = samples.map(() => 0);
  const points = samples.map((sample) => ({
    x: rect.left + sample.x,
    y: rect.top + sample.y,
  }));

  if (cursor && level > LIGHT_EPSILON) {
    const nearest = Math.abs(distanceToRoundedRect(cursor.x, cursor.y, rect));
    points.forEach((point, index) => {
      const distance = Math.hypot(point.x - cursor.x, point.y - cursor.y);
      light[index] = Math.min(
        1,
        Math.max(
          lightAlongBorder(distance, nearest, level),
          INSIDE_LEVEL * inside * level,
        ),
      );
    });
  }

  sources.forEach((source) => {
    // A hovered element's light starts at its outline, so the stretch facing it lights rather than one spot.
    const distances = points.map((point) =>
      Math.abs(distanceToRoundedRect(point.x, point.y, source.rect)),
    );
    const nearest = Math.min(...distances);
    const brightness = lightBrightness(nearest) * source.inside * INSIDE_LEVEL;
    distances.forEach((distance, index) => {
      light[index] = Math.max(
        light[index],
        lightAlongBorder(distance, nearest, brightness),
      );
    });
  });

  return light;
};
