import { renderHook, act } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAnimationSetting } from '../useAnimationSetting';

const { useSettingSpy, updateSpy } = vi.hoisted(() => ({
  useSettingSpy: vi.fn(),
  updateSpy: vi.fn(),
}));

vi.mock('@/data-access-layer', () => ({ useSetting: useSettingSpy }));

const storeValue = (value: { animation_enabled: boolean } | null) => {
  useSettingSpy.mockReturnValue({ value, update: updateSpy });
};

const renderAnimationSetting = () => renderHook(() => useAnimationSetting());

beforeEach(() => {
  vi.resetAllMocks();
});

describe('useAnimationSetting', () => {
  it('reads the background setting', () => {
    storeValue(null);

    renderAnimationSetting();

    expect(useSettingSpy).toHaveBeenCalledWith('background');
  });

  it('is on, with no stored value, before the setting is read', () => {
    storeValue(null);

    const { result } = renderAnimationSetting();

    expect(result.current).toMatchObject({
      storedValue: null,
      isEnabled: true,
    });
  });

  it('is off when the stored value says off', () => {
    storeValue({ animation_enabled: false });

    const { result } = renderAnimationSetting();

    expect(result.current).toMatchObject({
      storedValue: false,
      isEnabled: false,
    });
  });

  it('turns a setting that is on by default off', () => {
    storeValue(null);
    const { result } = renderAnimationSetting();

    act(() => {
      result.current.toggle();
    });

    expect(updateSpy).toHaveBeenCalledWith({ animation_enabled: false });
  });

  it('turns a setting that is off back on', () => {
    storeValue({ animation_enabled: false });
    const { result } = renderAnimationSetting();

    act(() => {
      result.current.toggle();
    });

    expect(updateSpy).toHaveBeenCalledWith({ animation_enabled: true });
  });
});
