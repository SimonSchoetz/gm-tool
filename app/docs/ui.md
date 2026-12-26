# UI

UI/UX decisions that hold across the app: what the project's UI conventions leave open, and each deliberate departure from them with its reason.

## Scroll edges

| Rule | Why | Source |
| --- | --- | --- |
| Every vertical scroll area in the app fades its content out toward both its top and its bottom edge while it scrolls, instead of cutting it off, with no exception: the pick menus (slash command menu, table handle menu, mention suggestion list), the section menu, the encounter queue and the adventures list included, and an area with no spacing at either edge fades over its reach alone | "It just cuts off abruptly"; a bar painted over the edge cannot hide it, because the glass panels behind the content are not opaque; "I want all fades to be top and bottom, no exception"; "I want this to be used everywhere where the app handles overflow" | Simon Schötz, 2026-11-23; hand test |
| An area's spacing is the distance the user sees between its content at rest and the area's edge, however the layout provides it | The size rule below measures what the user sees | Claude's call, 2026-11-14; no test |
| Content at rest keeps its spacing to the edge and is never faded: the fade covers that spacing and, on a side where more content lies beyond the edge, a further reach into the content that grows over the first part of a scroll and is gone at the start and the end of the scroll range | "I like the spacing that's currently between first line of texteditor and the content section"; the last line faded "even though it's scrolled all the way down" was a defect | Simon Schötz, 2026-11-14; hand test |
| An area that stops scrolling — its content deleted or shrunk, or the area grown — loses its reach at once, so an area that cannot scroll shows no fade beyond its spacing; the reach follows the area's overflow whenever its content or size changes, not only when it scrolls | No scroll should mean no fade: the fade stayed after an element was deleted from a scrolled list | Simon Schötz, backlog, 2026-12-21; `useScrollEdgeFadeSync.test`; the look: hand test |
| The fade reaches twice the spacing into the content, so the whole fade is three times the spacing: 48 px in the text editor, whose spacing is 16 px, and 24 px in a content section, whose spacing is 8 px | "For these smaller content boxes with less spacing, the fade should also be smaller … we need to make more of the less given space" | proposed by Claude, accepted by Simon Schötz, 2026-11-14; hand test |
| An edge with no spacing of its own fades too, over the scroll-driven reach alone: twice the spacing the area has at its other edge, gone at the start and at the end of the scroll range like every reach, with no padding and no track margin there, so content at rest and the last line at the end of the scroll stay where they were | Both edges of a faded area read the same, and the reach is the only part of the fade that needs no spacing | Claude's call, 2026-11-14; hand test |
| The fade's opacity follows an ease-in curve, so content is nearly gone before it meets the edge | "Can the fade be more drastic?" | proposed by Claude, accepted by Simon Schötz, 2026-11-14; hand test |
| The scrollbar is never faded and keeps the length it had before the area got the fade, the height of the area the content rests in | "I'd love if it's really only on the contents, not on the scroll bar" | Simon Schötz, 2026-11-14; hand test |
| A row that the keyboard highlights or focuses, or that the app scrolls into view, in a faded area ends fully visible, clear of the fade | A highlighted row is never shown half-transparent | proposed by Claude, accepted by Simon Schötz, 2026-11-14; hand test |
| While typing in a faded text editor, the line holding the caret stays fully visible, clear of the fade, when the editor scrolls to follow the caret; a scroll the user made is not pulled back by an update that leaves the selection alone | The line being typed is never shown half-transparent; a future update without a selection change must not move a position the user chose | proposed by Claude, accepted by Simon Schötz, 2026-11-14; `computeCaretScrollDelta.test`, `revealCaretClearOfScrollPadding.test`, `ScrollPaddingCaretPlugin.test`; the scroll itself: hand test |
| Giving an area the fade changes nothing around it: with its content at rest no neighbouring element moves and the panel around it keeps its size, while the scroll area itself may grow into the spacing it takes over | No user-visible difference | Simon Schötz, 2026-11-14; hand test |
| A border or background that an area paints itself, such as the log composer's border or the error details' frame, stays fully visible: only the content fades | A faded border would read as a broken edge | Claude's call, 2026-11-14; hand test |
| The sortable entity tables and the sidebar's button list fade like every other area, with a gutter of 4 px kept around the buttons so that a hover shadow at an edge is not cut off | "why the list screens don't have the fade?" | proposed by Claude, accepted by Simon Schötz, 2026-11-14; hand test |
| The height of a content section box that takes the `--sm` fade spacing on both sides is one design token, `--popup-content-section-height-faded`, which the entity view, the mention popup's description, the in-game summary and the content section panel use | A change of the fade spacing then edits one value | proposed by Claude, accepted by Simon Schötz, 2026-11-14; no test |
| On a Mac whose WebKit has no scroll-driven animations (Safari before 26), the fade covers only the spacing, so an edge with none has no fade | Without them the reach cannot follow the scroll, and a fixed reach would fade content at rest | Claude's call, 2026-11-14; no test |

## Screen widths

| Rule | Why | Source |
| --- | --- | --- |
| On a window wider than it, the encounter screen stops growing at the width of its left column, the text editor's maximum width, its right column and the screen's own gaps, paddings, borders and scrollbar room. At that width the text editors of the global combat notes and of the shown item's notes are at their maximum width, 680 px, with nothing beside them beyond the room kept for a scrollbar, 4 to 12 px depending on whether one shows | The text editors of the notes are the width that matters, and the panels around them must not be wider than an editor uses | Simon Schötz, 2026-11-27; hand test |
| The Sessions list, the Encounters list and every base entity list stop growing when the list panel is 1200 px wide | — | Simon Schötz, 2026-11-27; hand test |
| The card grid of the Adventures screen stops growing at the width that holds 4 cards in a row, the "Create new adventure" card counting as one, also while the grid shows a scrollbar | — | Simon Schötz, 2026-11-27; hand test |
| The Audio screen stops growing when its panel is 1200 px wide | The width of the other list screens | Claude's call, 2026-12-26; hand test |
| On a window narrower than its cap, each of these screens fills the available width: on the encounter screen the middle column shrinks, and in the Adventures grid the cards wrap | — | Simon Schötz, 2026-11-27; hand test |
| However tall the window is, the rows of the Adventures grid stay together as one compact block, one card gap apart | "The rows should stay compact and centered horizontally" | Simon Schötz, 2026-11-27; hand test |
| That block of rows is centred vertically on the screen; when the rows don't fit, the grid scrolls and starts at the first row | The same vertical placement as a grid with a single row | Claude's call, 2026-11-27; hand test |
| On a window wider than a screen's cap, the encounter screen, these lists and the Adventures grid sit centred horizontally | The same placement as on the base entity and session screens | proposed by Claude, accepted by Simon Schötz, 2026-11-27; hand test |

## Dates

| Rule | Why | Source |
| --- | --- | --- |
| A date reads with a three-letter month: the adventure's start date ("Nov 27, 2026"), the date columns of the list tables, with the time after the date ("Nov 27, 2026 3:05 PM"), and the default name of a new adventure, encounter or base entity ("New adventure Nov 27, 2026 3:05 PM"). A name that is already stored stays as it is | One date format everywhere | proposed by Claude, accepted by Simon Schötz, 2026-11-27; hand test |

## Cursor reflection

| Rule | Why | Source |
| --- | --- | --- |
| Buttons, inputs, date fields, list rows, the rows of a session's steps nav, the entries of an encounter's queue, the encounter log's message field, adventure cards, cover images and the empty cover frame, the image button in an entity popup, "Create new" buttons, two-way toggles, sidebar buttons and the list names in List Configuration reflect the cursor's light on their border and ripple it when the cursor crosses it; checkboxes, clickable icons and the up/down arrows are left as they were | "All interactive elements, buttons, inputs, ect." | Simon Schötz, 2026-12-03; hand test |
| Text editors, the editor toolbar's buttons and link field, menu and list entries without a frame, breadcrumbs, text links, the encounter sidebar's tabs, thumbnails in list rows, images in the encounter view and the large panels that hold a screen's content do not react; neither does anything disabled or read-only | A text editor would glow the whole time one writes in it, entries close together would light at once, and a frame inside a list row would take the light from the row | Claude's call, 2026-12-04; hand test |
| At rest every element keeps the border it has; one without a border shows none until the cursor is near or, for a field, until it has focus | It keeps screens calm | proposed by Claude, accepted by Simon Schötz, 2026-12-04; the focused field: Simon Schötz, 2026-12-21; hand test |
| Near the light, a date field and a text field other than the search field and the encounter log's message field light only their bottom border; hovered or focused, their whole border glows, and a focused field keeps glowing wherever the cursor is | "I was not asking for a constantly visible bottom border but for the glow effect to only show on the bottom border while the light source is near and the full border show on hover"; "when an input field is active, the border should stay, even when the cursor is not hovering anymore" | Simon Schötz, 2026-12-21; hand test |
| An element with such a border keeps at least `--spacing-sm` between its content and the border, and two such elements next to each other keep it between them | A visible border must not crowd what it holds | Claude's call, 2026-12-04; hand test |
| The effect draws frames only while something changes and stops completely once the cursor is still and every ripple has calmed | Frames drawn while nothing moves cost constant CPU | Claude's call, 2026-12-04; `borderFxEngine.test`, hand test |
| Settings has the switches "Glow" and "Motion", each on its own: with Glow off nothing answers the cursor's distance and every element has its plain hover look; with Motion off nothing ripples | The user wants to turn both off individually | proposed by Claude, accepted by Simon Schötz, 2026-12-04; `BorderEffectsSection.test`, `useBorderEffectSetting.test`, `useBorderFxSync.test`, hand test |
| With the system's "Reduce motion" on, the light stays and nothing ripples, also with Motion on | — | Simon Schötz, 2026-12-03; `useBorderFxSync.test`, hand test |

## Bottom bar and audio library

| Rule | Why | Source |
| --- | --- | --- |
| Every screen shows a bottom bar across the full window width, under the sidebar and the screen, with one button at its left: a music icon and the word "Audio" | It lines up with the sidebar and leaves the rest in one piece for the player | proposed by Claude, accepted by Simon Schötz, 2026-12-26; hand test |
| The bar has no set height: it is as high as its button and its padding need, which is `--spacing-sm` above and below and `--spacing-md` at its sides | "the bottom bar doesn't need a spelled out height, it should adjust to the height it's elements demand to fit" | Simon Schötz, 2026-12-26; hand test |
| The Audio button is as wide as a sidebar button, has the idle, hover and active looks of the sidebar's buttons, and does nothing while the Audio screen is open | The sidebar's buttons behave the same way | Claude's call, 2026-12-26; hand test |
| The Audio screen's list is plain rows separated by a thin line in `--color-border-muted`, with no column header, sorting control, drag, pinning or cover; a row is not clickable and has no hover look; it shows the track's name, then its length in the mono font at `--font-size-md` in `--color-fg-muted` | One plain list is all this screen asks for | "Just the search, the add button and the list", Simon Schötz, 2026-12-26; hand test |
| The list fades at both edges as every scroll area does, with a `--spacing-xs` gutter at the sides so a hover shadow is not clipped | The shared scroll-edge rule | Claude's call, 2026-12-26; hand test |
| The notice of files that were not added is a box above the list with a thin border in `--color-warning`, radius `--radius-md`, padding `--spacing-sm` `--spacing-md`, a bold first line, one line per file and a close icon at its right; its lines scroll within a quarter of the viewport height | A silent skip would go unnoticed until the game | proposed by Claude, accepted by Simon Schötz, 2026-12-26; hand test |
| The empty state is centred in the panel in `--color-fg-muted`, with the two sentences over the "Add tracks" button; the notice still shows above it | An add of only unusable files leaves the screen empty with the reasons shown | Claude's call, 2026-12-26; hand test |
| The "Add tracks" button, with a plus icon, is at the top right of the list and in the empty state, disables while files are added and reads "Adding 3 of 12…" | The user sees the progress wherever they are on the screen | Simon Schötz, 2026-12-26; hand test |
| The name in a row is an input: at rest it reads as plain text, hovered and focused it has the look of the app's other name inputs, and a long name is cut off at the input's edge with the full name as its tooltip; an emptied name shows the placeholder "Untitled Track" | "Renaming should work with an input within the list item" | Simon Schötz, 2026-12-26; hand test |
| A row whose name field has focus keeps its place in the list and, under a search, stays shown; when focus leaves the field it moves to its alphabetical place, or is hidden when it no longer matches | A row that moves while one types in it would be lost | proposed by Claude, accepted by Simon Schötz, 2026-12-26; `AudioScreen.test`, hand test |
| Each row ends with a trash icon in a `--spacing-xl` square, `--color-primary` at rest and `--color-danger` on hover; a press on it takes no focus from where it is, and a click opens the one-click delete dialog named for the track | One action needs no menu, and a list that re-orders between press and release must not put another row's trash under the pointer | proposed by Claude, accepted by Simon Schötz, 2026-12-26; `AudioScreen.test`, hand test |
| After a track is deleted, the focus is on the trash icon of the next row, else of the previous row, else on "Add tracks" | A keyboard user goes on where they were | Simon Schötz, 2026-12-26; `AudioScreen.test`, `getFocusAfterDelete.test` |
| The "Search tracks" field fills the top row left of "Add tracks"; it shows the tracks whose name contains the typed text in any case, and "No results found" in the list's place when none does | The other list screens search by the text of a name too | Simon Schötz, 2026-12-26; `getVisibleTracks.test`, `AudioScreen.test` |

## Delete dialogs

| Rule | Why | Source |
| --- | --- | --- |
| Every delete dialog of the app takes the keyboard focus when it opens: the one that asks to type DELETE puts it in its text field; the one-click dialog puts it on the dialog itself, so that one Tab reaches CONFIRM and an Enter still held down from opening the dialog confirms nothing | Focus on CONFIRM would let an Enter still held down from opening the dialog delete at once | Simon Schötz, 2026-12-26; `DeleteDialogProvider.test` |
| When a delete dialog is closed without deleting, the focus returns to the control that opened it, or, when that control is gone (an entry of a closed menu), to where the app puts it today | A keyboard user goes on where they were | Simon Schötz, 2026-12-26; `DeleteDialogProvider.test` |
| The one-click dialog shows no focus ring around itself while it holds the focus | The dialog is a container, and no key press on it does anything; the focus only sets where Tab starts | Claude's call, 2026-12-26; no test |
| A delete dialog does not keep the focus inside: Shift+Tab reaches the page behind | Keeping it inside is a change of its own | Claude's call, 2026-12-26; no test |

## Where to look

- `app/src/styles/scroll-edge-fade.css` — the `scroll-edge-fade` class, its `--sm` size, the `--no-top` and `--no-bottom` modifiers for an edge with no spacing of its own, the `--own-padding` and `--shadow-gutter` modifiers that keep a scrollbar track at the length it had, and the `scroll-padding-block` that keeps a scrolled-to row clear of the fade.
- `app/src/hooks/useScrollEdgeFadeSync.ts`, called once in `AppContent` — marks every faded area that does not overflow, so its reach is dropped when its content or size changes.
- `ScrollPaddingCaretPlugin` of the text editor, with its helpers `computeCaretScrollDelta` and `revealCaretClearOfScrollPadding` and their tests — the code that keeps the caret line clear of the fade.
- `app/src/styles/variables/dimensions-variables.css` — `--popup-content-section-height-faded`.
- `app/src/screens/encounter/EncounterScreen.css`, `app/src/components/SortableList/SortableList.css` and `app/src/screens/adventures/AdventuresScreen.css` — the width caps and the centring of the encounter screen, the list screens and the Adventures grid.
- `app/src/components/BottomBar/BottomBar.css`, `app/src/components/ScreenNavBtn/ScreenNavBtn.css` and `app/src/screens/audio/AudioScreen.css` — the bar's padding and its button's width, the button's looks shared with the sidebar, and the Audio screen's 1200 px cap.
- `app/src/components/DeleteDialog/DeleteDialog.tsx` and `app/src/providers/DeleteDialogProvider/DeleteDialogProvider.tsx` — where a delete dialog takes the focus and returns it to its opener.
- `app/util/getDateString.ts` and `app/util/getDateTimeString.ts` — the date format.
- `app/src/hooks/useBorderFx/` and `app/src/styles/border-fx.css` — which elements reflect the cursor and how the light and the ripple are drawn; an element opts in with one `useBorderFx` call or the `reflectsLight` prop.
