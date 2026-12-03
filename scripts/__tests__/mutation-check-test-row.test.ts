import { describe, it, expect } from 'vitest';
import { testRowFailure, type RunCommand } from '../mutation-check-test-row.ts';

const recording = (status: number | null) => {
  const calls: Parameters<RunCommand>[] = [];
  const run: RunCommand = (...args) => {
    calls.push(args);
    return status;
  };
  return { calls, run };
};

describe('testRowFailure', () => {
  it('lets --accept proceed when the suite passes', () => {
    expect(testRowFailure('/repository/app', recording(0).run)).toBeNull();
  });

  it('refuses --accept when a test fails', () => {
    expect(testRowFailure('/repository/app', recording(1).run)).not.toBeNull();
  });
});
