import { ReactNode } from 'react';
import { FCProps } from '@/types/fcProps.type';
import { AudioPlayerProvider } from '../AudioPlayerProvider';
import { DeleteDialogProvider } from '../DeleteDialogProvider';
import { PinnedPopupsProvider } from '../PinnedPopupsProvider';

type Props = { children: ReactNode };

export const AppProviders: FCProps<Props> = ({ children }) => (
  <AudioPlayerProvider>
    <DeleteDialogProvider>
      <PinnedPopupsProvider>{children}</PinnedPopupsProvider>
    </DeleteDialogProvider>
  </AudioPlayerProvider>
);
