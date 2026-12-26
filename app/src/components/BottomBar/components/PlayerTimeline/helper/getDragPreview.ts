export type Drag = { trackId: string; seconds: number | null };

export const getDragPreview = (
  drag: Drag | null,
  loadedTrackId: string | null,
): number | null => (drag?.trackId === loadedTrackId ? drag.seconds : null);
