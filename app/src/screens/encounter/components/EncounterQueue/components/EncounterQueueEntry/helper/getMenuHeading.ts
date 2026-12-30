export const getMenuHeading = (blockSize: number): string | null =>
  blockSize > 1 ? `${blockSize} selected entries` : null;
