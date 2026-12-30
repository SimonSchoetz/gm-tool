import { vi } from 'vitest';

export const audioProgressSpies = (playlistId: string | null = null) => ({
  playlistId,
  onFileStart: vi.fn<(position: number, total: number) => void>(),
  onTrackSaved: vi.fn<() => void>(),
});
