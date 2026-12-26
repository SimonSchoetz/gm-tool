import { createFileRoute } from '@tanstack/react-router';
import { AudioScreen } from '@/screens';

export const Route = createFileRoute('/audio')({
  component: AudioScreen,
});
