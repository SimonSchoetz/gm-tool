# Border effects

**Purpose.** The borders of interactive elements reflect light from the cursor and ripple when it crosses them, so that the app feels alive under the GM's hand.

## How it works

As the cursor nears an element, its border lights up and the light follows the cursor. A hovered element becomes the light source for its neighbours. Crossing a border dents it and sends ripples along it. Settings has a section "Border Effects" that turns the light and the motion off separately.

## Data

- **Reads and writes:** the two switches "Glow" and "Motion", stored per device with the other device settings.
- **Reads:** the operating system's "Reduce motion" preference.

## Rules

| Rule | Why | Source |
| --- | --- | --- |
| Buttons, inputs, date fields, list rows, the rows of a session's steps nav, the entries of an encounter's queue, the encounter log's message field, adventure cards, cover images, the empty cover frame that starts an upload, the image button in an entity popup, "Create new" buttons, two-way toggles, sidebar buttons and the list names in List Configuration get the effect | "All interactive elements, buttons, inputs, ect." | Simon Schötz, 2026-12-03; hand test |
| Text editors other than the encounter log's message field, the editor toolbar's buttons and link field, menu and list entries without a frame, breadcrumbs, text links, the encounter sidebar's tabs, checkboxes, clickable icons, the up/down arrows and the large panels that hold a screen's content do not get it | A text editor would glow the whole time one writes in it; entries close together would light at once; icons and checkboxes look as they did before the effect | proposed by Claude, accepted by Simon Schötz, 2026-12-04; hand test |
| Of the image frames, thumbnails in list rows and images in the encounter view do not get the effect | A frame inside a list row would take over the light from the row | Claude's call, 2026-12-04; hand test |
| Every input in a stat block gets the border, the fields of a 5e stat block included, and their text stays whole and the block stays in its column | "I want all inputs in stat blocks, too" | Simon Schötz, 2026-12-20; hand test |
| A disabled button, input, date field or sidebar button neither lights up, ripples nor gives light | They have no hover look and cannot be used | Claude's call, 2026-12-04; hand test |
| With the cursor more than 140 px away an element looks as it does at rest, with the border it has of its own; a list row, a date field and a text field other than the search field and the encounter log's message field show none | It keeps screens calm and fits the original idea of a border that is invisible at first | proposed by Claude, accepted by Simon Schötz, 2026-12-04; hand test |
| As the cursor comes closer than 140 px the element's border lights up, brightest at the point nearest the cursor, and that point follows the cursor along the border | — | Simon Schötz, 2026-12-03; hand test |
| With the cursor inside an element its whole border glows at no less than 60 %, rising to full at the point nearest the cursor, with a faint light under the cursor | The mockup the user tuned shows it this way | Simon Schötz, 2026-12-03; hand test |
| While an element is hovered it is the light source instead of the cursor: elements within 140 px of it light up along the stretch of their border that faces it, brighter the closer they are and never brighter than the hovered element. Of elements inside one another, the innermost hovered one is the source | The same reach as the cursor's light; the user tried it in the mockup | proposed by Claude, accepted by Simon Schötz, 2026-12-03; hand test |
| A cursor over a clickable icon inside an element leaves that element its whole glow | An icon has no border | Claude's call, 2026-12-04; hand test |
| When the cursor crosses a border, on entering and on leaving, the border dents at the crossing point and ripples run from there along it in both directions, strongest at that point, until the border is back in its resting shape; a faster cursor makes a stronger ripple, and a move that jumps over an element ripples it on the way in and out | — | Simon Schötz, 2026-12-03; hand test |
| The light reaches 140 px and fades in and out with a 150 ms time constant; its line is 2 px, from the primary colour to white where brightest, with a soft 12 px glow. The ripple is 4.5 px at its strongest, 95 % of that on leaving, and 35 % for a slow cursor; its splash is 13 px wide with a wavelength of 182 px, it runs at 170 px per second, dies down at 3.2 per second, is pulled back to rest at 8 per second, and the moving part of a border catches light | "use the values I pasted last" | Simon Schötz, 2026-12-03; hand test |
| An element never shows two borders at once: a border it has of its own takes part in the light and the ripple, and keeps its colour as that colour changes, such as when a field gains focus | — | Simon Schötz, 2026-12-03; hand test |
| Clickable icons, the up/down arrows and checkboxes look and behave as they did before the effect: they do not wobble, change colour with the cursor's distance or take a border | "wobbly icons don't look good. It's better how it was before. Same with the check boxes" | Simon Schötz, 2026-12-20; hand test |
| While the light comes from the cursor and the field is not hovered, only the bottom border of a date field or of a text field other than the search field and the encounter log's message field lights up; hovered, its whole border glows | "I was not asking for a constantly visible bottom border but for the glow effect to only show on the bottom border while the light source is near and the full border show on hover" | Simon Schötz, 2026-12-21; hand test |
| The light of a hovered neighbour and of a ripple also reaches only that bottom border until the field is hovered | No other side of such a field shows before it is hovered | Claude's call, 2026-12-21; hand test |
| On image frames that tilt, the border is drawn above the picture, never behind it | "they should be over the images" | Simon Schötz, 2026-12-20; hand test |
| The "new item" button of a session's steps nav has the bottom corners of its container and square top corners, and its border follows them | "needs bottom border radius same as its container" | Simon Schötz, 2026-12-20; hand test |
| The rows of a session's steps nav and the entries of an encounter's queue are bordered like buttons, and keep the small spacing between them, for the user to judge | "I want to see how it looks" | Simon Schötz, 2026-12-20; hand test |
| Hovering an input draws its background over the whole input, also when a placeholder shows | The device name input showed a darker band one text line high inside its border | Simon Schötz, 2026-12-20; hand test |
| Settings shows a section "Border Effects" directly below Text Editing with the switches "Glow" and "Motion", both on until the device sets them and each working alone; a change applies at once and is still set after a restart | The user wants to turn both off individually | proposed by Claude, accepted by Simon Schötz, 2026-12-04; `BorderEffectsSection.test`, `useBorderEffectSetting.test`, `useBorderFxSync.test`, hand test |
| The two switches are stored per device and do not reach paired devices | Settings are kept per device | Claude's call, 2026-12-04; no test |
| With Glow off no border reacts to the cursor's distance, and every element has its hover look from without the effect. With Motion off nothing ripples and the light works as before | Both can be turned off | Simon Schötz, 2026-12-03; `useBorderFxSync.test`, `borderFxEngine.test`, hand test |
| With "Reduce motion" on in the operating system everything behaves as with Motion off, also with Motion on: the light stays and nothing ripples | The pasted values say so | Simon Schötz, 2026-12-03; `useBorderFxSync.test`, hand test |
| With Glow off and Motion on, of the borders only those visible without the effect ripple | A ripple of an invisible border cannot be seen | Claude's call, 2026-12-04; `borderFxEngine.test`, hand test |
| With Glow on the light replaces the hover shadow and outline of these elements; text colour, backgrounds, the red and green button looks, the selected state and the cards' tilt stay | Two glows would overlap; the mockup shows the new one alone | Claude's call, 2026-12-04; hand test |
| Text and icons in an element with such a border keep at least the app's small spacing to it, and two such elements next to each other keep it between them | Inputs worked without it because most had no visible border | Simon Schötz, 2026-12-03; hand test |
| While a dialog is open only elements inside the dialog react | The others cannot be clicked then | Simon Schötz, 2026-12-03; hand test |
| Inside a scroll area the light and the ripple are cut off at the area's edge like the element itself, and they stay on the element while it scrolls | — | Simon Schötz, 2026-12-03; hand test |
| With the cursor still and every ripple calmed the effect uses no CPU time | Frames drawn while nothing moves cost constant CPU | Simon Schötz, 2026-12-03; `borderFxEngine.test`, hand test |
| Clicking, typing, selecting text and dragging work on every element as without the effect | — | Simon Schötz, 2026-12-03; hand test |
| In Settings, List Configuration, a list's name, which opens its colour picker, has the shape and spacing of a button; it shows no border at rest, its border reacts like every other, its text keeps the colour chosen for the list also on hover, and it grows on hover only while Glow is off | "the list name color picker could just become something that looks like a button" | Simon Schötz, 2026-12-04; hand test |
| A click on a list's name opens the colour picker horizontally centred on that name's button, for a short and for a long name | It appeared far too far to the left | Simon Schötz, 2026-12-04; hand test |
