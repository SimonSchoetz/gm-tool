import { describe, expect, it } from 'vitest';
import {
  RIPPLE_EXIT_SHARE,
  RIPPLE_FULL_SPEED,
  RIPPLE_SLOW_SHARE,
} from '../../useBorderFx.constants';
import { crossingStrength } from '../crossingStrength';

describe('crossingStrength', () => {
  it('grows with the cursor speed, between the slow share and full strength', () => {
    expect(crossingStrength(0, true)).toBeCloseTo(RIPPLE_SLOW_SHARE);
    expect(crossingStrength(RIPPLE_FULL_SPEED / 2, true)).toBeCloseTo(0.5);
    expect(crossingStrength(RIPPLE_FULL_SPEED * 5, true)).toBeCloseTo(1);
  });

  it('is a little weaker on leaving', () => {
    expect(crossingStrength(RIPPLE_FULL_SPEED, false)).toBeCloseTo(
      RIPPLE_EXIT_SHARE,
    );
  });
});
