import { useEffect } from 'react';

const FADE_CLASS = 'scroll-edge-fade';
const NO_OVERFLOW_ATTRIBUTE = 'data-scroll-edge-fade-no-overflow';

const syncOverflow = (box: Element) => {
  box.toggleAttribute(
    NO_OVERFLOW_ATTRIBUTE,
    box.scrollHeight <= box.clientHeight,
  );
};

const watchScrollEdgeFades = (root: Element): (() => void) => {
  const boxes = new Set<Element>();

  const resizeObserver = new ResizeObserver(() => {
    boxes.forEach(syncOverflow);
  });

  const track = (box: Element) => {
    boxes.add(box);
    resizeObserver.observe(box);
    Array.from(box.children).forEach((child) => {
      resizeObserver.observe(child);
    });
  };

  const untrack = (box: Element) => {
    boxes.delete(box);
    resizeObserver.unobserve(box);
    Array.from(box.children).forEach((child) => {
      resizeObserver.unobserve(child);
    });
    box.removeAttribute(NO_OVERFLOW_ATTRIBUTE);
  };

  const trackWithin = (element: Element) => {
    if (element.classList.contains(FADE_CLASS)) track(element);
    element.querySelectorAll(`.${FADE_CLASS}`).forEach(track);
  };

  const handleChildList = (record: MutationRecord) => {
    const { target } = record;
    const isBox = target instanceof Element && boxes.has(target);
    record.addedNodes.forEach((node) => {
      if (!(node instanceof Element)) return;
      if (isBox) resizeObserver.observe(node);
      trackWithin(node);
    });
    if (!isBox) return;
    record.removedNodes.forEach((node) => {
      if (node instanceof Element) resizeObserver.unobserve(node);
    });
    syncOverflow(target);
  };

  const handleClassChange = (target: Node) => {
    if (!(target instanceof Element)) return;
    const isFaded = target.classList.contains(FADE_CLASS);
    if (isFaded) track(target);
    else if (boxes.has(target)) untrack(target);
  };

  const mutationObserver = new MutationObserver((records) => {
    records.forEach((record) => {
      if (record.type === 'childList') handleChildList(record);
      else handleClassChange(record.target);
    });
    boxes.forEach((box) => {
      if (!box.isConnected) untrack(box);
    });
  });

  trackWithin(root);
  mutationObserver.observe(root, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['class'],
  });

  return () => {
    mutationObserver.disconnect();
    resizeObserver.disconnect();
    boxes.forEach((box) => {
      box.removeAttribute(NO_OVERFLOW_ATTRIBUTE);
    });
  };
};

export const useScrollEdgeFadeSync = (): void => {
  useEffect(() => watchScrollEdgeFades(document.body), []);
};
