import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ReorderableNavList } from '../ReorderableNavList';

const onSelect = vi.fn();
const onReorder = vi.fn();
const scrollIntoView = vi.fn();

// Applies each save, as the data layer's cache write does.
const StatefulList = ({ labels }: { labels: string[] }) => {
  const [ids, setIds] = useState(labels);
  return (
    <ReorderableNavList
      items={ids.map((id) => ({ id, label: id, isChecked: false }))}
      activeId={null}
      onSelect={onSelect}
      onReorder={(orderedIds) => {
        onReorder(orderedIds);
        setIds(orderedIds);
      }}
      newItem={null}
      newItemRef={null}
      menuZIndex={null}
    />
  );
};

const renderList = (labels: string[] = ['First', 'Second', 'Third']) =>
  render(<StatefulList labels={labels} />);

const handleOf = (label: string) =>
  screen.getByRole('button', { name: `Reorder ${label}` });

const entry = (name: string) => screen.getByRole('menuitem', { name });

const queryMenu = () => screen.queryByRole('menu');

// dnd-kit keeps its document click listener for 50 ms after a drag ends.
const waitOutDrag = () =>
  new Promise((resolve) => {
    setTimeout(resolve, 60);
  });

describe('ReorderableNavList move menu', () => {
  beforeEach(() => {
    onSelect.mockReset();
    onReorder.mockReset();
    scrollIntoView.mockReset();
    Element.prototype.scrollIntoView = scrollIntoView;
  });

  afterEach(() => {
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
  });

  it('opens on a click of the handle without selecting the row, with the moves that change nothing disabled', async () => {
    const user = userEvent.setup();
    renderList();

    await user.click(handleOf('First'));

    expect(entry('Move to top')).toBeDisabled();
    expect(entry('Move up')).toBeDisabled();
    expect(entry('Move down')).toBeEnabled();
    expect(entry('Move to bottom')).toBeEnabled();
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('saves the chosen order and closes, without scrolling after a mouse choice', async () => {
    const user = userEvent.setup();
    renderList();

    await user.click(handleOf('First'));
    await user.click(entry('Move to bottom'));

    expect(onReorder.mock.calls).toEqual([[['Second', 'Third', 'First']]]);
    expect(queryMenu()).not.toBeInTheDocument();
    expect(scrollIntoView).not.toHaveBeenCalled();
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('closes without a save on Escape and on a click elsewhere', async () => {
    const user = userEvent.setup();
    renderList();

    await user.click(handleOf('Second'));
    await user.keyboard('{Escape}');
    expect(queryMenu()).not.toBeInTheDocument();

    await user.click(handleOf('Second'));
    await user.click(document.body);
    expect(queryMenu()).not.toBeInTheDocument();
    expect(onReorder).not.toHaveBeenCalled();
  });

  it('opens on Enter with the focus on the first enabled entry, keeps arrows and Tab in the menu, and returns the focus to the moved row', async () => {
    const user = userEvent.setup();
    renderList();

    handleOf('First').focus();
    await user.keyboard('{Enter}');
    expect(entry('Move down')).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(entry('Move to bottom')).toHaveFocus();
    await user.tab();
    expect(entry('Move down')).toHaveFocus();
    await user.tab({ shift: true });
    expect(entry('Move to bottom')).toHaveFocus();
    await user.keyboard('{Enter}');

    expect(onReorder.mock.calls).toEqual([[['Second', 'Third', 'First']]]);
    expect(handleOf('First')).toHaveFocus();
    expect(scrollIntoView.mock.contexts).toEqual([handleOf('First')]);
  });

  it('puts the focus back on the handle when Escape closes a menu opened by keyboard', async () => {
    const user = userEvent.setup();
    renderList();

    handleOf('Second').focus();
    await user.keyboard('{Enter}');
    await user.keyboard('{Escape}');

    expect(queryMenu()).not.toBeInTheDocument();
    expect(handleOf('Second')).toHaveFocus();
  });

  it('keeps the focus on the handle of the only row, and Enter closes its menu', async () => {
    const user = userEvent.setup();
    renderList(['Only']);

    handleOf('Only').focus();
    await user.keyboard('{Enter}');
    expect(entry('Move down')).toBeDisabled();
    expect(handleOf('Only')).toHaveFocus();
    await user.keyboard('{Enter}');

    expect(queryMenu()).not.toBeInTheDocument();
  });

  it('ignores a repeated Enter on the handle and on an entry', async () => {
    const user = userEvent.setup();
    renderList();

    fireEvent.keyDown(handleOf('Second'), { key: 'Enter', repeat: true });
    expect(queryMenu()).not.toBeInTheDocument();

    handleOf('Second').focus();
    await user.keyboard('{Enter}');

    expect(
      fireEvent.keyDown(entry('Move to top'), { key: 'Enter', repeat: true }),
    ).toBe(false);
  });

  it('picks the row up on Space instead of opening the menu', async () => {
    const user = userEvent.setup();
    renderList();

    handleOf('Second').focus();
    await user.keyboard(' ');

    expect(handleOf('Second')).toHaveAttribute('aria-pressed', 'true');
    expect(queryMenu()).not.toBeInTheDocument();

    await user.keyboard('{Escape}');
    await waitOutDrag();
  });

  it('opens no menu when a cancelled drag is released over the handle', async () => {
    const user = userEvent.setup();
    renderList();
    const handle = handleOf('Second');

    await user.pointer([
      { keys: '[MouseLeft>]', target: handle },
      { target: handle, coords: { clientX: 0, clientY: 20 } },
    ]);
    await user.keyboard('{Escape}');
    await waitOutDrag();
    await user.pointer({ keys: '[/MouseLeft]', target: handle });

    expect(queryMenu()).not.toBeInTheDocument();
  });
});
