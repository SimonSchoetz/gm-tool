import { describe, it, expect } from 'vitest';
import { commitMessageRefusal } from '../commit-msg-check-validate.ts';

const refusalOf = (message: string) =>
  commitMessageRefusal({
    message,
    branch: 'feat/example',
    editorOpened: false,
  });

describe('commitMessageRefusal', () => {
  it('accepts a subject in the form with the scope of the branch', () => {
    expect(refusalOf('feat(example): add x')).toBeNull();
  });

  it.each(['update backlog', 'feat: add x', 'feat(example):add x'])(
    'refuses "%s", which does not have the form',
    (message) => {
      expect(refusalOf(message)).not.toBeNull();
    },
  );
});
