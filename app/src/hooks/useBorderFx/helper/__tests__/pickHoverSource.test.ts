import { describe, expect, it } from 'vitest';
import { pickHoverSource } from '../pickHoverSource';

const nested = () => {
  const outer = document.createElement('div');
  const inner = document.createElement('div');
  const child = document.createElement('span');
  outer.append(inner);
  inner.append(child);
  return { outer, inner, child };
};

describe('pickHoverSource', () => {
  it('picks the innermost candidate around the hovered node', () => {
    const { outer, inner, child } = nested();

    const picked = pickHoverSource(
      child,
      new Map([
        [outer, 'outer'],
        [inner, 'inner'],
      ]),
    );

    expect(picked).toBe('inner');
  });

  it('picks nothing when no candidate contains the hovered node', () => {
    const { child, inner } = nested();

    expect(pickHoverSource(inner, new Map([[child, 'child']]))).toBeNull();
  });
});
