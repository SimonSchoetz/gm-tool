import { describe, expect, it } from 'vitest';
import { act, createEvent, fireEvent, screen } from '@testing-library/react';
import { $createListItemNode, $createListNode } from '@lexical/list';
import {
  $createTextNode,
  $getRoot,
  SKIP_DOM_SELECTION_TAG,
  type LexicalEditor,
} from 'lexical';
import { mountEditor, updateEditor } from '../../__tests__/support/mountEditor';
import { TOUCH_DEDUP_WINDOW_MS } from '../CheckListClickPlugin.constants';
import { CheckListClickPlugin } from '../CheckListClickPlugin';

// jsdom lays nothing out, so every item reports its edges at 0: a press at a negative x is on the checkbox drawn left of the item, and one at a positive x is on the item.
const ON_BOX = { clientX: -10 };
const ON_ITEM = { clientX: 8 };
// Far enough from both edges to lie outside the window a touch press is accepted in.
const OUTSIDE_TOUCH_WINDOW = { clientX: 200 };

const item = (checked: boolean, text: string) =>
  $createListItemNode(checked).append($createTextNode(text));

// A check list with an unchecked item, a checked one and a wrapper holding a nested unchecked item, then a bullet list with one item.
const mountLists = (editable = true): LexicalEditor => {
  const editor = mountEditor(<CheckListClickPlugin />);
  updateEditor(editor, () => {
    $getRoot()
      .clear()
      .append(
        $createListNode('check').append(
          item(false, 'open item'),
          item(true, 'done item'),
          $createListItemNode().append(
            $createListNode('check').append(item(false, 'nested item')),
          ),
        ),
        $createListNode('bullet').append(
          $createListItemNode().append($createTextNode('bullet item')),
        ),
      );
  });
  act(() => {
    editor.setEditable(editable);
  });
  return editor;
};

const listItemHolding = (text: string): HTMLElement => {
  const listItem = screen.getByText(text).closest('li');
  if (listItem === null) throw new Error(`No list item holds ${text}`);
  return listItem;
};

const nestingWrapper = (): HTMLElement => {
  const wrapper =
    listItemHolding('nested item').parentElement?.closest('li') ?? null;
  if (wrapper === null) throw new Error('The nested list has no wrapper item');
  return wrapper;
};

// The checked state of every item of the saved lists, by its text; an item without one, a bullet item or a wrapper, is left out.
const savedTicks = (editor: LexicalEditor): Record<string, boolean> => {
  type Saved = { checked?: boolean; text?: string; children?: Saved[] };
  const ticks: Record<string, boolean> = {};
  const visit = ({ checked, children = [] }: Saved) => {
    const text = children[0]?.text;
    if (checked !== undefined && text !== undefined) ticks[text] = checked;
    children.forEach(visit);
  };
  visit(editor.getEditorState().toJSON().root as Saved);
  return ticks;
};

const UNTOUCHED = {
  'open item': false,
  'done item': true,
  'nested item': false,
};

// Lets Lexical commit the update a listener queued.
const settle = () => act(() => Promise.resolve());

const click = async (target: HTMLElement, init: MouseEventInit) => {
  fireEvent.click(target, init);
  await settle();
};

// Dispatches an event stamped `time`, since the plugin compares the times of a tap's two events.
const dispatchAt = async (time: number, target: HTMLElement, event: Event) => {
  Object.defineProperty(event, 'timeStamp', { value: time });
  fireEvent(target, event);
  await settle();
};

const touchUpAt = (
  time: number,
  target: HTMLElement,
  init: PointerEventInit = ON_BOX,
) =>
  dispatchAt(
    time,
    target,
    createEvent.pointerUp(target, { pointerType: 'touch', ...init }),
  );

// The click a browser synthesizes after a tap, reported as a mouse's, as iOS does.
const tapClickAt = (time: number, target: HTMLElement) =>
  dispatchAt(
    time,
    target,
    new PointerEvent('click', {
      bubbles: true,
      cancelable: true,
      pointerType: 'mouse',
      ...ON_BOX,
    }),
  );

describe.each([
  ['an editable', true],
  ['a read-only', false],
])('CheckListClickPlugin in %s editor', (_, editable) => {
  it('ticks an item on a click on its checkbox and unticks it on the next, nested items too', async () => {
    const editor = mountLists(editable);

    await click(listItemHolding('open item'), ON_BOX);
    await click(listItemHolding('nested item'), ON_BOX);

    expect(savedTicks(editor)).toEqual({
      ...UNTOUCHED,
      'open item': true,
      'nested item': true,
    });
    expect(listItemHolding('open item')).toBeChecked();

    await click(listItemHolding('open item'), ON_BOX);
    await click(listItemHolding('nested item'), ON_BOX);

    expect(savedTicks(editor)).toEqual(UNTOUCHED);
  });

  it('leaves every item as it is on a click right of its checkbox, on the item or its text', async () => {
    const editor = mountLists(editable);

    await click(listItemHolding('open item'), ON_ITEM);
    await click(listItemHolding('open item'), { clientX: 0 });
    await click(screen.getByText('open item'), ON_ITEM);
    await click(listItemHolding('done item'), ON_ITEM);

    expect(savedTicks(editor)).toEqual(UNTOUCHED);
  });
});

describe('CheckListClickPlugin', () => {
  it('ticks nothing on a click left of a nesting wrapper or of a bullet item', async () => {
    const editor = mountLists();
    const before = editor.getEditorState().toJSON();

    await click(nestingWrapper(), ON_BOX);
    await click(listItemHolding('bullet item'), ON_BOX);

    expect(editor.getEditorState().toJSON()).toEqual(before);
  });

  it('ticks nothing, and fails nothing, on a list item in a check list that the editor does not hold', async () => {
    const editor = mountLists();
    const stray = document.createElement('li');
    listItemHolding('open item').parentElement?.append(stray);

    await click(stray, ON_BOX);

    expect(savedTicks(editor)).toEqual(UNTOUCHED);
  });

  it('ticks on a click stamped within a dedup window of the page opening, with no tap before it', async () => {
    const editor = mountLists();
    const target = listItemHolding('open item');

    await dispatchAt(1, target, createEvent.click(target, ON_BOX));

    expect(savedTicks(editor)).toEqual({ ...UNTOUCHED, 'open item': true });
  });

  it('keeps a mouse or pen press on a checkbox from moving the focus or caret, before anything below the editor sees it', () => {
    mountLists();
    const target = listItemHolding('open item');
    const preventedWhenSeen: boolean[] = [];
    for (const type of ['mousedown', 'pointerdown']) {
      target.addEventListener(type, (event) => {
        preventedWhenSeen.push(event.defaultPrevented);
      });
    }

    fireEvent.mouseDown(target, ON_BOX);
    fireEvent.pointerDown(target, { pointerType: 'pen', ...ON_BOX });

    expect(preventedWhenSeen).toEqual([true, true]);
  });

  it('lets a press right of the checkbox and a touch pointerdown through', () => {
    mountLists();
    const target = listItemHolding('open item');

    expect(
      [
        fireEvent.mouseDown(target, ON_ITEM),
        fireEvent.pointerDown(target, { pointerType: 'mouse', ...ON_ITEM }),
        fireEvent.pointerDown(target, { pointerType: 'touch', ...ON_BOX }),
      ],
      // fireEvent returns false when a listener prevented the default.
    ).toEqual([true, true, true]);
  });

  it('prevents the default of a click it ticks on and of no other', () => {
    mountLists();
    const target = listItemHolding('open item');

    expect(fireEvent.click(target, ON_ITEM)).toBe(true);
    expect(fireEvent.click(target, ON_BOX)).toBe(false);
  });

  it('ticks a right-to-left item on a click left of it and not on one right of it', async () => {
    const editor = mountLists();
    const target = listItemHolding('open item');
    target.dir = 'rtl';

    await click(target, ON_ITEM);

    expect(savedTicks(editor)).toEqual(UNTOUCHED);

    await click(target, ON_BOX);

    expect(savedTicks(editor)).toEqual({ ...UNTOUCHED, 'open item': true });
  });

  it('ticks a read-only editor once per tap: on the touch pointerup, and not again on the click that follows', async () => {
    const editor = mountLists(false);
    const target = listItemHolding('open item');

    await touchUpAt(1000, target);

    expect(savedTicks(editor)).toEqual({ ...UNTOUCHED, 'open item': true });

    await tapClickAt(1000 + TOUCH_DEDUP_WINDOW_MS - 1, target);

    expect(savedTicks(editor)).toEqual({ ...UNTOUCHED, 'open item': true });
  });

  it('leaves a tap on an editable editor to Lexical, ticking on neither its pointerup nor its click', async () => {
    const editor = mountLists();
    const target = listItemHolding('open item');

    await touchUpAt(1000, target);
    await tapClickAt(1001, target);

    expect(savedTicks(editor)).toEqual(UNTOUCHED);
  });

  it('ticks on a click that comes a whole dedup window after a tap, and on another item at once', async () => {
    const editor = mountLists();
    const tapped = listItemHolding('open item');

    await touchUpAt(1000, tapped);
    await tapClickAt(1001, listItemHolding('nested item'));
    await tapClickAt(1000 + TOUCH_DEDUP_WINDOW_MS, tapped);

    expect(savedTicks(editor)).toEqual({
      ...UNTOUCHED,
      'open item': true,
      'nested item': true,
    });
  });

  it('ticks nothing on a touch outside the window, and does not skip the click that follows it', async () => {
    const editor = mountLists(false);
    const target = listItemHolding('open item');

    await touchUpAt(1000, target, OUTSIDE_TOUCH_WINDOW);

    expect(savedTicks(editor)).toEqual(UNTOUCHED);

    await tapClickAt(1001, target);

    expect(savedTicks(editor)).toEqual({ ...UNTOUCHED, 'open item': true });
  });

  it('ticks nothing on the pointerup of a mouse', async () => {
    const editor = mountLists(false);

    await touchUpAt(1000, listItemHolding('open item'), {
      pointerType: 'mouse',
      ...ON_BOX,
    });

    expect(savedTicks(editor)).toEqual(UNTOUCHED);
  });

  it('marks each of its ticks, and no other update, to leave the focus and caret where they are', async () => {
    const editor = mountLists(false);
    const skipsSelection: boolean[] = [];
    editor.registerUpdateListener(({ tags }) => {
      skipsSelection.push(tags.has(SKIP_DOM_SELECTION_TAG));
    });

    await click(listItemHolding('open item'), ON_BOX);
    await touchUpAt(1000, listItemHolding('nested item'));
    updateEditor(editor, () => {
      $getRoot().append($createListNode('bullet').append(item(false, 'later')));
    });

    expect(skipsSelection).toEqual([true, true, false]);
  });
});
