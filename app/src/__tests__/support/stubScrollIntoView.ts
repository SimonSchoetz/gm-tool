import { onTestFinished } from 'vitest';

export const stubScrollIntoView = (stub: Element['scrollIntoView']) => {
  Element.prototype.scrollIntoView = stub;
  onTestFinished(() => {
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
  });
};
