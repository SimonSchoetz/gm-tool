# Content section bodies

**Purpose.** The GM sees a content section the same way in both places that show it: editable on the base entity's screen, read-only in the entity's mention popup. Each section type (Text, Basic Stat Block, 5e Stat Block) has one body component of its own, used by both, so the popup shows exactly what was written in the panel.

## How it works

Happy path:

1. On a base entity's screen, the content panel shows the selected section through its type's body: a Text section as a text editor, a 5e Stat Block as its structured fields (see `five-e-stat-block.md`), a Basic Stat Block as the HP number field with the text editor underneath. Every edit autosaves.
2. In the entity's mention popup, the selected section is shown through the same body, read-only and laid out as on the screen. A Text section shows its text, a 5e Stat Block its fields (see `five-e-stat-block.md`); a Basic Stat Block shows "HP" and its value in a read-only field, then the text, with no indent on the HP row.
3. On the screen and in the popup the section stands in an area of one width and height, whatever its type and however much it holds; longer content scrolls inside it. In an editable Text section or Basic Stat Block, a click in the empty area below the text places the caret at the text's end.
4. The entity's image stays beside the section region in the popup; stepping between sections (burger, up/down) slides only the section region.
5. The Session popup shows the session's summary and the Encounter popup the encounter's description, read-only.

Failure:

- A section with no content shows the editor's placeholder on the screen and an empty area in the popup.
- An entity with no sections shows the image alone in the popup.

Where the user waits: the popup shows only its header until the entity's sections have loaded (see `section-carousel-mention-click.md`).

## Data

- **Reads:** the entity's content sections — type, name and content — from the cache every body shares; a section opened in the popup shows the screen's latest saved content.
- **Writes:** only the panel's editable bodies write (a text body its content; a Basic Stat Block its HP and text together, see `basic-stat-block.md`). The popup writes nothing.

## Rules

| Rule | Why | Source |
| --- | --- | --- |
| On a base entity screen, Text, Basic Stat Block and 5e Stat Block sections are editable and autosaved on the screen, the Basic Stat Block with its HP rules (see `basic-stat-block.md`) and the 5e Stat Block as its structured fields (see `five-e-stat-block.md`) | — | Simon Schötz, 2026-10-24; `readSaveableWholeNumber.test` |
| In the entity's mention popup, a Text section shows its text read-only, laid out as on the screen | — | Simon Schötz, 2026-10-24; no test |
| In the popup, a Basic Stat Block section uses the screen's layout: "HP" and its value then the text, with HP as a read-only input; an empty HP shows the label and an empty field | One component per type renders the same structure in both modes | Simon Schötz, 2026-10-24; no test |
| In the popup, a 5e Stat Block section shows its fields read-only, as the screen shows it | — | Simon Schötz, 2026-10-24; no test |
| No component, file, prop, helper or CSS class name in the popup or panel code contains "summary"; the exceptions are the Session's own `summary` data field and a section the user named "Summary". The rule is about code naming, not UI labels | — | Simon Schötz, 2026-10-24; no test |
| A section with no content shows the editor's placeholder on the screen and nothing but the empty area in the popup | A read-only text editor renders no placeholder | Simon Schötz, 2026-10-24; no test |
| The entity image stays beside the section region in the popup, whatever the section type; stepping between sections slides only the section region | The image belongs to the entity, not to a section | Simon Schötz, 2026-10-24; no test |
| Session and Encounter popups show `session.summary` / `encounter.description` read-only; the Session's `summary` column stays as it is | They have no content sections | Simon Schötz, 2026-10-24; no test |
| A section opened in the popup while the same section is open on the screen shows the screen's latest saved content | Every body renders from the shared query cache, and an unfocused editor adopts a changed value | Simon Schötz, 2026-10-24; no test |
| Each content section type is rendered by one body component shared by the screen panel (editable) and the popup (read-only), selected by a mode | Both places render the same content; one component per type keeps them from drifting apart | proposed by Claude, accepted by Simon Schötz, 2026-10-24; no test |
| The Basic Stat Block body has one render path: `readOnly` on the HP input and the text editor, the HP a read-only input in the popup, the editor's change handler only when editable, the editable padding class the only conditional | Simpler than a separate read-only branch; a change handler passed to a read-only editor would save a checklist tick made in the popup | Simon Schötz, 2026-10-24; no test |
| The HP is part of the Basic Stat Block body, never a header slot of a generic body | HP is stat-block content, not a header; a header slot mixes concepts | Simon Schötz, 2026-10-24; no test |
| In read-only mode the Basic Stat Block's HP row carries no gutter padding, so it lines up with the text | A read-only text editor has gutter width 0 | Claude's call, 2026-10-24; no test |
| In read-only mode the 5e Stat Block's fields carry no left padding, so in the popup they start as close to the image as a Text section's paragraphs; on the screen they keep their left padding | The popup's sections share one left edge | Simon Schötz, 2026-11-19; no test |
| On an entity screen and in a mention popup the area holding a content section has one width and one height for every section, text and stat blocks alike, and the editable text editor fills it: switching between sections with different amounts of text leaves it unchanged | "when navigating between different content sections with different amount of content, the window dimensions don't jump around" | Simon Schötz, 2026-12-02; hand test |
| A section longer than the area scrolls inside it, and the area does not grow past its maximum size | — | Simon Schötz, 2026-12-02; hand test |
| In an editable section, a click anywhere in the empty part of the area below the text, the fading strip at its bottom edge included, places the caret at the end of the text; a click in the strip above the first line places it at the start, as in any text editor | — | Simon Schötz, 2026-12-02; hand test |
| The encounter screen's middle column, which shows the shown combatant's mention popup content, uses the same fixed-size area, so switching sections does not resize it | The column documents itself as the entity's mention popup content | proposed by Claude, accepted by Simon Schötz, 2026-12-02; hand test |

## Open points

None in the open-questions register.

Not yet registered: a hand check in the browser pane (`pnpm run web`) is still open: a Basic Stat Block popup's "HP" label starts at the same left edge as its text and the row looks like the screen's apart from the input. In the Tauri app, the area's size on switching sections on macOS and the caret after a click below the text on macOS and on Windows are hand checks. The layout rules above depend on them.

## Where to look

- Shared bodies: `ContentSectionBody` (the dispatcher), `TextSectionBody`, `BasicStatBlockSectionBody` with the shared `readSaveableWholeNumber` helper, `FiveEStatBlockSectionBody`, and the `SectionBodyProps` type.
- Screen: `BaseEntityContentSectionPanel`.
- The area's size and click area: the stylesheets of `ContentSectionBody`, `TextSectionBody`, `BasicStatBlockSectionBody` and `EntityReadOnlyView`, with the `scroll-edge-fade` stylesheet.
- Popup: `BaseEntityPopupContent`, `EntityReadOnlyView`, `EntityPopupBody`, `EntityPopupBodyText`, `SessionPopupContent`, `EncounterPopupContent`.
- Tests: `readSaveableWholeNumber.test`, `FiveEStatBlockSectionBody.test` and its field components' tests, `EntityPopupBody.test`. The Text and Basic Stat Block bodies have no test: components carry none unless a handler alone decides an outcome.
