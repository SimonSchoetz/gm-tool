import { useState } from 'react';
import { createPortal } from 'react-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { stubResizeObserver } from '@/__tests__/support/stubResizeObserver';
import { MentionPopup, type PopupMode } from '../MentionPopup';

const navigateSpy = vi.hoisted(() => vi.fn());

vi.mock('../components/MentionPopupContent', async () => {
  const { MentionPopupHeader } = await vi.importActual<{
    MentionPopupHeader: () => React.ReactNode;
  }>('../components/MentionPopupHeader/MentionPopupHeader');
  const { useMentionPopupHeader } = await vi.importActual<{
    useMentionPopupHeader: () => { zIndex: number | null };
  }>('../hooks/useMentionPopupHeader');
  return {
    MentionPopupContent: () => {
      const [isButtonShown, setIsButtonShown] = useState(true);
      const header = useMentionPopupHeader();
      return (
        <>
          <MentionPopupHeader />
          <span>{`z-index ${String(header.zIndex)}`}</span>
          <button>inside</button>
          {isButtonShown && (
            <button
              onClick={() => {
                setIsButtonShown(false);
              }}
            >
              vanishing
            </button>
          )}
          {createPortal(<button>portaled</button>, document.body)}
        </>
      );
    },
  };
});

vi.mock('@/data-access-layer', () => ({
  useMentionEntityData: () => ({ deleted: false }),
}));

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => navigateSpy,
}));

const renderPopup = (mode: PopupMode) => {
  const onRemove = vi.fn();
  render(
    <MentionPopup
      entityId='goblin'
      entityType='npc'
      adventureId={null}
      name='Goblin'
      position={{ x: 10, y: 20 }}
      placement='below'
      mode={mode}
      onRemove={onRemove}
    />,
  );
  return { onRemove, user: userEvent.setup() };
};

beforeEach(() => {
  stubResizeObserver();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('MentionPopup dismissal', () => {
  it.each(['inside', 'vanishing', 'portaled'])(
    'stays open on a click on the %s button, even when the button is gone or portaled out of the popup',
    async (name) => {
      const { onRemove, user } = renderPopup('click');

      await user.click(screen.getByRole('button', { name }));

      expect(onRemove).not.toHaveBeenCalled();
    },
  );

  it('closes a click-opened popup on a click outside', async () => {
    const { onRemove, user } = renderPopup('click');

    await user.click(document.body);

    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it('closes a click-opened popup on Escape', async () => {
    const { onRemove, user } = renderPopup('click');

    await user.keyboard('{Escape}');

    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it('stays open when the pointer leaves a click-opened popup', async () => {
    const { onRemove, user } = renderPopup('click');

    await user.unhover(screen.getByRole('button', { name: 'inside' }));

    expect(onRemove).not.toHaveBeenCalled();
  });

  it('closes a hover popup when the pointer leaves it', async () => {
    const { onRemove, user } = renderPopup('hover');

    await user.hover(screen.getByRole('button', { name: 'inside' }));
    await user.unhover(screen.getByRole('button', { name: 'inside' }));

    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it('ignores Escape on a pinned popup', async () => {
    const { onRemove, user } = renderPopup('pinned');

    await user.keyboard('{Escape}');
    await user.click(document.body);

    expect(onRemove).not.toHaveBeenCalled();
  });
});

type PopupProps = Partial<React.ComponentProps<typeof MentionPopup>>;

const renderConfigured = (props: PopupProps = {}) => {
  const onRemove = vi.fn();
  render(
    <MentionPopup
      entityId='goblin'
      entityType='npcs'
      adventureId={null}
      name='Goblin'
      position={{ x: 10, y: 20 }}
      placement='below'
      mode='click'
      onRemove={onRemove}
      {...props}
    />,
  );
  return { onRemove, user: userEvent.setup() };
};

describe('MentionPopup header actions', () => {
  beforeEach(() => {
    navigateSpy.mockClear();
  });

  it('closes the popup and navigates to the entity page on Navigate to entity', async () => {
    const { onRemove, user } = renderConfigured({ adventureId: 'adventure-1' });

    await user.click(
      screen.getByRole('button', { name: 'Navigate to entity' }),
    );

    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(navigateSpy).toHaveBeenCalledWith({
      to: '/adventure/adventure-1/npc/goblin',
    });
  });

  it('asks to pin the popup on Pin popup', async () => {
    const onPin = vi.fn();
    const { user } = renderConfigured({ mode: 'hover', onPin });

    await user.click(screen.getByRole('button', { name: 'Pin popup' }));

    expect(onPin).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['gives the content the stacking order of the popup', 1234, 'z-index 1234'],
    [
      'gives the content no stacking order when the popup has none',
      null,
      'z-index null',
    ],
  ])('%s', (_name, zIndex, shown) => {
    renderConfigured(zIndex === null ? {} : { zIndex });

    expect(screen.getByText(shown)).toBeInTheDocument();
  });
});
