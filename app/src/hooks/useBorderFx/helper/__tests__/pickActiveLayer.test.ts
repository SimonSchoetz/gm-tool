import { beforeEach, describe, expect, it } from 'vitest';
import { pickActiveLayer } from '../pickActiveLayer';

const dialog = (id: string) =>
  `<div id="${id}" role="dialog" aria-modal="true"></div>`;

describe('pickActiveLayer', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('is nothing while no modal dialog is open', () => {
    document.body.innerHTML = '<div role="dialog"></div>';

    expect(pickActiveLayer(document)).toBeNull();
  });

  it('is the last modal dialog in the document, which lies on top', () => {
    document.body.innerHTML =
      dialog('lowest') + dialog('middle') + dialog('top');

    expect(pickActiveLayer(document)?.id).toBe('top');
  });
});
