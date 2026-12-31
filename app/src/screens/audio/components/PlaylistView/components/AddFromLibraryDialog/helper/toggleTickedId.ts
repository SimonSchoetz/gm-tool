export const toggleTickedId = (ids: string[], id: string): string[] =>
  ids.includes(id) ? ids.filter((ticked) => ticked !== id) : [...ids, id];
