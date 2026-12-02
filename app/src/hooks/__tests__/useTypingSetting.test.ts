import { renderHook, act } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useTypingSetting } from '../useTypingSetting';

const { useSettingSpy, updateSpy } = vi.hoisted(() => ({
  useSettingSpy: vi.fn(),
  updateSpy: vi.fn(),
}));

vi.mock('@/data-access-layer', () => ({ useSetting: useSettingSpy }));

const storeValue = (value: { enabled: boolean } | null) => {
  useSettingSpy.mockReturnValue({ value, update: updateSpy });
};

const renderTypingSetting = () =>
  renderHook(() => useTypingSetting('autocorrect'));

beforeEach(() => {
  vi.resetAllMocks();
});

describe('useTypingSetting', () => {
  it('reads the setting stored under the key it is given', () => {
    storeValue(null);

    renderHook(() => useTypingSetting('autoCapitalization'));

    expect(useSettingSpy).toHaveBeenCalledWith('autoCapitalization');
  });

  it('is on for a device that never set it', () => {
    storeValue(null);

    const { result } = renderTypingSetting();

    expect(result.current.isEnabled).toBe(true);
  });

  it('is off when the stored value says off', () => {
    storeValue({ enabled: false });

    const { result } = renderTypingSetting();

    expect(result.current.isEnabled).toBe(false);
  });

  it('turns a setting that is on by default off', () => {
    storeValue(null);
    const { result } = renderTypingSetting();

    act(() => {
      result.current.toggle();
    });

    expect(updateSpy).toHaveBeenCalledWith({ enabled: false });
  });

  it('turns a setting that is off back on', () => {
    storeValue({ enabled: false });
    const { result } = renderTypingSetting();

    act(() => {
      result.current.toggle();
    });

    expect(updateSpy).toHaveBeenCalledWith({ enabled: true });
  });
});
