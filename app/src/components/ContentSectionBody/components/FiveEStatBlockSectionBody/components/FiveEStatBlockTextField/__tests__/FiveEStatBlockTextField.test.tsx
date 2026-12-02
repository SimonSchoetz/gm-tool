import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { queryClient, TanstackQueryClientProvider } from '@/data-access-layer';
import { FiveEStatBlockTextField } from '../FiveEStatBlockTextField';

vi.mock('@db/_settings', () => ({ getSetting: () => Promise.resolve(null) }));

describe('FiveEStatBlockTextField', () => {
  beforeEach(() => {
    queryClient.clear();
  });

  it('saves the typed text under the field key without trimming a trailing space', async () => {
    const saveField = vi.fn();
    render(
      <FiveEStatBlockTextField
        saveField={saveField}
        field='speed'
        label='Speed:'
        placeholder='30, Fly 60'
        savedValue=''
        readOnly={false}
      />,
      { wrapper: TanstackQueryClientProvider },
    );

    await userEvent.setup().type(screen.getByLabelText('Speed:'), '30 ');

    expect(saveField).toHaveBeenLastCalledWith('speed', '30 ');
  });

  it('renders nothing, label included, for a read-only field with blank text', () => {
    render(
      <FiveEStatBlockTextField
        saveField={vi.fn()}
        field='speed'
        label='Speed:'
        placeholder='30, Fly 60'
        savedValue='  '
        readOnly={true}
      />,
      { wrapper: TanstackQueryClientProvider },
    );

    expect(screen.queryByText('Speed:')).not.toBeInTheDocument();
  });
});
