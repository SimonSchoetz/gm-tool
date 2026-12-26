export const shownTrackName = (name: string | null): string =>
  name === null || name.trim() === '' ? 'Untitled Track' : name;
