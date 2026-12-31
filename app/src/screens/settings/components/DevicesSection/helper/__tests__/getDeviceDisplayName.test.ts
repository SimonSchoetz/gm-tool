import { describe, expect, it } from 'vitest';
import { getDeviceDisplayName } from '../getDeviceDisplayName';

describe('getDeviceDisplayName', () => {
  it('gives a named device its name', () => {
    expect(getDeviceDisplayName('Laptop', 'abcdefghij')).toBe('Laptop');
  });

  it.each([null, ''])('gives a device named %j its short id', (name) => {
    expect(getDeviceDisplayName(name, 'abcdefghij')).toBe('abcdefgh');
  });
});
