import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useBorderFxSync } from '../useBorderFxSync';

const { useSettingSpy, configureSpy } = vi.hoisted(() => ({
  useSettingSpy: vi.fn(),
  configureSpy: vi.fn(),
}));

vi.mock('@/data-access-layer', () => ({ useSetting: useSettingSpy }));
vi.mock('../helper/borderFxEngine', () => ({
  configureBorderFx: configureSpy,
}));

const stored: Record<string, boolean> = {};

const preferReducedMotion = (matches: boolean) => {
  vi.stubGlobal('matchMedia', () => ({
    matches,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
};

const renderSync = () =>
  renderHook(() => {
    useBorderFxSync();
  });

const rootFlags = () => {
  const { borderGlow, borderMotion } = document.documentElement.dataset;
  return { borderGlow, borderMotion };
};

beforeEach(() => {
  vi.resetAllMocks();
  delete stored.borderGlow;
  delete stored.borderMotion;
  useSettingSpy.mockImplementation((key: string) => ({
    value: key in stored ? { enabled: stored[key] } : null,
    update: vi.fn(),
  }));
  preferReducedMotion(false);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('useBorderFxSync', () => {
  it('has glow and motion on for a device that set neither', () => {
    renderSync();

    expect(rootFlags()).toEqual({ borderGlow: 'on', borderMotion: 'on' });
    expect(configureSpy).toHaveBeenLastCalledWith({ glow: true, motion: true });
  });

  it('applies a changed switch at once, each on its own', () => {
    const { rerender } = renderSync();

    stored.borderGlow = false;
    rerender();
    expect(rootFlags()).toEqual({ borderGlow: 'off', borderMotion: 'on' });
    expect(configureSpy).toHaveBeenLastCalledWith({
      glow: false,
      motion: true,
    });

    stored.borderGlow = true;
    stored.borderMotion = false;
    rerender();
    expect(rootFlags()).toEqual({ borderGlow: 'on', borderMotion: 'off' });
  });

  it("stops motion but not the light while the system's Reduce motion is on", () => {
    preferReducedMotion(true);

    renderSync();

    expect(configureSpy).toHaveBeenLastCalledWith({
      glow: true,
      motion: false,
    });
    expect(rootFlags()).toEqual({ borderGlow: 'on', borderMotion: 'off' });
  });
});
