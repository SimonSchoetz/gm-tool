// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { getNextLibrarySort } from '../getNextLibrarySort';

describe('getNextLibrarySort', () => {
  it('turns the direction on a second press of the chosen one', () => {
    expect(
      getNextLibrarySort({ key: 'name', direction: 'asc' }, 'name'),
    ).toEqual({ key: 'name', direction: 'desc' });
    expect(
      getNextLibrarySort({ key: 'added', direction: 'asc' }, 'added'),
    ).toEqual({ key: 'added', direction: 'desc' });
    expect(
      getNextLibrarySort({ key: 'added', direction: 'desc' }, 'added'),
    ).toEqual({ key: 'added', direction: 'asc' });
  });

  it('starts "Name" from A and "Added" from the newest', () => {
    expect(
      getNextLibrarySort({ key: 'name', direction: 'desc' }, 'added'),
    ).toEqual({ key: 'added', direction: 'desc' });
    expect(
      getNextLibrarySort({ key: 'added', direction: 'desc' }, 'name'),
    ).toEqual({ key: 'name', direction: 'asc' });
  });
});
