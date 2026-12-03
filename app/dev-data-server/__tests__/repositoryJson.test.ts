// @vitest-environment node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { readRepositoryJson } from '../repositoryJson';

const identifierSchema = z.object({ identifier: z.string() });

const readFileJson = <T>(pathFromApp: string, schema: z.ZodType<T>): T =>
  schema.parse(
    JSON.parse(
      readFileSync(resolve(import.meta.dirname, '../..', pathFromApp), 'utf8'),
    ),
  );

describe('readRepositoryJson', () => {
  it('reads the file named relative to the dev data server folder, not to the working directory', () => {
    // Relative to the working directory (`app/`) this path names no file.
    const { identifier } = readRepositoryJson(
      '../src-tauri/tauri.conf.json',
      identifierSchema,
    );

    expect(identifier).toBe(
      readFileJson('src-tauri/tauri.conf.json', identifierSchema).identifier,
    );
  });
});
