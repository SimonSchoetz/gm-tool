import { vi } from 'vitest';

// The callbacks addAudioTracks reports each file's start and each saved track through.
export const audioProgressSpies = () => ({
  onFileStart: vi.fn<(position: number, total: number) => void>(),
  onTrackSaved: vi.fn<() => void>(),
});
