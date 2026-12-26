import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  chmodSync,
  existsSync,
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'fs';
import { tmpdir } from 'os';
import path from 'path';
import { runRustMutation } from '../mutation-check-rust.ts';

const jsonMutant = (line: number, column: number, change: string) => ({
  file: 'src/lib.rs',
  name: `src/lib.rs:${line}:${column}: ${change}`,
  span: { start: { line, column } },
});

const RUN = jsonMutant(10, 5, 'replace run with ()');
const STOP = jsonMutant(20, 3, 'replace stop with ()');

const OUTCOMES = JSON.stringify({
  outcomes: [
    { scenario: 'Baseline', summary: 'Success' },
    { scenario: { Mutant: RUN }, summary: 'MissedMutant' },
    { scenario: { Mutant: STOP }, summary: 'CaughtMutant' },
  ],
});

// Answers `--version` and `--list`, and ends a mutating run as cargo-mutants does when it missed a mutant: its outcomes file written and exit status 2.
const STAND_IN_CARGO = [
  '#!/bin/sh',
  'case "$2" in',
  '  --version) exit 0 ;;',
  '  --list) cat "$FAKE_LIST_FILE"; exit 0 ;;',
  'esac',
  'echo "$@" > "$FAKE_ARGUMENTS_FILE"',
  'mkdir -p mutants.out',
  'cp "$FAKE_OUTCOMES_FILE" mutants.out/outcomes.json',
  'exit 2',
  '',
].join('\n');

describe('runRustMutation with a stand-in cargo', () => {
  let repository: string;
  let toolDirectory: string;

  beforeEach(() => {
    repository = mkdtempSync(path.join(tmpdir(), 'mutation-check-rust-test-'));
    mkdirSync(path.join(repository, 'app', 'src-tauri'), { recursive: true });
    toolDirectory = mkdtempSync(path.join(tmpdir(), 'fake-cargo-'));
    writeFileSync(path.join(toolDirectory, 'cargo'), STAND_IN_CARGO);
    chmodSync(path.join(toolDirectory, 'cargo'), 0o755);
    writeFileSync(
      path.join(toolDirectory, 'list.json'),
      JSON.stringify([RUN, STOP]),
    );
    writeFileSync(path.join(toolDirectory, 'outcomes.json'), OUTCOMES);
    vi.stubEnv('FAKE_ARGUMENTS_FILE', path.join(toolDirectory, 'arguments'));
    vi.stubEnv('PATH', `${toolDirectory}:${process.env.PATH ?? ''}`);
    vi.stubEnv('FAKE_LIST_FILE', path.join(toolDirectory, 'list.json'));
    vi.stubEnv('FAKE_OUTCOMES_FILE', path.join(toolDirectory, 'outcomes.json'));
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    rmSync(repository, { recursive: true, force: true });
    rmSync(toolDirectory, { recursive: true, force: true });
  });

  const run = (
    ledger: Parameters<typeof runRustMutation>[0]['ledger'],
    files: string[] = [],
  ) =>
    runRustMutation({
      repositoryRoot: repository,
      base: null,
      files,
      ledger,
      hangLedger: [],
      acceptReason: null,
      hangReason: null,
      timeoutMS: null,
    });

  it('fails the missed mutants that have no entry, and passes them with one', () => {
    const missed = run([]);
    expect(missed.failures).toHaveLength(1);
    expect(missed.failures[0]).toContain(
      'src/lib.rs:10:5  replace run with ()',
    );
    expect(missed.accepted.entries).toEqual([]);

    const accepted = run([
      {
        file: 'src/lib.rs',
        mutant: 'replace run with ()',
        occurrence: 0,
        reason: 'no test starts run',
      },
    ]);
    expect(accepted.failures).toEqual([]);
  });

  it('limits the mutating run to the given files, relative to app/src-tauri/', () => {
    run([], ['app/src-tauri/src/lib.rs']);

    expect(
      readFileSync(path.join(toolDirectory, 'arguments'), 'utf8').trim(),
    ).toBe('mutants --file src/lib.rs');
  });

  it('fails a given file cargo-mutants lists no mutant for, before any mutating run', () => {
    const result = run(
      [],
      ['app/src-tauri/src/lib.rs', 'app/src-tauri/src/excluded.rs'],
    );

    expect(result.failures).toEqual([
      expect.stringContaining('no mutant for app/src-tauri/src/excluded.rs:'),
    ]);
    expect(existsSync(path.join(toolDirectory, 'arguments'))).toBe(false);
  });
});
