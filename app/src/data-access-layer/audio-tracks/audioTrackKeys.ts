export const audioTrackKeys = {
  list: () => ['audio-tracks'] as const,
  url: (id: string) => ['audio-track-url', id] as const,
  addStatus: () => ['audio-track-add-status'] as const,
  add: () => ['audio-track-add'] as const,
};
