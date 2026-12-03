import { readdirSync, readFileSync, rmSync } from 'fs';
import path from 'path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  checkMutations,
  parseMutations,
  type MutationOutcome,
} from '../lint-config-mutations-check.ts';
import { canaryDirName } from '../../app/eslint-rules/__tests__/support/scopedRulesCanary.js';

const appDir = path.resolve(import.meta.dirname, '../../app');
const projectConfigPath = path.join(appDir, 'eslint.config.js');
const projectConfig = readFileSync(projectConfigPath, 'utf8');

type ConfigMutation = ReturnType<typeof parseMutations>[number];

const mutation = (
  original: string,
  replacement: string,
  label = original,
): ConfigMutation => ({ label, original, replacement });

// The mutants sit beside the config and each canary directory directly under a layer root (`src/` or one of its directories), so two levels below app/ hold them all.
const strayFiles = () => {
  const ownNames = (directory: string) =>
    readdirSync(directory, { withFileTypes: true }).filter(
      (entry) =>
        entry.name.includes(`mutant-${String(process.pid)}-`) ||
        entry.name === canaryDirName,
    );
  const layerRoots = readdirSync(appDir, { withFileTypes: true }).filter(
    (entry) => entry.isDirectory() && entry.name !== 'node_modules',
  );
  return [
    appDir,
    ...layerRoots.map((entry) => path.join(appDir, entry.name)),
    ...layerRoots.flatMap((entry) =>
      readdirSync(path.join(appDir, entry.name), { withFileTypes: true })
        .filter((child) => child.isDirectory())
        .map((child) => path.join(appDir, entry.name, child.name)),
    ),
  ].flatMap((directory) =>
    ownNames(directory).map((entry) => path.join(directory, entry.name)),
  );
};

describe('checkMutations against the project eslint.config.js', () => {
  const brokenConfigPath = path.join(
    appDir,
    `eslint.config.unmutated-${String(process.pid)}.js`,
  );

  afterEach(() => {
    rmSync(brokenConfigPath, { force: true });
  });

  it('reports a mutation a case fails on as caught, one every case passes as missed and a config ESLint rejects as invalid, leaving the config and no mutant or canary behind', async () => {
    const outcomes: MutationOutcome[] = [];
    await checkMutations(
      projectConfigPath,
      [
        mutation(
          "      'no-restricted-syntax': syntaxRules(),\n",
          '',
          'caught',
        ),
        mutation(
          'const asConstOverEnum = {\n',
          '// A comment no case reads.\nconst asConstOverEnum = {\n',
          'missed',
        ),
        mutation(
          "rules: { 'no-restricted-syntax': syntaxRules(looseToThrowMatcher) },",
          "rulez: { 'no-restricted-syntax': syntaxRules(looseToThrowMatcher) },",
          'invalid',
        ),
      ],
      (outcome) => outcomes.push(outcome),
    );

    expect(outcomes).toEqual([
      {
        label: 'caught',
        status: 'caught',
        failedCases: [
          'keeps the enum ban in a file no later syntax block matches',
        ],
      },
      { label: 'missed', status: 'missed' },
      {
        label: 'invalid',
        status: 'invalid',
        error: expect.stringMatching(/rulez/) as unknown as string,
      },
    ]);
    expect(readFileSync(projectConfigPath, 'utf8')).toBe(projectConfig);
    expect(strayFiles()).toEqual([]);
  }, 120_000);
});
