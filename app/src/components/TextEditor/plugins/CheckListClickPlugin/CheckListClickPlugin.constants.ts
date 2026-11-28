// How far Lexical's check list widens its press window for a touch press, on each side of the item edge it tests (`clickAreaPadding` in `@lexical/list`). Lexical ticks an editable editor through that window, so a read-only editor has to tick through the same one.
export const LEXICAL_TOUCH_CLICK_AREA_PADDING = 32;

// A click on an item this soon after a touch `pointerup` ticked it is that tap's own click, which must not tick it again.
export const TOUCH_DEDUP_WINDOW_MS = 500;
