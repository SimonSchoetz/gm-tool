import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { chmodSync, mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import path from 'path';
import { runRustMutation } from '../mutation-check-rust.ts';
import { unsetGitEnvironment } from './support/isolated-git.ts';

// A hook-run test inherits the hook's GIT_* variables, which would point the scratch repositories' git commands at the real repository (./support/isolated-git.ts).
beforeEach(unsetGitEnvironment);
afterEach(() => {
  vi.unstubAllEnvs();
});

const jsonMutant = (
  file: string,
  line: number,
  column: number,
  change: string,
) => ({
  file,
  name: `${file}:${line}:${column}: ${change}`,
  span: { start: { line, column } },
});

describe('runRustMutation with a stand-in cargo', () => {
  let repository: string;
  let toolDirectory: string;
  let rustRoot: string;
  const LISTED = JSON.stringify([
    jsonMutant('src/lib.rs', 10, 5, 'replace run with ()'),
    jsonMutant('src/lib.rs', 20, 3, 'replace stop with ()'),
  ]);
  const outcomesJson = (...summaries: [string, string][]) =>
    JSON.stringify({
      outcomes: [
        { scenario: 'Baseline', summary: 'Success' },
        ...summaries.map(([change, summary]) => ({
          scenario: {
            Mutant: change.includes('run')
              ? jsonMutant('src/lib.rs', 10, 5, change)
              : jsonMutant('src/lib.rs', 20, 3, change),
          },
          summary,
        })),
      ],
    });

  const standIn = [
    '#!/bin/sh',
    'printf "%s|%s\\n" "$PWD" "$*" >> "$FAKE_LOG"',
    'case "$2" in',
    '  --version) exit "${FAKE_VERSION_STATUS:-0}" ;;',
    '  --list) cat "$FAKE_LIST_FILE"; exit 0 ;;',
    'esac',
    'if [ "$2" = "--in-diff" ]; then cp "$3" "$FAKE_DIFF_COPY"; printf "%s" "$3" > "$FAKE_DIFF_PATH"; fi',
    'if [ -n "$FAKE_OUTCOMES_FILE" ]; then mkdir -p mutants.out; cp "$FAKE_OUTCOMES_FILE" mutants.out/outcomes.json; fi',
    'exit "${FAKE_RUN_STATUS:-0}"',
    '',
  ].join('\n');

  beforeEach(() => {
    repository = mkdtempSync(path.join(tmpdir(), 'mutation-check-rust-test-'));
    rustRoot = path.join(repository, 'app', 'src-tauri');
    mkdirSync(path.join(rustRoot, 'src'), { recursive: true });
    writeFileSync(path.join(rustRoot, 'src', 'lib.rs'), 'fn run() {}\n');
    toolDirectory = mkdtempSync(path.join(tmpdir(), 'fake-cargo-'));
    writeFileSync(path.join(toolDirectory, 'cargo'), standIn);
    chmodSync(path.join(toolDirectory, 'cargo'), 0o755);
    writeFileSync(path.join(toolDirectory, 'list.json'), LISTED);
    vi.stubEnv('PATH', `${toolDirectory}:${process.env.PATH ?? ''}`);
    vi.stubEnv('FAKE_LOG', path.join(toolDirectory, 'cargo.log'));
    vi.stubEnv('FAKE_LIST_FILE', path.join(toolDirectory, 'list.json'));
    vi.stubEnv('FAKE_DIFF_COPY', path.join(toolDirectory, 'diff.copy'));
    vi.stubEnv('FAKE_DIFF_PATH', path.join(toolDirectory, 'diff.path'));
    vi.stubEnv('FAKE_OUTCOMES_FILE', '');
    vi.stubEnv('FAKE_RUN_STATUS', '0');
    vi.stubEnv('FAKE_VERSION_STATUS', '0');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    rmSync(repository, { recursive: true, force: true });
    rmSync(toolDirectory, { recursive: true, force: true });
  });

  // cargo mutants exits with 2 when it missed a mutant.
  const withOutcomes = (json: string) => {
    writeFileSync(path.join(toolDirectory, 'outcomes.json'), json);
    vi.stubEnv('FAKE_OUTCOMES_FILE', path.join(toolDirectory, 'outcomes.json'));
    vi.stubEnv('FAKE_RUN_STATUS', '2');
  };

  const run = (
    overrides: Partial<Parameters<typeof runRustMutation>[0]> = {},
  ) =>
    runRustMutation({
      repositoryRoot: repository,
      base: null,
      ledger: [],
      hangLedger: [],
      acceptReason: null,
      hangReason: null,
      timeoutMS: null,
      ...overrides,
    });

  it('fails the missed mutants that have no entry, and passes them with one', () => {
    withOutcomes(
      outcomesJson(
        ['replace run with ()', 'MissedMutant'],
        ['replace stop with ()', 'CaughtMutant'],
      ),
    );

    const missed = run();
    expect(missed.failures).toHaveLength(1);
    expect(missed.failures[0]).toContain(
      'src/lib.rs:10:5  replace run with ()',
    );
    expect(missed.accepted.entries).toEqual([]);

    const accepted = run({
      ledger: [
        {
          file: 'src/lib.rs',
          mutant: 'replace run with ()',
          occurrence: 0,
          reason: 'no test starts run',
        },
      ],
    });
    expect(accepted.failures).toEqual([]);
  });
});
