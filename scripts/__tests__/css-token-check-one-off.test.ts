import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { execFileSync } from 'child_process';
import { mkdirSync, rmSync, writeFileSync } from 'fs';
import path from 'path';
import { addedOneOffLines } from '../css-token-check-one-off.ts';
import { unsetGitEnvironment } from './support/isolated-git.ts';
import {
  createScratchFolder,
  initRepositoryOnFeatExample,
} from './support/scratch-repository.ts';

const SHEET = 'app/src/components/Card/Card.css';

describe('addedOneOffLines', () => {
  let repository: string;

  const git = (...args: string[]) => {
    execFileSync(
      'git',
      [
        '-c',
        'user.name=test',
        '-c',
        'user.email=test@example.com',
        '-c',
        'commit.gpgsign=false',
        ...args,
      ],
      { cwd: repository },
    );
  };
  const write = (lines: string[]) => {
    const file = path.join(repository, SHEET);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, `${lines.join('\n')}\n`);
  };

  beforeEach(() => {
    unsetGitEnvironment();
    repository = createScratchFolder();
    initRepositoryOnFeatExample(repository);
    // A user setting that writes other path prefixes into a diff must not empty the list.
    git('config', 'diff.mnemonicPrefix', 'true');
    write(['.card {', '  width: 3px; /* one-off */', '}']);
    git('add', '.');
    git('commit', '--quiet', '-m', 'base');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    rmSync(repository, { recursive: true, force: true });
  });

  it('lists a staged marker at its staged line, and neither a committed marker, an unmarked line nor an unstaged marker', () => {
    write([
      '.card {',
      '  width: 3px; /* one-off */',
      '  height: 4px;',
      '  top: 5px; /* one-off: optical */',
      '}',
    ]);
    git('add', '.');
    write([
      '.card {',
      '  left: 6px; /* one-off */',
      '  width: 3px; /* one-off */',
      '  height: 4px;',
      '  top: 5px; /* one-off: optical */',
      '}',
    ]);

    expect(addedOneOffLines(repository)).toEqual([
      { file: SHEET, line: 4, text: 'top: 5px; /* one-off: optical */' },
    ]);
  });
});
