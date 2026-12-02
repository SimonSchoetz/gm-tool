import { describe, expect, it } from 'vitest';
import {
  INSERT_CHECK_LIST_COMMAND,
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
} from '@lexical/list';
import { listCommandOf } from '../listCommandOf';

describe('listCommandOf', () => {
  it.each([
    ['bullet', INSERT_UNORDERED_LIST_COMMAND],
    ['number', INSERT_ORDERED_LIST_COMMAND],
    ['check', INSERT_CHECK_LIST_COMMAND],
  ] as const)('gives the %s list its own insert command', (type, command) => {
    expect(listCommandOf(type)).toBe(command);
  });
});
