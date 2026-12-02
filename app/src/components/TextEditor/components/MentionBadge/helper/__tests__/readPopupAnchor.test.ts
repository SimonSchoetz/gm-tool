import { describe, expect, it } from 'vitest';
import { readPopupAnchor } from '../readPopupAnchor';

const badgeAt = (top: number): HTMLElement => {
  const badge = document.createElement('span');
  badge.getBoundingClientRect = () =>
    ({ top, bottom: top + 20, left: 150, right: 200 }) as DOMRect;
  return badge;
};

describe('readPopupAnchor', () => {
  it('opens below a badge in the upper half of the window, from the badge’s lower left corner', () => {
    expect(readPopupAnchor(badgeAt(100))).toEqual({
      position: { x: 150, y: 120 },
      placement: 'below',
    });
  });

  it('opens above a badge in the lower half of the window, from the badge’s upper left corner', () => {
    const top = window.innerHeight / 2 + 1;

    expect(readPopupAnchor(badgeAt(top))).toEqual({
      position: { x: 150, y: top },
      placement: 'above',
    });
  });

  it('opens below a badge whose top is exactly at the middle of the window', () => {
    expect(readPopupAnchor(badgeAt(window.innerHeight / 2)).placement).toBe(
      'below',
    );
  });
});
