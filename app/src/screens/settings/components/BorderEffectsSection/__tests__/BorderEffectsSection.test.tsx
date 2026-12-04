import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { queryClient, TanstackQueryClientProvider } from '@/data-access-layer';
import { BorderEffectsSection } from '../BorderEffectsSection';

const updateSetting = vi.hoisted(() => vi.fn());

vi.mock('@db/_settings', () => ({
  getSetting: () => Promise.resolve(null),
  updateSetting,
}));

describe('BorderEffectsSection', () => {
  beforeEach(() => {
    queryClient.clear();
    updateSetting.mockReset().mockResolvedValue(undefined);
  });

  it.each([
    ['Glow', 'borderGlow'],
    ['Motion', 'borderMotion'],
  ])(
    'saves only the %s setting as off when its toggle is clicked',
    async (label, key) => {
      render(<BorderEffectsSection />, {
        wrapper: TanstackQueryClientProvider,
      });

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
