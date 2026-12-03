// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('seedNanoid', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('counts up from the first id, so no two calls share an id', async () => {
    const { nanoid } = await import('../seedNanoid');

    expect([nanoid(), nanoid()]).toEqual([
      'seed-0000000000000001',
      'seed-0000000000000002',
    ]);
  });
});
