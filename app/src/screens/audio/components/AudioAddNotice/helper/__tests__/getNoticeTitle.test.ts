import { describe, expect, it } from 'vitest';
import { getNoticeTitle } from '../getNoticeTitle';

describe('getNoticeTitle', () => {
  it('uses the plural for several failed files and several picked files', () => {
    expect(getNoticeTitle(2, 5)).toBe('2 of 5 files were not added');
  });

  it('uses "was" for one failed file and "file" for one picked file', () => {
    expect(getNoticeTitle(1, 5)).toBe('1 of 5 files was not added');
    expect(getNoticeTitle(1, 1)).toBe('1 of 1 file was not added');
  });
});
