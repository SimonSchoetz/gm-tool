import { createFileRoute } from '@tanstack/react-router';

// No component: `AudioScreen`, the parent route's, reads which of its views the path names.
export const Route = createFileRoute('/audio/tracks')({});
