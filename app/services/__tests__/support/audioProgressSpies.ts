import { vi } from 'vitest';

export const audioProgressSpies = () => ({
  onFileStart: vi.fn<(position: number, total: number) => void>(),
  onTrackSaved: vi.fn<() => void>(),
});
