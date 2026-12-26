import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type * as settingsDb from '@db/_settings';
import type { DeleteDialog } from '@/components/DeleteDialog/DeleteDialog';
import { queryClient, TanstackQueryClientProvider } from '@/data-access-layer';
import { DeleteDialogProvider } from '../DeleteDialogProvider';
import { useDeleteDialog } from '../useDeleteDialog';

const getSetting = vi.hoisted(() => vi.fn<typeof settingsDb.getSetting>());
const updateSetting = vi.hoisted(() =>
  vi.fn<typeof settingsDb.updateSetting>(),
);

vi.mock('@db/_settings', () => ({ getSetting, updateSetting }));

type DialogProps = React.ComponentProps<typeof DeleteDialog>;

const Opener = ({ dialog }: { dialog: DialogProps }) => {
  const { openDeleteDialog } = useDeleteDialog();

  const open = () => {
    openDeleteDialog(dialog);
  };

  return <button onClick={open}>Open</button>;
};

const renderOpener = (dialog: DialogProps) =>
  render(
    <DeleteDialogProvider>
      <Opener dialog={dialog} />
    </DeleteDialogProvider>,
    { wrapper: TanstackQueryClientProvider },
  );

describe('DeleteDialogProvider', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    queryClient.clear();
    getSetting.mockResolvedValue(null);
    updateSetting.mockReset().mockResolvedValue();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('puts the focus of the one-click dialog on the dialog itself, so an Enter held down confirms nothing and one Tab reaches CONFIRM', async () => {
    const user = userEvent.setup();
    const onDeletionConfirm = vi.fn();
    renderOpener({ name: 'Goblin', oneClickConfirm: true, onDeletionConfirm });

    await user.click(screen.getByRole('button', { name: 'Open' }));

    expect(screen.getByRole('group', { name: 'Delete Goblin' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onDeletionConfirm).not.toHaveBeenCalled();
    await user.tab();
    expect(screen.getByRole('button', { name: 'CONFIRM' })).toHaveFocus();
  });

  it('puts the focus of the typed dialog in its text field', async () => {
    const user = userEvent.setup();
    renderOpener({
      name: 'Goblin',
      oneClickConfirm: false,
      onDeletionConfirm: vi.fn(),
    });

    await user.click(screen.getByRole('button', { name: 'Open' }));

    expect(screen.getByRole('textbox')).toHaveFocus();
  });

  it('returns the focus to the control that opened the dialog when it is closed without deleting', async () => {
    const user = userEvent.setup();
    const onDeletionConfirm = vi.fn();
    renderOpener({ name: 'Goblin', oneClickConfirm: true, onDeletionConfirm });
    const opener = screen.getByRole('button', { name: 'Open' });

    await user.click(opener);
    await user.keyboard('{Escape}');

    expect(opener).toHaveFocus();
    expect(onDeletionConfirm).not.toHaveBeenCalled();
  });

  it('takes the focus off CONFIRM before the confirm handler runs, and leaves it off while the dialog closes', async () => {
    const user = userEvent.setup();
    let focusedWhenConfirmed: Element | null = null;
    const onDeletionConfirm = vi.fn(() => {
      focusedWhenConfirmed = document.activeElement;
    });
    renderOpener({ name: 'Goblin', oneClickConfirm: true, onDeletionConfirm });

    await user.click(screen.getByRole('button', { name: 'Open' }));
    await user.tab();
    await user.keyboard('{Enter}');

    expect(onDeletionConfirm).toHaveBeenCalledTimes(1);
    expect(focusedWhenConfirmed).toBe(document.body);
    expect(screen.getByRole('button', { name: 'CONFIRM' })).not.toHaveFocus();
  });
});
