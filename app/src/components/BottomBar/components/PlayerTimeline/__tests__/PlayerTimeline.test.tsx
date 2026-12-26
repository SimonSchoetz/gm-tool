import { act, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildAudioTrack } from '@/__tests__/support/buildAudioTrack';
import { renderWithAudioPlayer } from '@/__tests__/support/renderWithAudioPlayer';
import { stubMediaElement } from '@/__tests__/support/stubMediaElement';
import type * as settingsDb from '@db/_settings';
import type * as service from '@services/audioTrackService';
import { queryClient } from '@/data-access-layer';
import { useAudioPlayer } from '@/providers/AudioPlayerProvider';
import { PlayerTimeline } from '../PlayerTimeline';

const getAudioTracks = vi.hoisted(() => vi.fn<typeof service.getAudioTracks>());
const getAudioTrackUrl = vi.hoisted(() =>
  vi.fn<typeof service.getAudioTrackUrl>(),
);

const getSetting = vi.hoisted(() => vi.fn<typeof settingsDb.getSetting>());
const updateSetting = vi.hoisted(() =>
  vi.fn<typeof settingsDb.updateSetting>(),
);

vi.mock('@db/_settings', () => ({ getSetting, updateSetting }));
vi.mock('@services/audioTrackService', () => ({
  getAudioTracks,
  getAudioTrackUrl,
}));

let media: ReturnType<typeof stubMediaElement>;

const LoadButton = ({ id }: { id: string }) => {
  const { pressTrack } = useAudioPlayer();
  return (
    <button
      onClick={() => {
        pressTrack(id);
      }}
    >
      Load {id}
    </button>
  );
};

const line = () => screen.getByRole('slider', { name: 'Position' });

const renderPlaying = async () => {
  renderWithAudioPlayer(
    <>
      <LoadButton id='a' />
      <LoadButton id='b' />
      <PlayerTimeline />
    </>,
  );
  await act(() => vi.runOnlyPendingTimersAsync());
  fireEvent.click(screen.getByText('Load a'));
  await act(() => vi.runOnlyPendingTimersAsync());
  act(() => {
    media.knowDuration(100);
  });
  act(() => {
    media.element().currentTime = 20;
    media.element().dispatchEvent(new Event('timeupdate'));
  });
};

describe('PlayerTimeline', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    queryClient.clear();
    media = stubMediaElement();
    getSetting.mockResolvedValue(null);
    updateSetting.mockResolvedValue();
    getAudioTracks.mockResolvedValue([
      buildAudioTrack({ id: 'a', name: 'Alpha' }),
      buildAudioTrack({ id: 'b', name: 'Beta' }),
    ]);
    getAudioTrackUrl.mockImplementation((id) =>
      Promise.resolve(`asset://${id}`),
    );
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('jumps 5 s on an arrow key and keeps the key from moving the line itself', async () => {
    await renderPlaying();

    const unhandled = fireEvent.keyDown(line(), { key: 'ArrowRight' });

    expect(unhandled).toBe(false);
    expect(media.element().currentTime).toBe(25);
    expect(screen.getByText('0:25')).toBeInTheDocument();
  });

  it('shows the dragged place while the pointer is held and jumps there on release', async () => {
    await renderPlaying();

    fireEvent.pointerDown(line());
    fireEvent.change(line(), { target: { value: '60' } });

    expect(screen.getByText('1:00')).toBeInTheDocument();
    expect(media.element().currentTime).toBe(20);

    fireEvent.pointerUp(line());
    expect(media.element().currentTime).toBe(60);
  });

  it('takes no pointer capture, which in WebKit leaves the line following the mouse after the release', async () => {
    const setPointerCapture = vi.fn();
    HTMLElement.prototype.setPointerCapture = setPointerCapture;
    await renderPlaying();

    fireEvent.pointerDown(line());

    expect(setPointerCapture).not.toHaveBeenCalled();
  });

  it('does not jump in a track that was loaded while the pointer was held', async () => {
    await renderPlaying();
    fireEvent.pointerDown(line());
    fireEvent.change(line(), { target: { value: '60' } });

    fireEvent.click(screen.getByText('Load b'));
    await act(() => vi.runOnlyPendingTimersAsync());
    act(() => {
      media.knowDuration(100);
    });
    fireEvent.change(line(), { target: { value: '80' } });
    fireEvent.pointerUp(line());

    expect(media.element().currentTime).toBe(0);
  });
});
