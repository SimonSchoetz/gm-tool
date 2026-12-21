import { LIGHT_EPSILON, LIGHT_REACH } from '../useBorderFx.constants';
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
import type { PointerMove } from './findCrossings';
import { gapBetweenRects } from './gapBetweenRects';
import { lightBrightness } from './lightBrightness';
import { limitToBottomUntilActive } from './limitToBottomUntilActive';
import { measureBorderBox, type BorderBox } from './measureBorderBox';
import { parseRgb } from './parseRgb';
import { pickActiveLayer } from './pickActiveLayer';
import { pickInnermostCandidate } from './pickInnermostCandidate';
import { sampleRing } from './sampleRing';
import type { Wave } from './stepWave';
import { writeBorderImage } from './writeBorderImage';

const INNER_LIGHT_STRENGTH = 0.04;

export type BorderFxLook = 'full' | 'bottom-until-active';

type Host = {
  element: HTMLElement;
  look: BorderFxLook;
  level: number;
  hoverLevel: number;
  focusLevel: number;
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

// Every layout read of the frame: one after a write would force another layout.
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
    lightColor: parseRgb(rootStyle.getPropertyValue('--color-primary')),
    fg: parseRgb(rootStyle.getPropertyValue('--color-fg')),
  };
  const hovered =
    config.glow && cursor && measured.size > 0
      ? pickInnermostCandidate(
          document.elementFromPoint(cursor.x, cursor.y),
          measured,
        )
      : null;
  const active = document.activeElement;
  // `:read-write` is a field being typed in, never a focused button or a read-only field.
  const focused =
    config.glow && active?.matches(':read-write')
      ? pickInnermostCandidate(active, measured)
      : null;

  return { measured, unmeasured, colors, hovered, focused };
};

const drawFrame = (seconds: number): boolean => {
  const { measured, unmeasured, colors, hovered, focused } = measureHosts();
  const moves = pendingMoves;
  pendingMoves = [];
  let isUnsettled = false;

  unmeasured.forEach((host) => {
    host.level = 0;
    host.hoverLevel = 0;
    host.focusLevel = 0;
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
    const hoverLevel = entry === hovered ? 1 : 0;
    const focusLevel = entry === focused ? 1 : 0;
    host.level = easeTowards(host.level, level, seconds);
    host.hoverLevel = easeTowards(host.hoverLevel, hoverLevel, seconds);
    host.focusLevel = easeTowards(host.focusLevel, focusLevel, seconds);
    isUnsettled ||=
      host.level !== level ||
      host.hoverLevel !== hoverLevel ||
      host.focusLevel !== focusLevel;
  });

  const sources: { host: Host; rect: RoundedRect; hoverLevel: number }[] =
    Array.from(measured.values())
      // Not the focus: a focused field is no light source for its neighbours.
      .filter(({ host }) => host.hoverLevel > LIGHT_EPSILON)
      .map(({ host, rect }) => ({ host, rect, hoverLevel: host.hoverLevel }));

  measured.forEach(({ host, rect, rest, lightColorOverride }) => {
    host.wave = config.motion
      ? advanceWave({ wave: host.wave, rect, moves, seconds })
      : null;
    isUnsettled ||= host.wave !== null;

    const reaching = sources.filter(
      (source) =>
        source.host !== host &&
        gapBetweenRects(source.rect, rect) < LIGHT_REACH,
    );
    const activeLevel = Math.max(host.hoverLevel, host.focusLevel);
    const isLit =
      host.level > LIGHT_EPSILON ||
      activeLevel > LIGHT_EPSILON ||
      reaching.length > 0;
    if (!isLit && !host.wave) {
      release(host);
      return;
    }

    const resting = sampleRing(rect.width, rect.height, rect.radii, host.wave);
    const samples = host.wave
      ? displaceSamples(resting, host.wave.displacements)
      : resting;
    const steady = computeBorderLight({
      samples,
      rect,
      cursor,
      level: host.level,
      activeLevel: Math.max(host.hoverLevel * host.level, host.focusLevel),
      sources: reaching,
    });
    const rippled =
      host.wave && config.glow
        ? addWaveLight(steady, host.wave.displacements)
        : steady;
    const light =
      host.look === 'bottom-until-active'
        ? limitToBottomUntilActive(rippled, samples, activeLevel)
        : rippled;
    const inner =
      cursor && host.hoverLevel > LIGHT_EPSILON
        ? {
            x: cursor.x - rect.left,
            y: cursor.y - rect.top,
            strength: INNER_LIGHT_STRENGTH * host.hoverLevel,
          }
        : null;
    const svg = buildBorderSvg({
      width: rect.width,
      height: rect.height,
      samples,
      light,
      rest,
      inner,
      colors: lightColorOverride
        ? { ...colors, lightColor: parseRgb(lightColorOverride) }
        : colors,
    });
    host.isDrawn = true;
    const isTaken = writeBorderImage(host.element, svg);
    isUnsettled ||= !isTaken;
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
  const movingOrRecolouringEvents = [
    'scroll',
    'focusin',
    'focusout',
    'transitionend',
    'transitioncancel',
  ];
  movingOrRecolouringEvents.forEach((type) => {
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
  look: BorderFxLook,
): (() => void) => {
  listen();
  const host = {
    element,
    look,
    level: 0,
    hoverLevel: 0,
    focusLevel: 0,
    wave: null,
    isDrawn: false,
  };
  hosts.set(element, host);
  // Not a class: React drops it when `className` changes.
  element.setAttribute('data-border-fx', '');
  wake();

  return () => {
    release(host);
    hosts.delete(element);
    element.removeAttribute('data-border-fx');
    wake();
  };
};
