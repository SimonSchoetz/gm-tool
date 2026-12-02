import type { LexicalEditor, LexicalNode } from 'lexical';
import { makeEditor } from './editorFixtures';

const rootElements: HTMLElement[] = [];

// An editor rendered into an element of the document, so its blocks have elements and computed styles. `removeRenderedEditors` takes them out of the document again.
export const renderedEditor = (build: () => LexicalNode[]): LexicalEditor => {
  const rootElement = document.createElement('div');
  document.body.appendChild(rootElement);
  rootElements.push(rootElement);
  return makeEditor(build, rootElement);
};

export const removeRenderedEditors = (): void => {
  rootElements.splice(0).forEach((element) => {
    element.remove();
  });
};
