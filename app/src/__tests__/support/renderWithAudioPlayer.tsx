import type { ReactNode } from 'react';
import { render } from '@testing-library/react';
import { TanstackQueryClientProvider } from '@/data-access-layer';
import { AudioPlayerProvider } from '@/providers/AudioPlayerProvider';

export const renderWithAudioPlayer = (ui: ReactNode) =>
  render(
    <TanstackQueryClientProvider>
      <AudioPlayerProvider>{ui}</AudioPlayerProvider>
    </TanstackQueryClientProvider>,
  );
