import { describe, expect, it } from 'vitest';
import { getEnableButtonName } from '../getEnableButtonName';

describe('getEnableButtonName', () => {
  it.each([
    [true, 'Background Animation: Enabled'],
    [false, 'Background Animation: Disabled'],
  ])('names the setting before its state (enabled: %s)', (isEnabled, name) => {
    expect(getEnableButtonName('Background Animation', isEnabled)).toBe(name);
  });
});
