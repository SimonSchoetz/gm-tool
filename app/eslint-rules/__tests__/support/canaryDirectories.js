// @ts-check

// The canary tests lint folders they write into the source tree, where the scoped config blocks match them; each run names its folders by its own process id, so a concurrent run never writes, lints or removes another's.

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

/** @param {string} kind @param {string} pidPart */
const nameOf = (kind, pidPart) => `__${kind}-canary-${pidPart}__`;

/** @param {string} kind @param {number} pid */
export const canaryDirectoryName = (kind, pid) => nameOf(kind, String(pid));

/** @param {number} pid */
const isRunning = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    // EPERM: a process holds the id, but this one may not signal it.
    return /** @type {NodeJS.ErrnoException} */ (error).code !== 'ESRCH';
  }
};

/**
 * Removes the `kind` canary folders under each of `roots` whose run has ended: a run that is stopped or killed before its teardown leaves its folders behind, where the next lint and type check of the source tree read them. A folder whose process id names a running process is kept, since that is a concurrent run's; a dead run's id taken over by another process keeps its folder until a later sweep.
 * @param {string} kind @param {string[]} roots absolute paths; a missing one is skipped
 */
export const sweepDeadRunCanaries = (kind, roots) => {
  const ownName = new RegExp(`^${nameOf(kind, '(\\d+)')}$`);
  for (const root of roots) {
    if (!fs.existsSync(root)) continue;
    for (const name of fs.readdirSync(root)) {
      const pid = ownName.exec(name)?.[1];
      if (pid !== undefined && !isRunning(Number(pid))) {
        fs.rmSync(path.join(root, name), { recursive: true, force: true });
      }
    }
  }
};
