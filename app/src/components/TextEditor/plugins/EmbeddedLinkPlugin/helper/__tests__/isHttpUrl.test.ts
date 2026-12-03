import { describe, expect, it } from 'vitest';
import { isHttpUrl } from '../isHttpUrl';

describe('isHttpUrl', () => {
  it('accepts http and https URLs, so a pasted web address becomes a link', () => {
    expect(isHttpUrl('http://example.com')).toBe(true);
    expect(isHttpUrl('https://example.com/a?b=1')).toBe(true);
  });

  it('rejects other schemes, so a pasted script or file URL never becomes a link', () => {
    expect(isHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isHttpUrl('file:///etc/hosts')).toBe(false);
  });

  it('rejects text that is no URL, so it pastes as plain text', () => {
    expect(isHttpUrl('a note about the harbour')).toBe(false);
  });
});
