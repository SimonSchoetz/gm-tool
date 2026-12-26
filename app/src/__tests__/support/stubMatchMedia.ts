import { vi } from 'vitest';

// jsdom has no `matchMedia`. Every query answers `matches`. Undone by `vi.unstubAllGlobals`, which the caller runs.
export const stubMatchMedia = (matches: boolean): void => {
  vi.stubGlobal('matchMedia', () => ({
    matches,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
};
