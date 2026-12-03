import { describe, it, expect } from 'vitest';
import { commitMessageRefusal } from '../commit-msg-check-validate.ts';

const refusalOf = (message: string, branch: string) =>
  commitMessageRefusal({ message, branch, editorOpened: false });

describe('commitMessageRefusal', () => {
  it.each([
    'update backlog',
    'feat: add x',
    'feat(): add x',
    'feat( ): add x',
    'feat(\t): add x',
    'feat((example)): add x',
    'feat(example)!: add x',
    'feat(example):add x',
    'feat(example):',
    'feat(example):    ',
    ' feat(example): add x',
    'fixup! feat(example): add x',
  ])('refuses "%s", which does not have the form', (message) => {
    expect(refusalOf(message, 'feat/example')).not.toBeNull();
  });
});
