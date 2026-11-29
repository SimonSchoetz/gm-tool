// @vitest-environment node

// @ts-check

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { canaryDirectoryName } from './support/canaryDirectories.js';
import {
  canaryCases,
  lintCanaries,
  removeCanaries,
  writeCanaries,
} from './support/scopedRulesCanary.js';

/** @type {import('./support/scopedRulesCanary.js').CanaryLint} */
let lint;

// A folder as a killed earlier run leaves it: named for a process that has exited.
const { pid: deadRunPid } = spawnSync(process.execPath, ['-e', '']);
if (deadRunPid === undefined)
  throw new Error('the child process did not start');
const deadRunCanaryDir = path.join(
  import.meta.dirname,
  '../../src',
  canaryDirectoryName('scoped-rules', deadRunPid),
);

beforeAll(async () => {
  fs.mkdirSync(deadRunCanaryDir, { recursive: true });
  fs.writeFileSync(
    path.join(deadRunCanaryDir, 'syntax.ts'),
    'export enum Canary { A }\n',
  );
  writeCanaries();
  lint = await lintCanaries(null);
}, 120_000);

afterAll(removeCanaries);

it('removes the canary folder of a dead earlier run under a layer directory before writing its own', () => {
  expect(fs.existsSync(deadRunCanaryDir)).toBe(false);
});

for (const group of new Set(
  canaryCases.map((canaryCase) => canaryCase.group),
)) {
  describe(group, () => {
    it.each(
      canaryCases
        .filter((canaryCase) => canaryCase.group === group)
        .map(
          (canaryCase) => /** @type {const} */ ([canaryCase.name, canaryCase]),
        ),
    )(
      '%s',
      async (_name, canaryCase) => {
        for (const { label, actual, expected } of await canaryCase.compare(
          lint,
        )) {
          expect(actual, label).toEqual(expected);
        }
      },
      120_000,
    );
  });
}
