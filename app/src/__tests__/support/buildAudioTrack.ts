import type { AudioTrack } from '@db/audio-track';

export const buildAudioTrack = (
  overrides: Partial<AudioTrack> = {},
): AudioTrack => ({
  id: 'track-1',
  name: 'Tavern Song',
  file_extension: 'wav',
  original_filename: 'Tavern Song.wav',
  file_size: 3044,
  duration_ms: 3000,
  created_at: '',
  updated_at: '',
  ...overrides,
});
