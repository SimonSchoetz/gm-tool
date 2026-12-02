import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useTypingAttributes } from '../useTypingAttributes';

const { useSettingSpy } = vi.hoisted(() => ({ useSettingSpy: vi.fn() }));

vi.mock('@/data-access-layer', () => ({ useSetting: useSettingSpy }));

const storeOff = (offKey: 'autocorrect' | 'autoCapitalization') => {
  useSettingSpy.mockImplementation((key: string) => ({
    value: { enabled: key !== offKey },
    update: vi.fn(),
  }));
};

beforeEach(() => {
  vi.resetAllMocks();
});

describe('useTypingAttributes', () => {
  it('takes the autocorrect attributes from the autocorrect setting', () => {
    storeOff('autocorrect');

    const { result } = renderHook(() => useTypingAttributes());

    expect(result.current).toStrictEqual({
      autoCorrect: 'off',
      spellCheck: false,
    });
  });

  it('takes the capitalization attribute from the auto-capitalization setting', () => {
    storeOff('autoCapitalization');

    const { result } = renderHook(() => useTypingAttributes());

    expect(result.current).toStrictEqual({ autoCapitalize: 'off' });
  });
});
