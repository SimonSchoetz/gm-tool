import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { execFileSync } from 'child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import path from 'path';
import { changedLinesAgainst } from '../mutation-check-diff.ts';
import { unsetGitEnvironment } from './support/isolated-git.ts';

// A hook-run test inherits the hook's GIT_* variables, which would point the scratch repositories' git commands at the real repository (./support/isolated-git.ts).
beforeEach(unsetGitEnvironment);
afterEach(() => {
  vi.unstubAllEnvs();
});

describe('changedLinesAgainst', () => {
  let repository: string;
  const git = (...args: string[]) =>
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
      { cwd: repository, encoding: 'utf8' },
    );
  const write = (file: string, lines: string[]) => {
    mkdirSync(path.dirname(path.join(repository, file)), { recursive: true });
    writeFileSync(path.join(repository, file), `${lines.join('\n')}\n`);
  };
  // `git mv` needs the target directory to exist.
  const move = (from: string, to: string) => {
    mkdirSync(path.dirname(path.join(repository, to)), { recursive: true });
    git('mv', from, to);
  };
  const SOURCE = Array.from({ length: 12 }, (_, index) => `line ${index + 1}`);

  beforeEach(() => {
    repository = mkdtempSync(path.join(tmpdir(), 'mutation-check-diff-'));
    git('init', '--quiet', '--initial-branch=main');
    // A user setting that turns rename detection off must not count a moved file as new.
    git('config', 'diff.renames', 'false');
    write('app/src/old/viewer.ts', SOURCE);
    git('add', '.');
    git('commit', '--quiet', '-m', 'base');
    git('switch', '--quiet', '--create', 'fix/move');
  });
  afterEach(() => {
    rmSync(repository, { recursive: true, force: true });
  });

  it('reports no changed line for a file only moved with git mv, committed or staged', () => {
    move('app/src/old/viewer.ts', 'app/src/new/viewer.ts');
    const staged = changedLinesAgainst({
      cwd: repository,
      base: 'main',
      paths: ['app'],
    });
    git('commit', '--quiet', '-m', 'move');
    const committed = changedLinesAgainst({
      cwd: repository,
      base: 'main',
      paths: ['app'],
    });
    const expected = new Map([['app/src/new/viewer.ts', []]]);
    expect(staged).toEqual(expected);
    expect(committed).toEqual(expected);
  });

  it('reports only the lines changed in a moved file', () => {
    move('app/src/old/viewer.ts', 'app/src/new/viewer.ts');
    git('commit', '--quiet', '-m', 'move');
    write(
      'app/src/new/viewer.ts',
      SOURCE.map((line, index) => (index === 6 ? 'line 7 changed' : line)),
    );
    expect(
      changedLinesAgainst({ cwd: repository, base: 'main', paths: ['app'] }),
    ).toEqual(new Map([['app/src/new/viewer.ts', [{ start: 7, end: 7 }]]]));
  });
});
