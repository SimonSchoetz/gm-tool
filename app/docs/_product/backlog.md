# Product Backlog

## Closed Beta Ready

- Fix (scroll fade): When fade is active and element gets delete, so there is effectively no scroll anymore, the fade is still there. -> No scroll should enatil no fade
- Fix (text editor toggle):
  - When content of toggle body is long with mutliple lines, the toggle spacing gets squeezed a little, effectively not alligning properly with toggles that have short body contents. -> The allignment of toggles should not be affected by body lengths
  - When the cursor is somewhere in the body and I fold the toggle, it looks like the cursor is at the end of the toggle header. When I try to navigate with arrow keys or hit enter, the cursor is not moving. Then, when I unfold the togggle again, I see now that new lines were added inside the body where the cursor was last. BUT: when fold the toggle and type something to add characters, they are added to the toggle heading -> when I fold the toggle, the header should become focused so the cursor doesn't stay in the body
- Feature (Encounter Queue): Names should be colored by their entity color
- Fix (sync): During a sync, only a partial image was displayed on the device that copied contents over from another device. A move of the frame also translated over to the other device but the image stayed partial. After a reupload, the image was transferred properly
- Feature: Syncing in progress indicator in Header
- Feature: right click context menu with inspect mode
- Feature: Shrinkable main nav menu

## Open Beta Ready

- Epic: Stable and secure build for mac and windows
  - hard drive access (as wide as need be, as narrow as possible)
  - managing data directory
    - first start: should ask if relocate or create new
      - relocate db functonality
      - chosing db/asset location functionality
- Epic: Online community
- Feature: Database encription?
- Feature: Export sessions as .md (and pdf?)
- Feature: full data export for manual backups
- Feature: data import from manual backups
  - needs to take care of versions of db (e.g. newer version of db schema is tried to be loaded into old version of app)
- Feature: On-Page-Search (cmd+f) <- works natively on windows but not on mac

## v1.0.0 Ready

- Epic: Infrastructure to provide app downloads
- Developer ID and notarized app
- Licencing
- Feature (Content): Onboarding
- Feature (Content): Revise All existing texts like session step tooltips and templates
- Feature (Content): Session Zero / Safety Tools
- Feature: Custom title bar

## Ideas Dump (unsorted)

- Feature: Random Tables (see feature outline)
- Epic: NPC Generator
  - config like lists of traits & quirks, backgrounds, ancestries, etc.
  - For quick, random generation: mechanic how common e. g. a ancestries in this world is
- Feature (Text Editor): Embedded images
- Feature: Pin favorites in list screens and make them orderable via drag&drop
- Feature: References List (Where each screen is tagged)
- Feature: Session Log Screen
- Feature: Image Drag&Drop
- Epic: Loot generator
- Epic: Monster generator
- Epic: Combat generator
- Feature: Source Material organization
  - Feature: Bulk import material, e. g. items
- AI USAGES
  - compact notes (keep meaning and context and shorten text with grammar adjustments ect.), e. g. `"beschützt die Kinder von Gräfin Sansuri"` -> `"schützt Gräfin Sansuri's Kinder"`
