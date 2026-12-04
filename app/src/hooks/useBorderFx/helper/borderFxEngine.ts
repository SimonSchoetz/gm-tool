// One frame loop and one set of listeners draw the light on every registered border and set the level of every registered icon. The loop runs only while something changes and then stops completely (`.claude/knowledge/tauri.md`, the cost of an idle `requestAnimationFrame` loop).
import { LIGHT_EPSILON, LIGHT_REACH } from '../useBorderFx.constants';
import { addWaveLight } from './addWaveLight';
import { advanceWave } from './advanceWave';
import { buildBorderSvg } from './buildBorderSvg';
import { computeBorderLight } from './computeBorderLight';
import { crossingStrength } from './crossingStrength';
import { displaceSamples } from './displaceSamples';
import {
  distanceToRoundedRect,
  type RoundedRect,
} from './distanceToRoundedRect';
import { easeTowards } from './easeTowards';
import { findCrossings, type PointerMove } from './findCrossings';
import { gapBetweenRects } from './gapBetweenRects';
import { lightBrightness } from './lightBrightness';
import { measureBorderBox, type BorderBox } from './measureBorderBox';
import { parseRgb } from './parseRgb';
import { pickActiveLayer } from './pickActiveLayer';
import { pickHoverSource } from './pickHoverSource';
import { rippleIcon } from './rippleIcon';
import { sampleRing } from './sampleRing';
import type { Wave } from './stepWave';
import { writeBorderImage } from './writeBorderImage';
import { writeIconLevel } from './writeIconLevel';

// How strong the faint light under a hovering cursor is.
const INNER_LIGHT_STRENGTH = 0.04;

type Host = {
  element: HTMLElement;
  // The custom property an icon's level is published in; `null` for an element whose border is drawn.
  levelProperty: string | null;
  // How strongly the cursor lights the element, and how far it has gone over into the glow of a hovered element, 0 to 1.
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
  if (host.levelProperty === null) writeBorderImage(host.element, null);
  else writeIconLevel(host.element, host.levelProperty, 0);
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
  // An icon has no border to give light from, so the innermost hovered element that has one is the source.
  const bordered = new Map(
    Array.from(measured).filter(([, { host }]) => host.levelProperty === null),
  );
  const hovered =
    config.glow && cursor && bordered.size > 0
      ? pickHoverSource(document.elementFromPoint(cursor.x, cursor.y), bordered)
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
      // An icon has no border for a hovered element's light to fall on, so it follows the cursor alone.
      if (!hovered || host.levelProperty !== null) {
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
    if (host.levelProperty !== null) {
      if (config.motion) {
        moves
          .flatMap((move) => findCrossings(move, rect))
          .forEach(({ x, y, isEntering, speed }) => {
            const strength = crossingStrength(speed, isEntering);
            rippleIcon(host.element, { x, y, rect, strength, isEntering });
          });
      }
      writeIconLevel(host.element, host.levelProperty, host.level);
      host.isDrawn = true;
      return;
    }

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
  // A scroll, a resize, a focus change or a transition can move or recolour an element under a still cursor; a transition's end is when its final look can be read.
  [
    'scroll',
    'focusin',
    'focusout',
    'transitionend',
    'transitioncancel',
  ].forEach((type) => {
    document.addEventListener(type, wake, { capture: true, passive: true });
  });
  window.addEventListener('resize', wake);
};

export const configureBorderFx = (next: {
  glow: boolean;
  motion: boolean;
}): void => {
  config = next;
  wake();
};

export const registerBorderFx = (
  element: HTMLElement,
  levelProperty: string | null,
): (() => void) => {
  listen();
  const host = {
    element,
    levelProperty,
    level: 0,
    inside: 0,
    wave: null,
    isDrawn: false,
  };
  hosts.set(element, host);
  // An attribute, not a class, which a changed `className` would drop (`.claude/knowledge/react.md`).
  if (levelProperty === null) element.setAttribute('data-border-fx', '');
  wake();

  return () => {
    release(host);
    hosts.delete(element);
    element.removeAttribute('data-border-fx');
    wake();
  };
};
