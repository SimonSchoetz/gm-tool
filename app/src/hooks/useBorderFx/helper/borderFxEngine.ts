// One frame loop and one set of listeners draw the light on every registered element. The loop runs only while something changes and then stops completely (`.claude/knowledge/tauri.md`, the cost of an idle `requestAnimationFrame` loop).
import {
  INNER_LIGHT_STRENGTH,
  LIGHT_EPSILON,
  LIGHT_REACH,
} from '../useBorderFx.constants';
import { addWaveLight } from './addWaveLight';
import { advanceWave } from './advanceWave';
import { buildBorderSvg } from './buildBorderSvg';
import { computeBorderLight } from './computeBorderLight';
import { displaceSamples } from './displaceSamples';
import {
  distanceToRoundedRect,
  type RoundedRect,
} from './distanceToRoundedRect';
import { easeTowards } from './easeTowards';
import type { PointerMove } from './findCrossing';
import { gapBetweenRects } from './gapBetweenRects';
import { lightBrightness } from './lightBrightness';
import { measureBorderBox, type BorderBox } from './measureBorderBox';
import { parseRgb } from './parseRgb';
import { pickActiveLayer } from './pickActiveLayer';
import { pickHoverSource } from './pickHoverSource';
import { sampleRing } from './sampleRing';
import type { Wave } from './stepWave';
import { writeBorderImage } from './writeBorderImage';

type Host = {
  element: HTMLElement;
  // How strongly the cursor lights the border, and how far it has gone over into the glow of a hovered element, 0 to 1.
  level: number;
  inside: number;
  // The ripple running on the border, `null` while it is at rest.
  wave: Wave | null;
  isDrawn: boolean;
};

type MeasuredHost = BorderBox & { host: Host };

const hosts = new Map<Element, Host>();
let config = { glow: true, motion: true };
let cursor: { x: number; y: number } | null = null;
let previousPointer: { x: number; y: number; time: number } | null = null;
let pendingMoves: PointerMove[] = [];
let frameId: number | null = null;
let previousFrameTime: number | null = null;
let isListening = false;

const release = (host: Host) => {
  if (!host.isDrawn) return;
  writeBorderImage(host.element, null);
  host.isDrawn = false;
};

// Every read of the DOM happens here, before the first write of the frame.
const measureHosts = () => {
  const layer = pickActiveLayer(document);
  const measured = new Map<Element, MeasuredHost>();
  const unmeasured: Host[] = [];

  hosts.forEach((host) => {
    const box =
      !layer || layer.contains(host.element)
        ? measureBorderBox(host.element)
        : null;
    if (box) measured.set(host.element, { ...box, host });
    else unmeasured.push(host);
  });

  const rootStyle = getComputedStyle(document.documentElement);
  const colors = {
    primary: parseRgb(rootStyle.getPropertyValue('--color-primary')),
    fg: parseRgb(rootStyle.getPropertyValue('--color-fg')),
  };
  const hovered =
    config.glow && cursor && measured.size > 0
      ? pickHoverSource(document.elementFromPoint(cursor.x, cursor.y), measured)
      : null;

  return { measured, unmeasured, colors, hovered };
};

const drawFrame = (seconds: number): boolean => {
  const { measured, unmeasured, colors, hovered } = measureHosts();
  const moves = pendingMoves;
  pendingMoves = [];
  let isUnsettled = false;

  unmeasured.forEach((host) => {
    host.level = 0;
    host.inside = 0;
    host.wave = null;
    release(host);
  });

  measured.forEach((entry) => {
    const { host, rect } = entry;
    let level = 0;
    if (config.glow && cursor) {
      if (!hovered) {
        level = lightBrightness(
          distanceToRoundedRect(cursor.x, cursor.y, rect),
        );
      } else if (entry === hovered) {
        level = 1;
      }
    }
    const inside = entry === hovered ? 1 : 0;
    host.level = easeTowards(host.level, level, seconds);
    host.inside = easeTowards(host.inside, inside, seconds);
    isUnsettled ||= host.level !== level || host.inside !== inside;
  });

  const sources: { host: Host; rect: RoundedRect; inside: number }[] =
    Array.from(measured.values())
      .filter(({ host }) => host.inside > LIGHT_EPSILON)
      .map(({ host, rect }) => ({ host, rect, inside: host.inside }));

  measured.forEach(({ host, rect, rest }) => {
    host.wave = config.motion
      ? advanceWave({ wave: host.wave, rect, moves, seconds })
      : null;
    isUnsettled ||= host.wave !== null;

    const reaching = sources.filter(
      (source) =>
        source.host !== host &&
        gapBetweenRects(source.rect, rect) < LIGHT_REACH,
    );
    const isLit =
      host.level > LIGHT_EPSILON ||
      host.inside > LIGHT_EPSILON ||
      reaching.length > 0;
    if (!isLit && !host.wave) {
      release(host);
      return;
    }

    const resting = sampleRing(rect.width, rect.height, rect.radius);
    const samples = host.wave ? displaceSamples(resting, host.wave.u) : resting;
    const steady = computeBorderLight({
      samples,
      rect,
      cursor,
      level: host.level,
      inside: host.inside,
      sources: reaching,
    });
    const light =
      host.wave && config.glow ? addWaveLight(steady, host.wave.u) : steady;
    const inner =
      cursor && host.inside > LIGHT_EPSILON
        ? {
            x: cursor.x - rect.left,
            y: cursor.y - rect.top,
            strength: INNER_LIGHT_STRENGTH * host.inside,
          }
        : null;
    const svg = buildBorderSvg({
      width: rect.width,
      height: rect.height,
      samples,
      light,
      rest,
      inner,
      colors,
    });
    host.isDrawn = true;
    // An element still loading its previous image takes this drawing in a later frame.
    isUnsettled = !writeBorderImage(host.element, svg) || isUnsettled;
  });

  return isUnsettled;
};

const onFrame = (time: number) => {
  frameId = null;
  const seconds =
    previousFrameTime === null
      ? 1 / 60
      : Math.min(0.033, Math.max(0.001, (time - previousFrameTime) / 1000));
  if (drawFrame(seconds)) {
    previousFrameTime = time;
    wake();
  } else {
    previousFrameTime = null;
  }
};

const wake = () => {
  frameId ??= requestAnimationFrame(onFrame);
};

const onPointerMove = (event: PointerEvent) => {
  cursor = { x: event.clientX, y: event.clientY };
  if (previousPointer) {
    pendingMoves.push({
      from: previousPointer,
      to: cursor,
      milliseconds: event.timeStamp - previousPointer.time,
    });
  }
  previousPointer = { ...cursor, time: event.timeStamp };
  wake();
};

const onPointerLeave = () => {
  cursor = null;
  previousPointer = null;
  wake();
};

const listen = () => {
  if (isListening) return;
  isListening = true;
  document.addEventListener('pointermove', onPointerMove, { passive: true });
  document.documentElement.addEventListener('mouseleave', onPointerLeave);
  // A scroll or a resize moves elements under a still cursor.
  document.addEventListener('scroll', wake, { capture: true, passive: true });
  window.addEventListener('resize', wake);
};

export const configureBorderFx = (next: {
  glow: boolean;
  motion: boolean;
}): void => {
  config = next;
  wake();
};

export const registerBorderFx = (element: HTMLElement): (() => void) => {
  listen();
  const host = { element, level: 0, inside: 0, wave: null, isDrawn: false };
  hosts.set(element, host);
  // An attribute, not a class, which a changed `className` would drop (`.claude/knowledge/react.md`).
  element.setAttribute('data-border-fx', '');
  wake();

  return () => {
    release(host);
    hosts.delete(element);
    element.removeAttribute('data-border-fx');
    wake();
  };
};
