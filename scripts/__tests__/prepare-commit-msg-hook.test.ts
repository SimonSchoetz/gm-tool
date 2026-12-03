import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { execFileSync } from 'child_process';
import { readFileSync, rmSync } from 'fs';
import path from 'path';
import { unsetGitEnvironment } from './support/isolated-git.ts';
import {
  createScratchFolder,
  initRepositoryOnFeatExample,
  writeMessageFile,
} from './support/scratch-repository.ts';

const HOOK = path.resolve(
  import.meta.dirname,
  '../../.githooks/prepare-commit-msg',
);

describe('.githooks/prepare-commit-msg on a typed branch', () => {
  let repository: string;

  beforeEach(() => {
    unsetGitEnvironment();
    repository = createScratchFolder();
    initRepositoryOnFeatExample(repository);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    rmSync(repository, { recursive: true, force: true });
  });

  it('prefixes the branch type and scope to a plain subject', () => {
    const file = writeMessageFile(repository, 'add x\n');

    // The second argument is the source git names for `git commit -m`.
    execFileSync(HOOK, [file, 'message'], { cwd: repository });

    expect(readFileSync(file, 'utf8')).toBe('feat(example): add x');
  });
});
