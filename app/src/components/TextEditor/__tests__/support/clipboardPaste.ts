import { vi } from 'vitest';

// jsdom has no DragEvent and no ClipboardEvent, which Lexical's paste handler checks for, so the globals are plain events and a paste event is an instance of the second.
class TestClipboardEvent extends Event {}

// A test that pastes calls this before the paste and `vi.unstubAllGlobals()` after it.
export const stubClipboardEvents = () => {
  vi.stubGlobal('DragEvent', class extends Event {});
  vi.stubGlobal('ClipboardEvent', TestClipboardEvent);
};

// A paste event that carries the clipboard formats given, as the browser's clipboard does.
export const pasteEvent = (formats: Record<string, string>) => {
  const event = new TestClipboardEvent('paste', { cancelable: true });
  Object.defineProperty(event, 'clipboardData', {
    value: {
      types: Object.keys(formats),
      files: [],
      getData: (type: string) => formats[type] ?? '',
    },
  });
  return event;
};
