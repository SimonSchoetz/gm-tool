import { useEffect } from 'react';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import {
  $addUpdateTag,
  $getNearestNodeFromDOMNode,
  mergeRegister,
  registerEventListeners,
  SKIP_DOM_SELECTION_TAG,
} from 'lexical';
import { $isListItemNode } from '@lexical/list';
import { TOUCH_DEDUP_WINDOW_MS } from './CheckListClickPlugin.constants';
import { findPressedCheckItem } from './helper/findPressedCheckItem';
import { findTouchedCheckItem } from './helper/findTouchedCheckItem';

// Ticks check list items by mouse, pen and touch, in editable and read-only editors. For a mouse or pen only a press on the drawn checkbox ticks: Lexical's own check list handlers, which CheckListPlugin registers on the same editors, accept a press only within the ::before width inward from an item's edge, and TextEditor.css sets that width to 0. A touch press keeps Lexical's window, which also pads that stretch on both sides: Lexical ticks an editable editor through it on the touch `pointerup`, this plugin ticks a read-only one then through `findTouchedCheckItem`, and the click that follows the tap ticks nothing.
export const CheckListClickPlugin = (): null => {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    const toggleItem = (item: HTMLLIElement) => {
      editor.update(() => {
        // Without this tag, an update that changes an editable editor can focus it or write its last selection back into the page, taking the focus and the caret there.
        $addUpdateTag(SKIP_DOM_SELECTION_TAG);
        const node = $getNearestNodeFromDOMNode(item);
        if ($isListItemNode(node)) {
          node.toggleChecked();
        }
      });
    };

    return editor.registerRootListener((rootElement) => {
      if (rootElement === null) return;

      const lastTouchPointerUp = new WeakMap<Element, number>();

      // Keeps the press from moving the focus and the caret.
      const preventPressOnBox = (event: MouseEvent) => {
        if (findPressedCheckItem(event.target, event.clientX) !== null) {
          event.preventDefault();
        }
      };

      const handlePointerDown = (event: PointerEvent) => {
        if (event.pointerType === 'touch') return;
        preventPressOnBox(event);
      };

      const handlePointerUp = (event: PointerEvent) => {
        if (event.pointerType !== 'touch') return;
        const item = findTouchedCheckItem(event.target, event.clientX);
        if (item === null) return;
        lastTouchPointerUp.set(item, event.timeStamp);
        if (!editor.isEditable()) {
          toggleItem(item);
        }
      };

      const handleClick = (event: MouseEvent) => {
        const item = findPressedCheckItem(event.target, event.clientX);
        if (item === null) return;
        // The time tells that a click follows a tap, not its own pointer type: a comment in Lexical's source says iOS reports such a click as a mouse's.
        const tappedAt = lastTouchPointerUp.get(item) ?? null;
        if (
          tappedAt !== null &&
          event.timeStamp - tappedAt < TOUCH_DEDUP_WINDOW_MS
        ) {
          return;
        }
        event.preventDefault();
        toggleItem(item);
      };

      return mergeRegister(
        registerEventListeners(
          rootElement,
          { mousedown: preventPressOnBox, pointerdown: handlePointerDown },
          { capture: true },
        ),
        registerEventListeners(rootElement, {
          pointerup: handlePointerUp,
          click: handleClick,
        }),
      );
    });
  }, [editor]);

  return null;
};
