// @vitest-environment node

// @ts-check
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  canaryDirectoryName,
  sweepDeadRunCanaries,
} from './canaryDirectories.js';

/** @type {string} */
let root;
/** @type {import('node:child_process').ChildProcess} */
let concurrentRun;

/** The id of a process that has already exited, as a killed run's is. */
const deadPid = () => {
  const { pid } = spawnSync(process.execPath, ['-e', '']);
  if (pid === undefined) throw new Error('the child process did not start');
  return pid;
};

/** @param {string} name */
const writeCanaryFolder = (name) => {
  fs.mkdirSync(path.join(root, name, 'nested'), { recursive: true });
  fs.writeFileSync(path.join(root, name, 'nested', 'syntax.ts'), '');
};

beforeEach(() => {
  // A root of this test's own, so a concurrent run of this file never sees its folders.
  root = fs.mkdtempSync(path.join(os.tmpdir(), 'canary-sweep-'));
  concurrentRun = spawn(process.execPath, [
    '-e',
    'setInterval(() => {}, 1000)',
  ]);
});

afterEach(() => {
  concurrentRun.kill();
  fs.rmSync(root, { recursive: true, force: true });
});

describe('sweepDeadRunCanaries', () => {
  it("removes a dead run's canary folders with their contents and keeps those of a running process, of another kind and of other names", () => {
    const concurrentPid = concurrentRun.pid;
    if (concurrentPid === undefined) throw new Error('no concurrent run');
    const dead = canaryDirectoryName('scoped-rules', deadPid());
    const concurrent = canaryDirectoryName('scoped-rules', concurrentPid);
    // Process 1 belongs to root, so signalling it fails with EPERM, not ESRCH.
    const otherUser = canaryDirectoryName('scoped-rules', 1);
    const otherKind = canaryDirectoryName('no-cycle', deadPid());
    const unrelated = 'components';
    for (const name of [dead, concurrent, otherUser, otherKind, unrelated]) {
      writeCanaryFolder(name);
    }

    sweepDeadRunCanaries('scoped-rules', [
      root,
      path.join(root, 'no-such-layer'),
    ]);

    expect(fs.readdirSync(root).sort()).toEqual(
      [concurrent, otherUser, otherKind, unrelated].sort(),
    );
  });
});
