// A newly ticked id goes last, so the list keeps the order of ticking.
export const toggleTickedId = (ids: string[], id: string): string[] =>
  ids.includes(id) ? ids.filter((ticked) => ticked !== id) : [...ids, id];
