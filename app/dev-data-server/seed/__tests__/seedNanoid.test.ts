// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { isSafeImageFileName } from '../../requestGuard';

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

  it('starts the sequence again in a new module instance, as at every seeded start', async () => {
    const earlier = (await import('../seedNanoid')).nanoid();
    vi.resetModules();

    const { nanoid } = await import('../seedNanoid');

    expect(nanoid()).toBe(earlier);
  });

  it('gives ids an image file can be named after', async () => {
    const { nanoid } = await import('../seedNanoid');

    expect(isSafeImageFileName(`${nanoid()}.png`)).toBe(true);
  });
});
