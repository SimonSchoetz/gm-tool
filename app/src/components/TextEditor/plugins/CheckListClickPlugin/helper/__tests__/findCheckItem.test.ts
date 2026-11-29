import { describe, expect, it } from 'vitest';
import { findCheckItem } from '../findCheckItem';
import { listItemAt } from './support/listItemDom';

const EDGES = { left: 100, right: 400 };

describe('findCheckItem', () => {
  it('takes an item of a check list', () => {
    const item = listItemAt('check', EDGES);

    expect(findCheckItem(item)).toBe(item);
  });

  it('rejects the text inside an item, no target and an item outside any list', () => {
    const item = listItemAt('check', EDGES);
    const text = document.createElement('span');
    item.append(text);

    expect(findCheckItem(text)).toBeNull();
    expect(findCheckItem(null)).toBeNull();
    expect(findCheckItem(document.createElement('li'))).toBeNull();
  });

  it.each(['bullet', 'number'] as const)(
    'rejects an item of a %s list',
    (listType) => {
      expect(findCheckItem(listItemAt(listType, EDGES))).toBeNull();
    },
  );

  it.each(['ul', 'ol'])(
    'rejects a nesting wrapper, which holds only a sub-list in a %s',
    (tag) => {
      const wrapper = listItemAt('check', EDGES);
      wrapper.append(document.createElement(tag));

      expect(findCheckItem(wrapper)).toBeNull();
    },
  );
});
