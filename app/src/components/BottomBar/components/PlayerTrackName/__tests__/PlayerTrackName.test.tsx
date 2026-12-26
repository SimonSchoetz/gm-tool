import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildAudioTrack } from '@/__tests__/support/buildAudioTrack';
import { stubMatchMedia } from '@/__tests__/support/stubMatchMedia';
import { stubResizeObserver } from '@/__tests__/support/stubResizeObserver';
import type * as service from '@services/audioTrackService';
import { queryClient, TanstackQueryClientProvider } from '@/data-access-layer';
import { PlayerTrackName } from '../PlayerTrackName';

const getAudioTracks = vi.hoisted(() => vi.fn<typeof service.getAudioTracks>());

vi.mock('@services/audioTrackService', () => ({ getAudioTracks }));
vi.mock('@/providers/AudioPlayerProvider', () => ({
  useAudioPlayer: () => ({ loadedTrackId: 'a', hasFailed: false }),
}));

let observer: ReturnType<typeof stubResizeObserver>;

beforeEach(() => {
  queryClient.clear();
  observer = stubResizeObserver();
  stubMatchMedia(false);
  getAudioTracks.mockResolvedValue([
    buildAudioTrack({ id: 'a', name: 'A long name' }),
  ]);
  // Every text is wider than its box.
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(300);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('PlayerTrackName', () => {
  it('takes no focus from a click, which would keep it scrolling after the pointer left', async () => {
    const user = userEvent.setup();
    render(<PlayerTrackName />, { wrapper: TanstackQueryClientProvider });
    await screen.findByText('A long name');
    act(() => {
      observer.fireResize();
    });
    const name = screen.getByRole('button', { name: 'A long name' });

    await user.click(name);

    expect(name).not.toHaveFocus();
  });
});
