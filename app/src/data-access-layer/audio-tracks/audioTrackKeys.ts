export const audioTrackKeys = {
  list: () => ['audio-tracks'] as const,
  // A root of its own: invalidating the list by prefix must not reach the status.
  addStatus: () => ['audio-track-add-status'] as const,
  add: () => ['audio-track-add'] as const,
};
