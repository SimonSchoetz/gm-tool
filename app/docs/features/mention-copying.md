# Copying mentions

**Purpose.** The GM copies notes between the app's text fields, and a mention in them stays a mention: a badge that still links to its entity, not plain text.

## How it works

The GM selects text that holds mentions, copies it with the system's copy command and pastes it into an editable text editor, the encounter log's message composer included. Each mention arrives as a badge of the same entity, with the same name and text formats. Hovering it opens the same popup as the original does, and clicking it leads where a click on the original leads.

The selection may lie inside one text editor, editable or read-only, or reach past the editor it starts in, as a drag in a session's in-game view from one step's text down into the next step's text does. What the copy takes of text outside an editor, such as the next step's title, is left to the browser.

## Data

A mention in a text field's saved content holds its entity, the entity's type and adventure, the name it shows and its text formats. A copy changes nothing; a paste adds the mentions to the field pasted into, which keeps them as it keeps any other edit.

## Rules

| Rule | Why | Source |
| --- | --- | --- |
| A mention copied with a selection that reaches outside its text editor, from any read-only text editor (a step in a session's in-game view, an encounter log message, a mention popup's text, an entity's read-only sections on the encounter screen), pastes into an editable text editor on the same or another screen as a mention badge of the same entity with the same name, with the same popup on hover and the same target on click, and is still a badge after the screen is reloaded | Notes the GM moves between screens keep their links to the GM's entities | Simon Schötz, 2026-11-28; `MentionNode.test`, hand test |
| A pasted mention keeps the copied one's bold, italic, underline and strikethrough | A copy from inside one editor keeps them too, so every copy gives the same result | Simon Schötz, 2026-11-28; `MentionNode.test`, hand test |
| A selection that covers only part of a mention's badge still pastes the mention with its whole name | A partial selection copies only the selected characters, which would otherwise become the mention's name | Claude's call, 2026-11-28; `MentionNode.test` |
| A selection from one step's text into the next step's text in the in-game view pastes every mention in it as a badge, with the text of both steps in the order selected | — | Simon Schötz, 2026-11-28; hand test |
| What a copy takes of text outside a text editor, such as the title between two steps, and which kind of block it pastes as, is left to the browser, and the app does not change it | Dropping that text would lose part of what was selected | Simon Schötz, 2026-11-28; no test |
| A selection wholly inside one text editor, editable or read-only, pastes its mentions as badges, into the same editor or another one | — | Simon Schötz, 2026-11-28; `MentionNode.test`, hand test |

## Open points

None.

## Where to look

- The mention in a text: `MentionNode` (what a mention carries on a copy and what a paste reads back), `MentionBadge` (its popup and its click).
- Tests: `MentionNode.test`.
