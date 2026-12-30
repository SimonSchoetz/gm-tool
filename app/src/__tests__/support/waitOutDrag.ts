// dnd-kit keeps its document click listener, which swallows the click that follows a drag, for 50 ms after the drag ends.
export const waitOutDrag = () =>
  new Promise((resolve) => {
    setTimeout(resolve, 60);
  });
