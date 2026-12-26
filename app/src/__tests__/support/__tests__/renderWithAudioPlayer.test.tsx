import { cleanup, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type * as settingsDb from '@db/_settings';
import type * as service from '@services/audioTrackService';
import { useAudioPlayer } from '@/providers/AudioPlayerProvider';
import { renderWithAudioPlayer } from '../renderWithAudioPlayer';
import { stubMediaElement } from '../stubMediaElement';

vi.mock('@db/_settings', () => ({
  getSetting: vi.fn<typeof settingsDb.getSetting>(() => Promise.resolve(null)),
  updateSetting: vi.fn<typeof settingsDb.updateSetting>(),
}));
vi.mock('@services/audioTrackService', () => ({
  getAudioTracks: vi.fn<typeof service.getAudioTracks>(() =>
    Promise.resolve([]),
  ),
  getAudioTrackUrl: vi.fn<typeof service.getAudioTrackUrl>(),
}));

const Volume = () => <span>volume {useAudioPlayer().volume}</span>;

afterEach(() => {
  // Unmounting pauses the element, so it runs while the stub still stands.
  cleanup();
  vi.restoreAllMocks();
});

describe('renderWithAudioPlayer', () => {
  it('renders below a player', () => {
    stubMediaElement();
    renderWithAudioPlayer(<Volume />);

    expect(screen.getByText('volume 1')).toBeInTheDocument();
  });
});
