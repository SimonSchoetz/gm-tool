import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { queryClient, TanstackQueryClientProvider } from '@/data-access-layer';
import { TextEditingSection } from '../TextEditingSection';

const updateSetting = vi.hoisted(() => vi.fn());

vi.mock('@db/_settings', () => ({
  getSetting: () => Promise.resolve(null),
  updateSetting,
}));

describe('TextEditingSection', () => {
  beforeEach(() => {
    queryClient.clear();
    updateSetting.mockReset().mockResolvedValue(undefined);
  });

  it.each([
    ['Autocorrect', 'autocorrect'],
    ['Auto-Capitalization', 'autoCapitalization'],
  ])(
    'saves only the %s setting as off when its toggle is clicked',
    async (label, key) => {
      render(<TextEditingSection />, { wrapper: TanstackQueryClientProvider });

      expect(
        await screen.findByRole('button', { name: `${label}: Enabled` }),
      ).toHaveTextContent(/^Enabled$/);

      // A click on the row's text reaches its toggle, which the label wraps.
      await userEvent.setup().click(screen.getByText(label));

      await waitFor(() => {
        expect(updateSetting).toHaveBeenCalledTimes(1);
      });
      expect(updateSetting).toHaveBeenCalledWith(key, { enabled: false });
    },
  );
});
