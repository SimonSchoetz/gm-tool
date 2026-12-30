export const getAddButtonLabel = (tickedCount: number): string => {
  if (tickedCount === 0) return 'Add tracks';
  return tickedCount === 1 ? 'Add 1 track' : `Add ${tickedCount} tracks`;
};
