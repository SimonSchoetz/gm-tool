export const getFadeGain = (
  direction: 'in' | 'out',
  progress: number,
): number => {
  const angle = (Math.min(Math.max(progress, 0), 1) * Math.PI) / 2;
  return direction === 'in' ? Math.sin(angle) : Math.cos(angle);
};
