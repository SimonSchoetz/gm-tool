import { afterEach, describe, expect, it, vi } from 'vitest';
import { pasteEvent, stubClipboardEvents } from '../clipboardPaste';

describe('clipboardPaste', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('builds a cancelable paste event of the stubbed ClipboardEvent class that holds the given formats', () => {
    stubClipboardEvents();

    const event = pasteEvent({ 'text/html': '<p>a</p>' });
    const data = (event as ClipboardEvent).clipboardData;

    expect(event).toBeInstanceOf(ClipboardEvent);
    expect([event.type, event.cancelable]).toEqual(['paste', true]);
    expect(data?.types).toEqual(['text/html']);
    expect([data?.getData('text/html'), data?.getData('text/plain')]).toEqual([
      '<p>a</p>',
      '',
    ]);
  });
});
