// The computed value of a custom property keeps the whitespace written around it, so it is trimmed.
export const getColor = (varName: string): string => {
  return getComputedStyle(document.documentElement)
    .getPropertyValue(varName)
    .trim();
};
