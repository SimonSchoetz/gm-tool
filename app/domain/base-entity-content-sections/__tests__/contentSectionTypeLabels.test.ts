import { describe, it, expect } from 'vitest';
import { contentSectionLabel } from '../contentSectionTypeLabels';

describe('contentSectionLabel', () => {
  it("returns the section's name when it has one", () => {
    expect(contentSectionLabel('Goblin stats', '5e-stat-block')).toBe(
      'Goblin stats',
    );
  });

  it.each([null, ''])(
    'still gives a section to pick when its name is %j',
    (name) => {
      expect(contentSectionLabel(name, '5e-stat-block')).toBeTruthy();
    },
  );
});
