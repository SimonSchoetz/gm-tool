import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { spawnSync } from 'child_process';
import { readFileSync, rmSync } from 'fs';
import path from 'path';
import { unsetGitEnvironment } from './support/isolated-git.ts';
import {
  createScratchFolder,
  initRepositoryOnFeatExample,
  writeMessageFile,
} from './support/scratch-repository.ts';

const SCRIPT = path.resolve(import.meta.dirname, '../commit-msg-check.ts');

describe('commit-msg-check', () => {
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

  const check = (message: string) => {
    const file = writeMessageFile(repository, message);
    const { status, stdout, stderr } = spawnSync(
      process.execPath,
      [SCRIPT, file],
      { cwd: repository, encoding: 'utf8' },
    );
    return { status, stdout, stderr, file };
  };

  it('exits 1 with the refusal on standard error, judged against the current branch, and leaves the message file as it was', () => {
    const { status, stdout, stderr, file } = check('feat(other): add x\n');

    expect(status).toBe(1);
    expect(stderr).toContain('example');
    expect(stdout).toBe('');
    expect(readFileSync(file, 'utf8')).toBe('feat(other): add x\n');
  });
});
