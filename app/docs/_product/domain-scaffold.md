# Domain Scaffold

A map for adding a new domain to the app: which kind it is, what to decide first, every shared place it has to be wired into, and which of those places nothing reports when they are forgotten. It names files and conventions and copies none of their code: open the named file for the current shape. Paths are relative to `app/`.

Give it to `/gimbal:lead` with the idea, for example: `/gimbal:lead "Add spells as a new domain, following app/docs/_product/domain-scaffold.md"`.

This document is long-lived. When a feature adds, moves or removes a shared place a domain plugs into, it updates the matching row here in the same change.

## 1. Which kind of domain

| Kind | Choose it when | Existing ones | Copy from |
| --- | --- | --- | --- |
| **Base entity type** | It is content of an adventure with a name, a description, an image and content sections, and needs no column or screen of its own | NPCs, foes, PCs, factions, locations, items | Any existing type: it is one more value of `BASE_ENTITY_TYPES`, and every module is shared |
| **Standalone, in an adventure** | It belongs to an adventure but needs its own columns, child rows or screen | Sessions, encounters | Encounters: `db/encounter/`, `domain/encounters/`, `services/encounterService.ts`, `src/data-access-layer/encounters/`, `src/screens/encounters/` |
| **Standalone, global** | It belongs to no adventure | Adventures, audio tracks, playlists | Audio tracks: `db/audio-track/`, `domain/audio-tracks/`, `services/audioTrackService.ts`, `src/data-access-layer/audio-tracks/`, `src/providers/AudioPlayerProvider/`, `src/screens/audio/` |

A base entity type cannot be global: `base_entities.adventure_id` is `NOT NULL`, and its routes, lists and pins are all per adventure.

The detail screens of sessions and encounters (`src/screens/session/`, `src/screens/encounter/`) are shaped for their own work and are no template. A new detail screen starts from `src/screens/base-entity/BaseEntityScreen.tsx`, which composes the shared parts in `src/screens/components/`.

## 2. What to decide first

Each answer switches rows of section 3 on or off. The user decides these; the last column is what the existing domains do.

| Question | What it switches on | Existing domains |
| --- | --- | --- |
| Is it synced to paired devices? | Sync | All but audio tracks |
| Can text editors mention it ("tagging")? | Entity type, Mentions, List settings | All but audio tracks; adventures are entity types that cannot be mentioned |
| Does it use the shared sortable list, with its color, columns and entry under Settings → List Configuration? | Entity type, List settings | All but audio tracks; adventures have the settings and show cards |
| Does it have a detail screen? | Entity type, Detail screen | All but audio tracks |
| Does it have an image? | Image | All but sessions and audio tracks |
| Can it be pinned? | Entity type, Pinning | All but adventures and audio tracks |
| Can it be duplicated? | Entity type, Duplicate | All but adventures and audio tracks |
| Does it store files other than images? | Files | Audio tracks only |
| Where is it opened from? | Navigation | The sidebar; the bottom bar for audio tracks |

A base entity type answers all of these by its kind. It only needs its names (plural for the type and the list route, singular for the detail route), a display label, a list color, one word for the search placeholder, an icon, its place in the sidebar, and whether tagging starts switched on.

## 3. Where to wire it in

**Reported by** says what fails when the place is forgotten. **Nothing** marks the places to check by hand.

### Every new domain

| Place | What | Reported by |
| --- | --- | --- |
| `db/_migrations/` | A new migration, last in the `migrations` array of `index.ts`; the rules are in `db/CLAUDE.md` — Migrations. Paired devices stop syncing until both run a build with the same last migration (`migrationHead`) | Nothing |
| `src/routes/` | The route files; a loader fetches what the screen needs. `pnpm run build:frontend` regenerates the gitignored `routeTree.gen.ts`, and the new route is unknown to `tsc` until then | `tsc`, at the first link to the route |
| Navigation | In an adventure: `src/components/SideBarNav/tableNavItems.ts`, whose button takes its color from the list settings. Global: a `ScreenNavBtn` in `SideBarNav.tsx` or `src/components/BottomBar/BottomBar.tsx` | Nothing |
| `src/components/Header/helper/buildBreadcrumbs.ts` | One case per route; a route without one shows no breadcrumb | Nothing |
| `dev-data-server/seed/seed.ts` | Example rows, listed by name in `docs/features/web-dev-mode.md` — Seeded mode, so a check in the browser finds them | Nothing |
| Docs | The feature page, `docs/glossary.md`, `docs/ui.md` when it brings a new look; the Domain Glossary in `app/CLAUDE.md` is an instruction file, so a new entry is left to a refine session; the exception written there covers only the columns of an entry that exists | Nothing |

### Base entity type

There is no new table, service, hook or screen. Beyond the rows above:

| Place | What | Reported by |
| --- | --- | --- |
| `domain/entities/entityTypes.ts` | The plural in `BASE_ENTITY_TYPES`. It is also the `entity_type` value, the `table_config.table_name` and the list route's last segment | Start here: it triggers the `tsc` errors below |
| `buildEntityPath.ts`, `entityTypeLabels.ts`, `baseEntitySearchHints.ts` in `domain/entities/` | Detail route segment, label, search word | `tsc` |
| `src/data-access-layer/mentions/mentionPrefetchByType.ts` | `prefetchBaseEntity` for the type | `tsc` |
| `src/components/EntityPlaceholderIcon/entityPlaceholderIcons.ts` | The icon shown without an image | `tsc` |
| `BreadcrumbListEntry.tsx` in `src/components/Header/components/BreadcrumbList/components/` | The type in the group of base types | `tsc` |
| `src/screens/components/ScreensEntityActionsMenu/helper/getEntityRouteId.ts` | The type in the group of base types | `tsc` |
| `src/screens/components/ScreensEntityActions/ScreensEntityActions.tsx` | The type in the group of base types; without it the row menu and the gear show no Duplicate or Delete | Nothing |
| The migration | Only the type's `table_config` row; `base_entities` and its sync triggers exist. Without the row the list screen throws | Nothing |
| `src/screens/adventure/components/AdventureScreenHeader/components/AdventureStats/AdventureStats.tsx` | Its count | Nothing |

These follow `BASE_ENTITY_TYPES` by themselves: sync, pinning, mention search and popup, images and their removal with the adventure, content sections, and the encounter's Add tab with its type filter.

### Standalone domain: its own modules

In this order, each by the conventions of its layer:

1. `domain/<plural>/` — errors, constants and rules, exported from `domain/index.ts` (`domain/CLAUDE.md`).
2. `db/<singular>/` — schema, types, CRUD (`db/CLAUDE.md`). A table in an adventure has `adventure_id` with `ON DELETE CASCADE`; a child table references its parent the same way.
3. `services/<singular>Service.ts` (`services/CLAUDE.md`).
4. `src/data-access-layer/<plural>/` — keys, query options, hooks, exported from the layer's `index.ts` (`.claude/rules/src-data-access-layer.md`).
5. `src/screens/<plural>/` and, with a detail screen, `src/screens/<singular>/`, exported from `src/screens/index.ts` (`.claude/rules/src-screens.md`).

A domain in an adventure also gets its count in `AdventureStats.tsx`, which nothing reports.

### Standalone domain: by decision

| Decision | Place | What | Reported by |
| --- | --- | --- | --- |
| Entity type (when section 2 switches it on) | `domain/entities/entityTypes.ts` | The table name in `ENTITY_TYPES`; it must equal the table's real name, because mention search and pinning put it into their SQL | Start here |
| | `buildEntityPath.ts` and `entityTypeLabels.ts` in `domain/entities/` | Detail route segment, label | `tsc` |
| | `BreadcrumbListEntry.tsx`, `getEntityRouteId.ts` (paths above) | A case each, with a crumb component that shows the entity's name | `tsc` |
| Mentions | `mentionPrefetchByType.ts` (path above) and `MentionPopupContent.tsx` in `src/components/MentionPopup/components/MentionPopupContent/` | Prefetch and popup content. Both cover every entity type but adventures; one that must not be mentioned is excluded in `domain/mentions/mentionEntityType.ts` | `tsc` |
| | `table_config` | `tagging_enabled` 1 offers it in editors, and `scope` decides whether the search is limited to the adventure. A mention of a `global` entity links to `/<segment>/<id>`, so that route must exist | Nothing |
| List settings | The migration | A `table_config` row, as in `db/_migrations/1786186021664_add_encounters.ts`. Every row appears under Settings → List Configuration. The table must be an entity type, or the row's settings never reach a paired device | Nothing |
| | The list screen | `SortableList`, as in `EncountersScreen.tsx`; the route's loader fetches the list settings too | Nothing |
| Detail screen | `ScreensEntityActions.tsx` (path above) | A case with the domain's action rows | Nothing |
| Sync | `db/_sync/registry.ts` | The table, after its parents | Nothing, when the triggers are missing too |
| | The migration | Three `trg_sync_<table>_…` triggers, a frozen copy as in `1786186021664_add_encounters.ts` | `registry.test`, once either half exists |
| | Query keys | A key's first element is a string that does not start with `device`: after a sync every other query is refetched, those are not | Nothing |
| | `SYNC_PROTOCOL_VERSION` in `domain/sync/messages.ts` | Bump it only when synced values change without a migration, because an older build would skip those rows; a new migration already pauses sync | Nothing |
| Image | The table | `image_id` referencing `images` with `ON DELETE SET NULL`. When the table is synced, the check for images still in use finds it by itself; when it is not, `db/image-references.ts` has to learn it | Nothing |
| | `deleteAdventure` in `services/adventureService.ts` | Its image ids join the ones collected there; otherwise deleting the adventure leaves the image files behind | Nothing |
| | Every place that shows it | Upload control (`UploadImgBtn`), Cover column of the list, placeholder icon (`ImagePlaceholderEntityType`), mention popup (`EntityPopupBody` with `imageId`, `imageTitle` and `onImageOpen`, as in `EncounterPopupContent`) | The icon by `tsc`, once the type is added; the rest by nothing |
| Pinning | The table | A nullable `pinned_order`. `db/pinned-order.ts` reads `adventure_id` too, so a global domain cannot be pinned without a change there | Nothing |
| | The list's query key | Its first element is the table name, because pinning refreshes the list by it | Nothing |
| Duplicate | `db/<singular>/duplicate.ts` and the service | `db/CLAUDE.md` — Duplication. An image is copied, never shared, and child rows are copied through `services/partialCopy.ts` | Nothing |
| Files | `src-tauri/src/commands/<domain>/` | Commands built on `app_files.rs`, registered in `commands/mod.rs` and `lib.rs` | Nothing until it is called |
| | `dev-data-server/` | The same commands in `commands.ts`, the file-name check in `requestGuard.ts`, the data folder in `installedAppData.ts` and `vitePlugin.ts`, and fixtures in `fixtures/` with their folder in `fixtureCycle.ts`; otherwise the browser version and the dev data copy lack the files | Nothing |
| | `db/_system/`, its key in `domain/database/databaseNames.ts`, and `services/database.ts` | A list of unfinished files and its cleanup at startup, as audio tracks and images have, so a quit part-way leaves no stray file | Nothing |
| | Sync and backup | Sync transfers files for images only, and the database backup holds rows, never files. Ask the user whether the new files stay on the device, as audio tracks do; anything else is a feature of its own | Nothing |

## 4. Before calling it done

Walk every row marked **Nothing** that applies, then try the domain in `pnpm run web:seed`: open it from the navigation, read the breadcrumb, create, rename and delete an entry, and, where they apply, mention it, pin it, duplicate it and delete its adventure. Sync, the native file dialog and stored files need the Tauri app.

## Adding a content section type

Not a domain, but wired into several places as well. A type is registered in:

1. `BASE_ENTITY_CONTENT_SECTION_TYPES` (`domain/base-entity-content-sections/contentSectionTypes.ts`), whose order is the type menu's order.
2. `contentSectionTypeLabels.ts` beside it.
3. `contentSectionContentSchemas.ts` beside it: the schema each local write is checked against, or `null` for content stored unchecked.
4. The `section.type` switch of `src/components/ContentSectionBody/ContentSectionBody.tsx`, with a body component, when the plain text editor is not enough.
5. `SYNC_PROTOCOL_VERSION`, bumped, because an older build skips rows of a type it does not know.
