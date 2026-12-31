import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type * as settingsDb from '@db/_settings';
import type { SettingsValueMap } from '@db/_settings';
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
const OLD: Filter = { entity_types: ['pcs'] };
const FIRST: Filter = { entity_types: ['foes'] };
const SECOND: Filter = { entity_types: ['foes', 'npcs'] };

const wait = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });

let stored: Filter;

const useFilter = () => useSetting('encounterAddFilter');

describe('useSetting', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    stored = OLD;
    getSetting.mockReset().mockImplementation(async () => {
      const read = stored;
      await wait(READ_MS);
      return read;
    });
    updateSetting.mockReset().mockImplementation(async (_key, value) => {
      await wait(WRITE_MS);
      stored = value as Filter;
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

    expect(stored).toEqual(FIRST);
    expect(result.current.value).toEqual(SECOND);

    await settle(WRITE_MS + READ_MS);

    expect(stored).toEqual(SECOND);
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

  it('reads the stored value again after a failed write', async () => {
    updateSetting.mockRejectedValue(new Error('disk full'));
    const wrapper = boundedWrapper(createQueryClient());
    const { result } = renderHook(useFilter, { wrapper });
    await settle(READ_MS);

    act(() => {
      result.current.update(FIRST);
    });
    await settle(READ_MS);
    const { result: reopened } = renderHook(useFilter, { wrapper });
    await settle(READ_MS);

    expect(reopened.current.value).toEqual(OLD);
  });
});
