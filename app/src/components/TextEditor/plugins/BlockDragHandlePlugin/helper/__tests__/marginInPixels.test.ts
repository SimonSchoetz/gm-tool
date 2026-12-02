import { describe, expect, it } from 'vitest';
import { marginInPixels } from '../marginInPixels';

describe('marginInPixels', () => {
  it('reads a computed length as its number of pixels', () => {
    expect(marginInPixels('12.5px')).toBe(12.5);
  });

  it.each(['auto', ''])(
    'reads a margin that is no length (%o) as 0',
    (value) => {
      expect(marginInPixels(value)).toBe(0);
    },
  );
});
