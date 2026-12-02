# Check lists

**Purpose.** The GM keeps track of what is done in their notes with check lists, lists whose items each have a checkbox.

## How it works

In any editable text editor but the one-line message composer, the GM makes a check list with the slash menu's Checklist, the floating toolbar's check list button, or by typing `[]`, `[ ]` or `[x]` and a space at the start of a line. Items nest like other list items, and a line that only holds an item's sub-items draws no box. A ticked item's box is filled with a check mark, and its text is struck through and dimmed.

With a mouse or pen, a click on the box ticks or unticks the item, and a click anywhere else on the item places the caret. On a touch screen, a tap on the box, or on a bare part of the item near its left edge, ticks or unticks it; in an editable editor that tap is the editor library's own tick. From the keyboard, in an editable editor, the editor library's own keys apply: the left arrow at the start of an item moves the focus to its box, Space ticks or unticks it, the up and down arrows move between boxes, and Escape returns to the text.

An editable editor saves a tick like any other edit, and so does a session's in-game view, which is read-only otherwise. In a mention popup and in an entity's read-only sections a tick changes only what is shown. The marker column the box sits in is the one bullets and numbers use (`nested-block-drag.md`).

Lists are mixed item by item: with the caret in an item, or with several items selected, choosing Bullet list, Numbered list or Checklist from the slash menu or the floating toolbar changes only those items, which stay at their level, their sub-items moving with them and keeping their own types. Items of different types that follow each other read as one list, and a numbered run after an item of another type counts from 1. A toolbar list button shows as active only when the whole selection is list items of its type; pressing the active button turns the whole list back into paragraphs.

## Data

Each check item in a text field's saved content holds whether it is ticked. A mixed list is saved with the text as lists of the single types.

## Rules

| Rule | Why | Source |
| --- | --- | --- |
| A click on a check item's box ticks it and the next one unticks it, at every depth, in editable and read-only document text editors; a ticked item's box is filled and its text struck through and dimmed | The GM tracks in a check list what is done | Simon Schötz, 2026-11-28; `CheckListClickPlugin.test`, `findPressedCheckItem.test`, `textEditorTheme.test`, hand test |
| A tick in an editable text editor or in a session's in-game view is saved and is still there after the screen is reloaded; in a mention popup and in an entity's read-only sections it changes only what is shown and is not saved | — | Simon Schötz, 2026-11-28; `InGameStepSection.test`, hand test |
| With a mouse or pen only a click on the drawn box ticks: a click anywhere on the item right of the box, on its text's first characters or its empty area included, places the caret there and leaves the box as it was | The box is the control | Simon Schötz, 2026-11-28; `CheckListClickPlugin.test`, `findPressedCheckItem.test`, hand test |
| On a touch screen a tap on the box, or on a bare part of a left-to-right item within 32 px of its left edge, ticks or unticks the item once, in editable and read-only document text editors; a tap on the item's text does not tick it | The editor library widens its touch target on purpose, and editable and read-only editors then tick in the same place | Simon Schötz, 2026-11-28; `findTouchedCheckItem.test`, `CheckListClickPlugin.test`, hand test |
| In an editable editor a second tap on the same item within half a second is ignored; a read-only editor toggles on every tap | The half-second limit is the editor library's own | Simon Schötz, 2026-11-28; hand test |
| In a right-to-left item the box is drawn left of the text too: a mouse or pen ticks on it, a touch tap on it does nothing, and a tap on a bare part of the item within 32 px of its right edge ticks it | The box is drawn on the left in either direction, and the editor library's touch target in an editable editor cannot be moved | Claude's call, 2026-11-28; `findPressedCheckItem.test`, `findTouchedCheckItem.test`, `CheckListClickPlugin.test`, hand test |
| A tick with a mouse or pen, and a tap in a read-only editor, leave the focus and the caret where they were; only when a check item itself holds the focus does a tick with a mouse or pen move the focus to that editor | A click on a box places no caret | Claude's call, 2026-11-28; `CheckListClickPlugin.test`, hand test |
| The box sits in the marker column left of the item's text, in line with bullets and numbers, clear of the block drag handle | — | Simon Schötz, 2026-11-28; hand test |
| With the caret in one item of a list, choosing Bullet list, Numbered list or Checklist from the slash menu or the floating toolbar changes only that item's type: the items before and after it keep theirs, and the item stays in place at its indent level | Bullets, numbers and checkboxes can follow each other in what reads as one list | proposed by Claude, accepted by Simon Schötz, 2026-12-02; `setItemType.test`, `ListItemTypePlugin.test`, hand test |
| With a selection that spans several items, choosing a list type changes only the selected items | — | Simon Schötz, 2026-12-02; `getSelectedListItems.test`, `setListItemsType.test`, `ListItemTypePlugin.test`, hand test |
| Items of different types that follow each other at the same indent level read as one list: the vertical spacing between them is that between two items of one type, and bullets, numbers and boxes line up in one marker column | The point of a mixed list is that it reads as one list | Simon Schötz, 2026-12-02; hand test |
| A run of numbered items that follows an item of another type at the same level counts from 1 | It is a new list of its own | Simon Schötz, 2026-12-02; `setItemType.test` |
| An item that changes type takes its sub-items with it, and they keep their own types | A type change affects only the selected item, never its children | Simon Schötz, 2026-12-02; `setItemType.test` |
| A mixed list is saved like any other edit and shows the same after the screen is reloaded; text saved before lists could be mixed opens unchanged | — | Simon Schötz, 2026-12-02; hand test |
| A floating toolbar list button is active only when the selection is list items alone, each in a list of its type; otherwise, a selection mixing types or one reaching beyond list items included, pressing it converts the selection | An active state read from one item alone would remove a mixed list instead of converting it | Claude's call, 2026-12-02; `isCurrentListType.test`, `listToggleCommandOf.test`, `ListBtn.test` |
| Pressing the active list button in the floating toolbar turns the whole list back into paragraphs; only choosing a type is per item | — | Claude's call, 2026-12-02; `listToggleCommandOf.test`, `ListBtn.test` |

## Open points

None.

## Where to look

- Ticking: `CheckListClickPlugin` (mouse and pen ticks, and touch ticks in read-only editors) with `findCheckItem`, `findPressedCheckItem` and `findTouchedCheckItem`; the editor library's check list plugin, `CheckListPlugin` (touch ticks in editable editors, and the keys).
- Changing an item's type: `ListItemTypePlugin` with `setListItemsType` and `setItemType`, `getSelectedListItems`, `listCommandOf`; the toolbar's `ListBtn` with `isCurrentListType` and `listToggleCommandOf`; the slash menu's `SlashCommandPlugin`.
- Look: the checkbox and list rules in `TextEditor.css`.
- Saving in the in-game view: `InGameStepSection`.
- Tests: `CheckListClickPlugin.test`, `findCheckItem.test`, `findPressedCheckItem.test`, `findTouchedCheckItem.test`, `textEditorTheme.test`, `InGameStepSection.test`, `ListItemTypePlugin.test`, `setListItemsType.test`, `setItemType.test`, `getSelectedListItems.test`, `isCurrentListType.test`, `listToggleCommandOf.test`, `ListBtn.test`.
