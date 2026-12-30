export const getMenuStep = (key: string, shiftKey: boolean): 1 | -1 | null => {
  if (key === 'ArrowDown') return 1;
  if (key === 'ArrowUp') return -1;
  if (key !== 'Tab') return null;
  return shiftKey ? -1 : 1;
};
