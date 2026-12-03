import { describe, it, expect } from 'vitest';
import { testRowFailure, type RunCommand } from '../mutation-check-test-row.ts';

const exitingWith =
  (status: number): RunCommand =>
  () =>
    status;

describe('testRowFailure', () => {
  it('lets --accept proceed when the suite passes', () => {
    expect(testRowFailure('/repository/app', exitingWith(0))).toBeNull();
  });

  it('refuses --accept when a test fails', () => {
    expect(testRowFailure('/repository/app', exitingWith(1))).not.toBeNull();
  });
});
