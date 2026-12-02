// Node host — evaluated by the seed's own Vite server, which aliases `nanoid` to this file (seedDatabase.ts), so every id the seed's service calls generate is the next of a fixed sequence instead of a random one: the seed creates its rows in the same order at every start, so each row gets the same id again. The count lives as long as the module instance, which each seed server evaluates anew.

let issuedIds = 0;

// As long as a real nanoid and made of the same alphabet, so an image named after it passes the dev data server's file name check. Takes no size argument, because db/util/generate-id.ts, the only caller in the seed server, passes none.
// eslint-disable-next-line local/no-unused-exports -- the seed's Vite server aliases `nanoid` to this file, so db/util/generate-id.ts imports it as `nanoid`
export const nanoid = (): string => {
  issuedIds += 1;
  return `seed-${String(issuedIds).padStart(16, '0')}`;
};
