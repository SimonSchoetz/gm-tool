import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { stubResizeObserver } from '@/__tests__/support/stubResizeObserver';
import { useScrollEdgeFadeSync } from '../useScrollEdgeFadeSync';

const NO_OVERFLOW_ATTRIBUTE = 'data-scroll-edge-fade-no-overflow';
const ROW_HEIGHT = 30;
const AREA_HEIGHT = 200;

let resizeStub: ReturnType<typeof stubResizeObserver>;

// jsdom computes no layout, so each row's height is set here and an area's scroll height is the sum of its rows.
const rowHeights = new WeakMap<Node, number>();

const createRow = () => {
  const row = document.createElement('div');
  rowHeights.set(row, ROW_HEIGHT);
  return row;
};

const growRow = (row: Element, height: number) => {
  rowHeights.set(row, height);
};

const createArea = (className: string, rowCount: number) => {
  const box = document.createElement('div');
  box.className = className;
  let height = AREA_HEIGHT;
  Object.defineProperty(box, 'clientHeight', { get: () => height });
  Object.defineProperty(box, 'scrollHeight', {
    get: () =>
      Math.max(
        height,
        Array.from(box.childNodes).reduce(
          (sum, child) => sum + (rowHeights.get(child) ?? 0),
          0,
        ),
      ),
  });
  for (let index = 0; index < rowCount; index += 1) {
    box.appendChild(createRow());
  }
  document.body.appendChild(box);
  return {
    box,
    setHeight: (next: number) => {
      height = next;
    },
  };
};

const addRows = (box: HTMLElement, rowCount: number) => {
  for (let index = 0; index < rowCount; index += 1) {
    box.appendChild(createRow());
  }
};

const removeRowsDownTo = (box: HTMLElement, rowCount: number) => {
  while (box.children.length > rowCount) box.lastElementChild?.remove();
};

const flushMutations = () =>
  new Promise((resolve) => {
    setTimeout(resolve, 0);
  });

const renderSync = () =>
  renderHook(() => {
    useScrollEdgeFadeSync();
  });

const isMarkedAsNotScrolling = (element: Element) =>
  element.hasAttribute(NO_OVERFLOW_ATTRIBUTE);

beforeEach(() => {
  resizeStub = stubResizeObserver();
});

afterEach(() => {
  document.body.innerHTML = '';
  vi.unstubAllGlobals();
});

describe('useScrollEdgeFadeSync', () => {
  it('drops the reach of an area whose rows are deleted until it no longer overflows', async () => {
    renderSync();
    const { box } = createArea('scroll-edge-fade', 20);
    await flushMutations();
    resizeStub.resizeOf(box);
    expect(isMarkedAsNotScrolling(box)).toBe(false);

    removeRowsDownTo(box, 3);
    await flushMutations();

    expect(isMarkedAsNotScrolling(box)).toBe(true);
  });

  it('keeps the reach of an area that still overflows after a deletion', async () => {
    renderSync();
    const { box } = createArea('scroll-edge-fade', 20);
    await flushMutations();

    removeRowsDownTo(box, 10);
    await flushMutations();

    expect(isMarkedAsNotScrolling(box)).toBe(false);
  });

  it('brings the reach back once rows added to an area make it overflow again', async () => {
    const { box } = createArea('scroll-edge-fade', 3);
    renderSync();
    resizeStub.resizeOf(box);
    expect(isMarkedAsNotScrolling(box)).toBe(true);

    addRows(box, 17);
    await flushMutations();

    expect(isMarkedAsNotScrolling(box)).toBe(false);
  });

  it('follows an area that shrinks below its content with no change to its rows', () => {
    const { box, setHeight } = createArea('scroll-edge-fade', 3);
    renderSync();
    resizeStub.resizeOf(box);

    setHeight(60);
    resizeStub.resizeOf(box);

    expect(isMarkedAsNotScrolling(box)).toBe(false);
  });

  it('follows a row of an area on the page at mount when the row grows', () => {
    const { box } = createArea('scroll-edge-fade', 3);
    renderSync();
    resizeStub.resizeOf(box);
    const row = box.children[0];

    growRow(row, 500);
    resizeStub.resizeOf(row);

    expect(isMarkedAsNotScrolling(box)).toBe(false);
  });

  it('follows a row added to an area when the row grows', async () => {
    const { box } = createArea('scroll-edge-fade', 3);
    renderSync();
    const row = createRow();
    box.appendChild(row);
    await flushMutations();
    expect(isMarkedAsNotScrolling(box)).toBe(true);

    growRow(row, 500);
    resizeStub.resizeOf(row);

    expect(isMarkedAsNotScrolling(box)).toBe(false);
  });

  it('keeps following a row whose class changes', async () => {
    const { box } = createArea('scroll-edge-fade', 3);
    renderSync();
    resizeStub.resizeOf(box);
    const row = box.children[0];

    row.className = 'hovered';
    await flushMutations();
    growRow(row, 500);
    resizeStub.resizeOf(row);

    expect(isMarkedAsNotScrolling(box)).toBe(false);
  });

  it('follows a deletion made in the same change that adds and removes text in an area', async () => {
    const { box } = createArea('scroll-edge-fade', 20);
    const text = document.createTextNode('note');
    box.prepend(text);
    renderSync();

    text.remove();
    box.appendChild(document.createTextNode('note'));
    removeRowsDownTo(box, 3);
    await flushMutations();

    expect(isMarkedAsNotScrolling(box)).toBe(true);
  });

  it('watches an element that gains the fade class after it was rendered', async () => {
    renderSync();
    const { box } = createArea('', 20);
    await flushMutations();
    box.className = 'scroll-edge-fade';
    await flushMutations();

    removeRowsDownTo(box, 3);
    await flushMutations();

    expect(isMarkedAsNotScrolling(box)).toBe(true);
  });

  it('never marks an element without the fade class', async () => {
    const area = createArea('scroll-edge-fade', 3);
    renderSync();
    const { box: plain } = createArea('list', 3);
    await flushMutations();

    removeRowsDownTo(plain, 2);
    plain.className = 'list list--active';
    await flushMutations();
    resizeStub.resizeOf(area.box);

    expect(isMarkedAsNotScrolling(plain)).toBe(false);
  });

  it('lets an element that loses the fade class go', async () => {
    const left = createArea('scroll-edge-fade', 3);
    const kept = createArea('scroll-edge-fade', 3);
    renderSync();
    resizeStub.fireResize();
    expect(isMarkedAsNotScrolling(left.box)).toBe(true);

    left.box.className = '';
    await flushMutations();
    expect(isMarkedAsNotScrolling(left.box)).toBe(false);

    kept.setHeight(60);
    resizeStub.resizeOf(left.box);
    resizeStub.resizeOf(left.box.children[0]);
    expect(isMarkedAsNotScrolling(kept.box)).toBe(true);

    resizeStub.resizeOf(kept.box);
    expect(isMarkedAsNotScrolling(kept.box)).toBe(false);
    expect(isMarkedAsNotScrolling(left.box)).toBe(false);
  });

  it('stops watching an area removed from the page and the rows deleted from an area', async () => {
    const removed = createArea('scroll-edge-fade', 3);
    const kept = createArea('scroll-edge-fade', 20);
    renderSync();
    resizeStub.fireResize();
    const deletedRow = kept.box.lastElementChild;

    removed.box.remove();
    deletedRow?.remove();
    await flushMutations();
    kept.setHeight(2000);
    resizeStub.resizeOf(removed.box);
    if (deletedRow) resizeStub.resizeOf(deletedRow);

    expect(isMarkedAsNotScrolling(kept.box)).toBe(false);
  });

  it('observes no element outside the faded areas', async () => {
    const { box, setHeight } = createArea('scroll-edge-fade', 20);
    renderSync();
    const outside = document.createElement('div');
    document.body.appendChild(outside);
    await flushMutations();

    setHeight(2000);
    resizeStub.resizeOf(outside);

    expect(isMarkedAsNotScrolling(box)).toBe(false);
  });

  it('leaves every area unmarked and unwatched once the app unmounts, so the fade is never held off', async () => {
    const { box } = createArea('scroll-edge-fade', 3);
    const { unmount } = renderSync();
    resizeStub.resizeOf(box);
    expect(isMarkedAsNotScrolling(box)).toBe(true);

    unmount();
    expect(isMarkedAsNotScrolling(box)).toBe(false);

    resizeStub.resizeOf(box);
    removeRowsDownTo(box, 2);
    await flushMutations();

    expect(isMarkedAsNotScrolling(box)).toBe(false);
  });
});
