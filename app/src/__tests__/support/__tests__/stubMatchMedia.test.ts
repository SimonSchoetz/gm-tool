import { afterEach, describe, expect, it, vi } from 'vitest';
import { stubMatchMedia } from '../stubMatchMedia';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('stubMatchMedia', () => {
  it('answers every query with the latest value given', () => {
    stubMatchMedia(true);
    expect(window.matchMedia('(prefers-reduced-motion: reduce)').matches).toBe(
      true,
    );

    stubMatchMedia(false);
    expect(window.matchMedia('(prefers-reduced-motion: reduce)').matches).toBe(
      false,
    );
  });
});
