// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { nanoid } from '../seedNanoid';

describe('seedNanoid', () => {
  it('counts up from the first id, so no two calls share an id', () => {
    expect([nanoid(), nanoid()]).toEqual([
      'seed-0000000000000001',
      'seed-0000000000000002',
    ]);
  });
});
