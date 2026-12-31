import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type * as settingsDb from '@db/_settings';
import type { SettingsKey, SettingsValueMap } from '@db/_settings';
import { boundedWrapper } from '../../__tests__/support/boundedWrapper';
import {
  renderHookWithQueryClient,
  settle,
} from '../../__tests__/support/renderHookWithQueryClient';
import { createQueryClient } from '../../queryClient';
import { useSetting } from '../useSetting';

type Filter = SettingsValueMap['encounterAddFilter'];

const getSetting = vi.hoisted(() => vi.fn<typeof settingsDb.getSetting>());
const updateSetting = vi.hoisted(() =>
  vi.fn<typeof settingsDb.updateSetting>(),
);

vi.mock('@db/_settings', () => ({ getSetting, updateSetting }));

const READ_MS = 10;
const WRITE_MS = 100;
const SLOW_WRITE_MS = 500;
const OLD: Filter = { entity_types: ['pcs'] };
const FIRST: Filter = { entity_types: ['foes'] };
const SECOND: Filter = { entity_types: ['foes', 'npcs'] };

const wait = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });

let stored: Partial<SettingsValueMap>;

const useFilter = () => useSetting('encounterAddFilter');
const useFilterAndGlow = () => ({
  filter: useSetting('encounterAddFilter'),
  glow: useSetting('borderGlow'),
});

describe('useSetting', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    stored = { encounterAddFilter: OLD, borderGlow: { enabled: true } };
    getSetting.mockReset().mockImplementation(async (key: SettingsKey) => {
      const read = stored[key] ?? null;
      await wait(READ_MS);
      return read;
    });
    updateSetting.mockReset().mockImplementation(async (key, value) => {
      await wait(key === 'borderGlow' ? SLOW_WRITE_MS : WRITE_MS);
      stored = { ...stored, [key]: value };
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('keeps the later of two quick updates on show while both are written, and stores it last', async () => {
    const { result } = renderHookWithQueryClient(useFilter);
    await settle(READ_MS);

    act(() => {
      result.current.update(FIRST);
      result.current.update(SECOND);
    });
    await settle(WRITE_MS + READ_MS * 2);

    expect(stored.encounterAddFilter).toEqual(FIRST);
    expect(result.current.value).toEqual(SECOND);

    await settle(WRITE_MS + READ_MS);

    expect(stored.encounterAddFilter).toEqual(SECOND);
    expect(result.current.value).toEqual(SECOND);
  });

  it('keeps an update made while the setting is still being read', async () => {
    const { result } = renderHookWithQueryClient(useFilter);

    act(() => {
      result.current.update(FIRST);
    });
    await settle(READ_MS * 2);

    expect(result.current.value).toEqual(FIRST);
  });

  it('leaves the running read of another setting alone', async () => {
    const { result } = renderHookWithQueryClient(useFilterAndGlow);

    act(() => {
      result.current.filter.update(FIRST);
    });
    await settle(READ_MS * 2);

    expect(result.current.glow.value).toEqual({ enabled: true });
  });

  it('keeps another setting on its new value while that one is still being written', async () => {
    const { result } = renderHookWithQueryClient(useFilterAndGlow);
    await settle(READ_MS);

    act(() => {
      result.current.glow.update({ enabled: false });
    });
    act(() => {
      result.current.filter.update(SECOND);
    });
    await settle(WRITE_MS + READ_MS * 2);

    expect(result.current.glow.value).toEqual({ enabled: false });
  });

  it('reads the stored value again after a failed write, also while another setting is being written', async () => {
    updateSetting.mockImplementation(async (key) => {
      if (key === 'encounterAddFilter') throw new Error('disk full');
      await wait(SLOW_WRITE_MS);
    });
    const wrapper = boundedWrapper(createQueryClient());
    const { result } = renderHook(useFilterAndGlow, { wrapper });
    await settle(READ_MS);

    act(() => {
      result.current.glow.update({ enabled: false });
      result.current.filter.update(FIRST);
    });
    await settle(READ_MS);
    const { result: reopened } = renderHook(useFilter, { wrapper });
    await settle(READ_MS);

    expect(reopened.current.value).toEqual(OLD);
  });
});
