import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AnchoredPopup } from '../AnchoredPopup';

const getAnchorRect = () => new DOMRect();

describe('AnchoredPopup', () => {
  it('stays open for a press in a popup opened from inside it, and closes for a press elsewhere', async () => {
    const onDismiss = vi.fn();
    const user = userEvent.setup();
    render(
      <AnchoredPopup getAnchorRect={getAnchorRect} onDismiss={onDismiss}>
        <AnchoredPopup getAnchorRect={getAnchorRect}>
          <button type='button'>Inner</button>
        </AnchoredPopup>
      </AnchoredPopup>,
    );

    await user.click(screen.getByRole('button', { name: 'Inner' }));
    expect(onDismiss).not.toHaveBeenCalled();

    await user.click(document.body);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
