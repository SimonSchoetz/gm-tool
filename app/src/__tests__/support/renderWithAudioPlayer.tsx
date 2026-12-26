import type { ReactNode } from 'react';
import { render } from '@testing-library/react';
import { TanstackQueryClientProvider } from '@/data-access-layer';
import { AudioPlayerProvider } from '@/providers/AudioPlayerProvider';

// Renders below the app's query client and the player, as the app does; a test that needs the player also installs `stubMediaElement`.
export const renderWithAudioPlayer = (ui: ReactNode) =>
  render(
    <TanstackQueryClientProvider>
      <AudioPlayerProvider>{ui}</AudioPlayerProvider>
    </TanstackQueryClientProvider>,
  );
