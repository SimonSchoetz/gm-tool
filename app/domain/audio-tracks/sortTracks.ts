const collator = new Intl.Collator([], {
  numeric: true,
  sensitivity: 'accent',
});

export const sortTracks = <T>(
  tracks: T[],
  getName: (track: T) => string,
): T[] => [...tracks].sort((a, b) => collator.compare(getName(a), getName(b)));
