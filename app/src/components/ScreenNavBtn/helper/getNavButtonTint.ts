export const getNavButtonTint = (
  variant: 'icon' | null,
  textColor: string,
): string | null => (variant === 'icon' ? null : textColor);
