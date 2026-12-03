// @vitest-environment node

// @ts-check
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { writeTempProject } from './tempProject.js';

describe('writeTempProject', () => {
  it('writes each source into a folder of its own, maps it by absolute path and deletes the folder', () => {
    const first = writeTempProject({ 'mod/a.ts': 'first' });
    const second = writeTempProject({ 'mod/a.ts': 'second' });
    const file = first.at('mod/a.ts');

    expect(fs.readFileSync(file, 'utf8')).toBe('first');
    expect(first.files).toEqual({ [file]: 'first' });
    expect(second.at('mod/a.ts')).not.toBe(file);

    first.remove();
    second.remove();

    expect(fs.existsSync(file)).toBe(false);
  });
});
