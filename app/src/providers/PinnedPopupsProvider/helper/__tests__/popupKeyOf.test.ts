import { describe, expect, it } from 'vitest';
import type { PopupEntry } from '../../popupEntry';
import { popupKeyOf } from '../popupKeyOf';

const keyAt = (entityId: string, x: number, y: number, zIndex = 1) =>
  popupKeyOf({ entityId, position: { x, y }, zIndex } as PopupEntry);

describe('popupKeyOf', () => {
  it.each([
    ['another entity', keyAt('orc', 10, 20)],
    ['another horizontal position', keyAt('goblin', 11, 20)],
    ['another vertical position', keyAt('goblin', 10, 21)],
  ])('remounts the popup for %s', (_case, key) => {
    expect(key).not.toBe(keyAt('goblin', 10, 20));
  });

  it('keeps the popup mounted when only its stacking order changes', () => {
    expect(keyAt('goblin', 10, 20, 2)).toBe(keyAt('goblin', 10, 20, 1));
  });
});
