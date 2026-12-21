import { renderHook, act } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useBorderEffectSetting } from '../useBorderEffectSetting';

const { useSettingSpy, updateSpy } = vi.hoisted(() => ({
  useSettingSpy: vi.fn(),
  updateSpy: vi.fn(),
}));

vi.mock('@/data-access-layer', () => ({ useSetting: useSettingSpy }));

const renderGlowSetting = (stored: { enabled: boolean } | null) => {
  useSettingSpy.mockReturnValue({ value: stored, update: updateSpy });
  return renderHook(() => useBorderEffectSetting('borderGlow'));
};

beforeEach(() => {
  vi.resetAllMocks();
});

describe('useBorderEffectSetting', () => {
  it('reads the setting stored under the key it is given', () => {
    useSettingSpy.mockReturnValue({ value: null, update: updateSpy });

    renderHook(() => useBorderEffectSetting('borderMotion'));

    expect(useSettingSpy).toHaveBeenCalledWith('borderMotion');
  });

  it('is on for a device that never set it', () => {
    const { result } = renderGlowSetting(null);

    expect(result.current.isEnabled).toBe(true);
  });

  it('is off when the stored value says off', () => {
    const { result } = renderGlowSetting({ enabled: false });

    expect(result.current.isEnabled).toBe(false);
  });

  it('turns a setting that is on by default off', () => {
    const { result } = renderGlowSetting(null);

    act(() => {
      result.current.toggle();
    });

    expect(updateSpy).toHaveBeenCalledWith({ enabled: false });
  });

  it('turns a setting that is off back on', () => {
    const { result } = renderGlowSetting({ enabled: false });

    act(() => {
      result.current.toggle();
    });

    expect(updateSpy).toHaveBeenCalledWith({ enabled: true });
  });
});
