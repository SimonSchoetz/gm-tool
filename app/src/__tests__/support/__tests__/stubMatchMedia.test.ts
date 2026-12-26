import { describe, expect, it } from 'vitest';
import { stubMatchMedia } from '../stubMatchMedia';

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
