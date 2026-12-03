import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { spawnSync } from 'child_process';
import {
  copyFileSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'fs';
import path from 'path';
import { unsetGitEnvironment } from './support/isolated-git.ts';
import {
  createScratchFolder,
  writeMessageFile,
} from './support/scratch-repository.ts';

const REPOSITORY_ROOT = path.resolve(import.meta.dirname, '../..');

const { 'simple-git-hooks': hooks } = JSON.parse(
  readFileSync(path.join(REPOSITORY_ROOT, 'package.json'), 'utf8'),
) as {
  'simple-git-hooks': { 'commit-msg': string };
};

describe('the commit-msg hook command of package.json', () => {
  let checkout: string;

  beforeEach(() => {
    unsetGitEnvironment();
    checkout = createScratchFolder();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    rmSync(checkout, { recursive: true, force: true });
  });

  it('refuses a subject outside the form through the check script of the checkout', () => {
    mkdirSync(path.join(checkout, 'scripts'));
    for (const script of [
      'commit-msg-check.ts',
      'commit-msg-check-validate.ts',
    ]) {
      copyFileSync(
        path.join(REPOSITORY_ROOT, 'scripts', script),
        path.join(checkout, 'scripts', script),
      );
    }
    writeFileSync(path.join(checkout, 'package.json'), '{"type":"module"}');
    // Git passes the hook the path of the message file as its first argument. The folder name holds a space, as a path to a git directory can.
    const gitDirectory = path.join(checkout, 'git directory');
    mkdirSync(gitDirectory);
    const file = writeMessageFile(gitDirectory, 'update backlog\n');

    const { status, stderr } = spawnSync(
      'sh',
      ['-c', hooks['commit-msg'], 'commit-msg', file],
      { cwd: checkout, encoding: 'utf8' },
    );

    expect(status).toBe(1);
    expect(stderr).toContain('update backlog');
  });
});
