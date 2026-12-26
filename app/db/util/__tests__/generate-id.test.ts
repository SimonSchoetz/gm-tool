import { describe, it, expect } from 'vitest';
import { generateId } from '../generate-id';

describe('generateId', () => {
  it('generates only characters the image commands accept in an id', () => {
    const ids = Array.from({ length: 100 }, () => generateId());

    for (const id of ids) {
      expect(id).toMatch(/^[A-Za-z0-9_-]+$/);
    }
  });
});
