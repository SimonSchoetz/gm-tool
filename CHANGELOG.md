# Changelog

All notable changes to GM Tool are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

## [v0.23.0] - 2027-01-01

### Added

- The app has a music player. A bar at the bottom of every screen shows the loaded track and has play, previous, next, shuffle, repeat, volume and a position line. Music keeps playing while you change screens, and after a restart the last track is back in the bar, paused.
- The new Audio screen, opened from the bottom bar, holds your audio tracks. MP3, M4A, AAC, WAV, FLAC and OGG files are copied into the app. Tracks can be renamed, searched, sorted by name or date added, and deleted. The loaded track's row shows its progress.
- Playlists: create, name, colour, reorder and delete them, add saved tracks or upload files straight into one, and start one from the bottom bar on any screen. The bar takes the playlist's colour.
- Each playlist has its own settings: start with the first track or where it stopped, come in with a cross-fade or at full volume, cross-fade between tracks or not, and its own shuffle and repeat.
- Audio tracks and playlists belong to no adventure and stay on the device; they are not synced.
- Clicking a drag handle opens a menu that moves the item up, down, to the top or to the bottom, in session steps, content sections, the encounter queue and playlists.
- The border and light of a hovered or open sidebar button show the colour set for its list in Settings.

### Changed

- Dragging by a handle starts after a few pixels of movement, so a click no longer starts a drag.
- Delete dialogs take the keyboard focus when they open and return it when they close.
- Updated the app's dependencies, including the networking library, TanStack Router, the animated background's graphics library and the icon set.

### Fixed

- Downloading an app update shows its progress.
- The type filters in the encounter's Add tab and the switches in Settings change at once when clicked.
- The Adventures button in the sidebar uses the colour set for it in Settings.
- The keyboard focus ring is visible on every button, and checkboxes can be reached with Tab on macOS.
- The device name field in Settings has the same spacing as other fields.

## [v0.22.1] - 2026-12-26

### Changed

- Updated the app's dependencies, including the library that syncs between devices and the icon set.

### Fixed

- The glowing borders show in their intended colours in the installed app, with a bright spot nearest the cursor. They were all red, with a dark spot at the cursor.
- On Windows, the app no longer becomes slower the longer the cursor moves over glowing borders.

## [v0.22.0] - 2026-12-21

### Added

- The borders of buttons, fields, list rows, cards and other interactive elements light up as the cursor nears them, brightest at the point nearest the cursor, and ripple when the cursor crosses them. A hovered element lights the borders of its neighbours, and a focused text field keeps its border lit. Delete dialogs, danger buttons and success buttons glow in their own colour; read-only and disabled elements stay unlit.
- Settings has a new Border Effects section, below Text Editing, with Glow and Motion switches that turn off the light and the ripples separately. Both are on by default and are kept per device. With the system's Reduce Motion setting on, nothing ripples.
- A combatant's name in the encounter queue shows in the colour List Configuration gives its entity's type, as mentions and the side navigation already do. Random combatants, combatants whose entity was deleted, and events keep the normal text colour.
- In Settings, List Configuration, a list's name looks like a button, and its colour picker opens centred on it.

### Changed

- Updated the app's dependencies, including the Tauri stack, the Lexical text editor, TanStack Router and the icon set.

### Fixed

- A toggle in the text editor lines up with the other toggles however long its body is.
- Folding a toggle while the caret is in its body moves the caret to the end of its header, so typing and Enter no longer change the hidden body.
- A scrolling area's fade disappears when deleting content leaves nothing to scroll.

## [v0.21.0] - 2026-12-03

### Added

- Settings has a new Text Editing section with Autocorrect and Auto-Capitalization toggles. Both are on by default, which keeps the system's own behaviour. Switching one off applies to every text editor and text field at once, and the choice is kept per device.
- Lists can mix bullets, numbers and checkboxes: choosing a list type from the slash menu or the floating toolbar changes only the selected items, not the whole list. When a list item is dragged out of a list, its sub-items keep their own types.

### Changed

- A content section keeps the same width and height when you switch between sections, on an entity screen, in a mention popup and in the encounter screen's middle column. Clicking in the empty area below the text places the caret at its end.
- The text formatting buttons in the floating toolbar tell screen readers whether they are active.

### Fixed

- The Settings panel no longer widens when you hover over something on it.
- A mention popup opened near the edge of the window stays inside the window, also when its content finishes loading after it opens.
- A mention popup that was moved back inside the window follows the pointer from the first move when you drag it.
- Each toggle in Settings tells screen readers which setting it switches, such as "Background Animation: Enabled".

## [v0.20.2] - 2026-11-29

### Fixed

- A mention copied with a selection that reaches past a read-only text, such as from one step into the next in a session's in-game view, pastes as a mention that still links to its entity instead of as plain text
- Check list boxes can be ticked again by clicking them

## [v0.20.1] - 2026-11-27

### Added

- Dates show a three-letter month, e.g. "Nov 27, 2026", in an adventure's start date, the date columns of the lists and the default names of newly created adventures, encounters and entities
- On a wide window the encounter screen stops widening at the width its columns and notes editors use, and sits centered
- On a wide window the Sessions, Encounters and entity lists stop widening at 1200px, and sit centered
- The Adventures screen shows at most 4 cards per row, centered, and its rows stay together on a tall window

## [v0.20.0] - 2026-11-26

### Added

- Set HP in the encounter's Actions tab sets the selected combatants' current HP to the typed amount, capped at their max HP, beside Set temp HP and Set max HP; the Log records it as "Current HP" and it can be reverted
- One button in the Actions tab marks or unmarks the selected combatants as defeated
- Mark defeated sets a combatant's current HP and temp HP to 0, and a Heal or Set current HP that ends above 0 unmarks a defeated combatant; reverting either restores both the HP and the mark
- Each selected combatant's row in the Actions tab shows its HP figures and an HP bar
- A combatant with temp HP has a frame along its queue image that climbs up both sides with its temp HP's share of max HP, closing across the top once temp HP reaches max HP

### Changed

- Updated the app's dependencies, including the Tauri stack, TanStack Query, the icon set and the device sync library

### Fixed

- In the installed app, a scrolling area's top fade no longer stays at full strength when it is scrolled to the top

## [v0.19.0] - 2026-11-23

### Added

- Every list row's menu in the Sessions, Encounters and entity lists offers Duplicate and Delete beside Pin
- Duplicate and Delete moved into a gear popup beside the name on the entity, encounter and session screens (a session's in Prep), and an adventure's Delete into one on its screen
- Escape closes the topmost open popup
- The encounter queue shows each entry's name, on up to two lines, in place of its HP figures; the red tint and grey look still show HP
- Remove in the encounter's Actions tab asks for a one-click confirm naming what it removes
- The shown combatant's entity panel has the Navigate icon of the mention popup, which opens the entity's screen

### Changed

- The encounter Log lists only what helps read back a fight: adding to the queue writes no log line, and reverted entries and their "Reverted" lines are hidden
- A Removed entry in the encounter Log can no longer be reverted
- The Actions tab is split into HP and State sections with full-width buttons, Damage and Heal side by side; Damage and Remove glow red on hover and Heal green; the whole tab scrolls when it is taller than the sidebar
- Event tiles and the queue panel have the same rounded corners as combatant images and the combat notes
- Every scrolling area fades at its edges, now including the encounter queue, the adventures list and the pop-up menus (section menu, slash commands, table handle menu, mention suggestions)

### Fixed

- Disabled buttons fade again
- Popups have the glass panel border, and a read-only 5e stat block starts at the section's left edge like text

## [v0.18.0] - 2026-11-19

### Added

- Scrolling areas fade their content out toward the top and bottom edges instead of cutting it off: the text editors, the content section panel, the sidebar, the lists, the prep and in-game views, the encounter notes and the message composer; the line you are typing on and a row you scroll to stay clear of the fade
- Drag blocks inside an open toggle's body, and move them into, out of and between toggles
- Drag list items at any depth, together with their sub-items, into, out of and between lists
- Fold a step's section in the in-game view from its header, and unfold it from the steps navigation

### Changed

- The three list styles indent by the same, wider step, and a check item's checkbox no longer sits under the drag handle
- The mention dropdown has a fixed width
- Screen readers announce the loading indicator and the options of the mention dropdown

### Fixed

- In a toggle's header, Enter splits the header at the caret and sends the rest to the body (or after a collapsed toggle), Enter at the start of the header adds an empty line above the toggle, Shift+Enter inserts a line break, and Backspace at the very start turns the toggle into plain blocks without deleting anything
- Pasting into a toggle's header puts the first pasted paragraph into the header and the other blocks where Enter would lead, instead of splitting them out next to the header; a toggle saved with stray blocks next to its header is repaired when the text opens
- The empty-line hint stays on a heading header's text line and on one line beside a check item's checkbox
- Picking a mention with Return right after the typed query changed inserts it at the caret instead of failing
- A mention's hover popup closes when its badge is removed
- Typographic substitution in name fields works from the first keystroke into a field that already holds text
- Pinning and unpinning sync from either paired device
- Sync no longer loses an entry whose parent changed after it and arrives in a later batch
- Replacing an image keeps entities pointing at an image the whole time, images left behind by a quit in the middle of an image change are deleted at the next start, and a failed duplicate leaves no half-made copy
- Reordering sections, steps and queue items, and adding to them, can no longer leave a half-written order after a failure or quit, and two adds at once no longer take the same position

## [v0.17.0] - 2026-11-03

### Added

- An encounter can have a cover image: upload it first in the encounter screen's left column; it also shows in the encounter's mention popup
- Lists show a Cover cell with the placeholder icon of its domain when an entry has no image, and the queue and Add-tab rows show it too
- The shown combatant's middle column now displays the entity's read-only popup content, and its entity image can be edited beside the content sections
- An entity's image opens full screen, read-only
- Revert in the encounter Log is an icon

### Changed

- The encounter screen's left and right columns are 200 px wide, and the right column's tabs fit it
- The encounter queue's style: tooltip names, crossed swords for defeated combatants, compact HP
- Adding a combatant is a plus icon and adds one combatant per click, without a quantity field
- The shown combatant's middle column no longer repeats its HP line, and the Log icons are smaller

## [v0.16.0] - 2026-11-01

### Added

- The encounter screen is enabled in the navigation bar, with a draggable combat queue, combatants added from your entities, and combat notes
- Act on a selected combatant from the Actions tab: HP changes, defeat and removal are derived from the combat log, and defeated combatants are hidden
- Combat log with a message composer, plus Revert and Delete for typed entries
- Select several queue entries at once, act on them as a group, and drag the selection as one block
- Click a combatant to show it in the middle column: editable combat name, HP, its own notes, and its entity's sections and description
- Add random combatants and events to an encounter, and duplicate a queue
- 5e stat block content section; read-only text fields show as plain text
- Section carousel in the entity screen's content panel and in the mention popup, which now also opens on a click on the mention badge

### Changed

## [v0.15.1] - 2026-10-22

### Fixed

- The background grid shows again in release builds, where the restricted content security policy from v0.15.0 had stopped it from rendering

## [v0.15.0] - 2026-10-21

### Added

- Base entities (Foe, NPC, PC, Faction, Location, Item) now have content sections you can add, rename, reorder, switch, and delete on the entity screen, and switch in the entity's mention popup
- Added a basic stat block content section with an HP field and a text editor; its HP shows in the mention popup
- The content section navigation opens as a popup next to the burger, with a translucent surface and rounded corners
- A base entity's summary shows as a popup-style content section panel
- Adventure, base entity, and encounter screens share the session screen's header layout
- The database is backed up automatically before pending migrations run

### Changed

- Autosaves are debounced per field and are flushed when you leave a screen
- Updated the app's dependencies, including the Tauri stack and Lexical editor

### Fixed

- Images are replaced only after the new image is saved, so a failed replacement no longer loses the old one
- Sync applies each deletion once and ignores updates older than a recorded deletion
- Hardened the sync channel: stricter device pairing, validated peer data, and a restricted content security policy

## [v0.14.1] - 2026-08-29

### Fixed

- Removed excessive drop shadow on holographic images
- Fixed header overflow when entity names are long
- Fixed various UI issues on the session screen
- Fixed spacing in block drag handle components
- Restored anchor element reference that was accidentally dropped during a merge

## [v0.14.0] - 2026-08-27

### Fixed

- Fixed a crash on startup that could happen if a database update was interrupted, leaving the app unable to launch until manually repaired
- Error screens now show what went wrong instead of a blank "Something went wrong" message

## [v0.13.2] - 2026-08-23

### Fixed

- Devices on the same network find each other again on Windows machines where a virtual network adapter (such as WSL, Hyper-V, or a VPN) was silently capturing local network discovery

## [v0.13.1] - 2026-08-23

### Fixed

- Editing a Foe, PC, NPC, Faction, Location, Item, Encounter, Adventure, or Session's description, then navigating to another entity of the same type, no longer overwrites the new entity's content with the previous one's
- Fixed content clipping and popup list styling overflow issues

## [v0.13.0] - 2026-08-22

### Added

- Query prefetching on mention popup hover for faster navigation
- Route data loaders for detail and list screens, improving initial load times
- Layout-stable pending placeholders for images while loading

### Fixed

- Sidebar no longer shrinks when window width becomes too small
- Forward and backward navigation buttons now show correct disabled state
- Text editor fills its full parent height in edit layouts
- Pasted table content no longer inherits Lexical's baked-in header background
- Anchored popups now flip below their anchor when they would overflow above the viewport
- Domain scaffold route templates now sync correctly with loader requirements

### Changed

- Removed custom scroll area implementation in favor of native scrolling
- Extracted shared `MentionEntityType` union for reuse across domains
- Extracted shared duplicate-mutation hook for cleaner code organization

## [v0.12.0] - 2026-08-07

### Added

- Adventure headers now show live counts of sessions, PCs, NPCs, factions, locations, foes, and items
- Added a settings button to the Header

### Fixed

- Row-action and new-item button hover shadows no longer get clipped by list padding
- The row-actions menu button now fills the full height of rows without an avatar
- The text editor no longer overflows past the name input in the edit layout
- The screens sidebar now scrolls its own content instead of the whole window
- The side nav now scrolls its own content instead of the whole window

### Changed

- Moved forward/back navigation from the side nav to the Header
- Reworked the basic app layout
- Removed the duplicate settings button from the side nav and fixed its clipped shadow
- Restyled the row actions menu

## [v0.11.0] - 2026-08-07

### Added

- Every entity — NPCs, PCs, Foes, Factions, Locations, Items, and Sessions (with their session steps) — can now be duplicated from its detail screen sidebar
- The app now uses IBM Plex Sans and IBM Plex Mono throughout, self-hosted instead of relying on system fonts
- Typing `--`, `->`, or `<-` now automatically converts to an em dash or arrow (—, →, ←) in the text editor and in name, search, and delete-confirm inputs
- Any item in the seven list screens can now be pinned from a new row-actions menu — pinned items collect in a "Pinned" section above the rest of the list and persist across restarts and paired devices

## [v0.10.1] - 2026-07-30

### Fixed

- The slash command popup now highlights the focused option when navigating with arrow keys, matching what hovering already did
- Clicking an embedded link in a mention popup now opens it in the external browser instead of navigating within the app, and the link preview no longer renders behind the mention popup
- The floating text-formatting toolbar no longer closes while typing a link URL longer than the input field

### Changed

- Faction, Foe, Item, Location, NPC, and PC detail screens now share a unified layout. Name was moved out of the summary field and is now positioned above the text field
- List screens got UI overhall to be a little more compact

## [v0.10.0] - 2026-07-27

### Added

- Toggle blocks — collapsible sections with a header and body, insertable via the /toggle slash command, that also copy-paste as native `<details>`/`<summary>` elements into other applications

### Fixed

- Nested checklist items no longer draw a checkbox at every indentation level — only the deepest item shows one, and clicking where a phantom checkbox used to be no longer toggles anything in read-only mode
- The slash-command hint on an empty line inside a nested list no longer stays pinned to the left edge — it now follows the line's actual indentation

## [v0.9.0] - 2026-07-26

### Added

- @-mentions in the text editor can now be bold, italic, or underlined like any other text

### Changed

- Mention badges now show the entity's current name and color live, instead of a stale snapshot from when the mention was created
- Hovering a mention whose entity was deleted now shows a popup instead of a bare broken state
- Copying and pasting a formatted mention now preserves its formatting

## [v0.8.3] - 2026-07-24

### Fixed

- Adventures and their content created before device sync was introduced were never synced to paired devices — a migration now backfills them so they sync like any other data

## [v0.8.2] - 2026-07-24

### Fixed

- Device sync could fail to discover paired devices in the installed macOS build — the app was missing the local-network/Bonjour permission declaration required outside of `tauri dev`

### Changed

- Loading placeholders now show a loading icon instead of "Loading..." text throughout the app

## [v0.8.1] - 2026-07-24

### Fixed

- Device sync section was missing from the Settings screen — now shown again
- Typo in the "Potential Scenes" session step placeholder

## [v0.8.0] - 2026-07-24

### Added

- Device sync — pair devices on the same network and keep adventures, sessions, NPCs, and other data automatically synced across them
- Sync status indicator shown for each paired device in the Settings screen

## [v0.7.1] - 2026-07-22

### Fixed

- Elements and icons in prep view and text editor are prevented from shrinking when space gets tight
- Idle backdrop is no longer draining recources due to unnecessary rerenders

## [v0.7.0] - 2026-07-08

### Added

- Table edge handles — hover over the top or left edge of a table to insert or delete rows/columns, or toggle header rows/columns, via a popup menu

## [v0.6.0] - 2026-07-05

### Added

- `/` slash command menu in the text editor — insert headings, bullet/numbered lists, a checklist, or a table, grouped by section and navigable with arrow keys
- A hint ("Start typing or use / for commands") appears when the cursor is on an empty block
- rudimentary 3x3 Tables in the text editor — insert via the slash command

## [v0.5.2] - 2026-06-30

### Fixed

- Custom session steps Input reners again
- Removes blurron hover on holo images

## [v0.5.1] - 2026-06-30

### Fixed

- Floating toolbar no longer appears at the wrong editor's position when multiple text editors are active on the same screen
- Update check no longer briefly shows "up to date" while still loading the update status

## [v0.5.0] - 2026-06-29

### Added

- App updater in the header — check for updates, download, and install without leaving the app
- Section titles displayed in the ingame view

### Fixed

- Placeholder in the ingame view no longer appears when it should not

### Changed

- Text editors now have a maximum width to improve readability
- App version removed from the Settings screen
- App window opens at a smaller default size

## [v0.4.0] - 2026-06-28

### Added

- Background animation toggle in the Settings screen — disable the animated beams while keeping the grid visible

## [v0.3.0] - 2026-06-28

### Added

- Embedded links in the text editor — select text, enter a URL, and it renders as a clickable link
- Floating toolbar now displays link controls alongside text formatting options
- Shared `EditorPopup` component unifies popup positioning across all editor overlays

### Fixed

- Toolbar positioning now updates immediately when formatting changes reflow text
- Toolbar no longer closes when removing a format that collapses the selection
- Open-link popup no longer appears while dragging to create a text selection
- Link state resets correctly when clicking outside the toolbar
- Image title hover area fixed
- Divider height restored after layout refactor

## [v0.2.1] - 2026-06-14

### Changed

- Holo image title hidden on all screens except the adventure screen
- Holo FX visual refinements: adjusted beam and glare effect

## [v0.2.0] - 2026-06-05

### Added

- New app logo

## [v0.1.0] - 2026-06-04

### Added

- Initial release
