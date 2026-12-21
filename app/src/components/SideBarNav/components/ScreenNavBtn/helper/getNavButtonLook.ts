export const getNavButtonLook = (
  isDisabled: boolean,
  isAtTarget: boolean,
): 'idle' | 'active' | 'disabled' => {
  if (isDisabled) return 'disabled';
  return isAtTarget ? 'active' : 'idle';
};
