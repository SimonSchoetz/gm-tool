# Dev data mirror

**Purpose.** `pnpm run dev` from `app/` replaces the Tauri dev app's database, images and audio files with a fresh copy of the installed release app's data before it launches — asking first when the dev app already holds data — so the dev app lists the same adventures, entities, sessions, images and audio tracks as the release app holds; web mode then serves a copy of that same dev data in the browser. The dev app keeps its own device identity and paired devices.

**Users.** The developer, who runs `pnpm run dev` and pairs the dev app only with test devices; the mirror is a development tool and never reaches a release build.

## How it works

`pnpm run dev` runs `node dev-data-server/runDevMirror.ts` and then `tauri dev --config src-tauri/tauri.dev.conf.json`, joined by `&&`. When the dev app already has a database, the entry asks whether to replace the dev data with a copy of the installed app's data, and only `y` or `yes` does. The copy is built in a staging folder and swapped in once complete, and the dev app then starts on it.

Where the user waits: at the prompt, when the dev app already holds data; then, before the dev app window opens, for the copy of the database, images and audio files.

## Data

- **Reads:** the release app's database, `images/` and `audio/` under `~/Library/Application Support/com.gm-tool/`, and the old dev database for the three preserved sets.
- **Writes:** the dev data directory only — its database, `images/` and `audio/` are replaced; a `-wal` file the release app left beside its database is recovered in place when the copy opens and closes it.
- **Never:** the release app's files are not changed (the `-wal` recovery excepted), and the dev `connectivity/` folder and `gm_tool.db.bak-*` files are not touched.

## Rules

| Rule | Why | Source |
| --- | --- | --- |
| `pnpm run dev` replaces the dev app's database, images and audio files (`com.gm-tool.dev`) with a fresh copy of the installed release app's data only after the developer answers `y` or `yes` (any case) to the prompt; the dev app then lists the same adventures, entities, sessions, images and audio tracks as the release app held at that moment, and every copied audio track has its file. Enter or any other answer keeps the dev data: a change made in the dev app survives quitting it and running `pnpm run dev` again, and a change made in the release app between the two starts shows up only after a `y` | "When I start the app in dev, it should ask me if I want to overwrite the current dev db with prod"; the developer decides at each start whether dev data is worth keeping, e.g. to test a restart, and a mistyped answer never destroys dev data | Simon Schötz, 2026-10-29; `startDevMirror.test` |
| A dev session leaves the release app's data directory (`~/Library/Application Support/com.gm-tool/`) as it was; the one accepted exception is a `-wal` file, with its `-shm` file, that the release app left beside its database, which is recovered in place by the copy step web mode shares | The release data is the developer's real campaign data | Simon Schötz, 2026-10-20; `devMirror.test`, `installedAppData.test` |
| The mirror carries content only: the dev app keeps its own device identity and its own paired devices across mirrors, and the release app's paired devices and device id are not copied. The preserved set is exactly `paired_devices`, `_sync_peers` and the `_system` row `device` (name included); every other table follows the release data, so the dev app's Settings shows no paired devices from the release app | The dev app really connects to peers, unlike web mode, and a copy of the release identity next to a different network key could reach the real paired devices; per-peer sync cursors must not be replaced by the release's | Simon Schötz, 2026-10-20; `devMirror.test`, hand test |
| With no installed release app data on the machine, or a release data directory that cannot be located (including a non-macOS machine), `pnpm run dev` still starts the dev app with the data it already holds and prints a notice naming `~/Library/Application Support/com.gm-tool/gm_tool.db` as the expected path, or the macOS-only message | The dev app stays usable; both cases mean the release data cannot be found | Simon Schötz, 2026-10-20; `startDevMirror.test` |
| `pnpm run web` runs no mirror: it serves a temporary copy of the data the mirror leaves in the dev app, and with no dev database it does not start, naming `pnpm run dev` as the way to create one (`web-dev-mode.md`) | The mirror is a pre-step of `dev` only; web mode reads the dev directory and never writes it | Simon Schötz, 2026-10-30; no test |
| Without a terminal to ask in, an existing dev database is kept and a notice says so | Nobody can answer, and keeping is the side that loses nothing | proposed by Claude, accepted by Simon Schötz, 2026-10-29; `runDevMirror.test` |
| A dev app without a database is mirrored without asking | There is nothing to lose | proposed by Claude, accepted by Simon Schötz, 2026-10-29; `startDevMirror.test`, `runDevMirror.test` |
| The prompt comes before the check for installed app data, so a machine without the release app is asked and then told nothing is mirrored | The check lives in `mirrorInstalledData`; repeating it in the entry would be a second source for one fact | Claude's call, 2026-10-29; no test |
| A second concurrent `pnpm run dev`, or a dev app left running, is not guarded against: its files are swapped by the mirror | One developer runs one dev app at a time | Claude's call, 2026-10-20; no test |
| No code guard is added against the dev app syncing edits to real paired devices; the user pairs the dev app only with test devices | "No guard; I only pair dev with test devices" | proposed by Claude, accepted by Simon Schötz, 2026-10-20; no test |
| The dev app's change log and sync metadata (`_sync_changes`, `_sync_meta`) are mirrored with the content, not preserved | Only the preserved set stays the dev app's; whether a paired peer's sync cursor goes stale is open (see Open points) | proposed by Claude, accepted by Simon Schötz, 2026-10-20; no test |
| A mirror failure aborts `pnpm run dev` with a non-zero exit and the old dev data intact (the copy is built in a staging folder and swapped in only when complete); a table missing from the copy aborts and names the table; a file that is not a database, or source and target directories being the same one, aborts the same way, printing the error | A failed mirror must never leave the developer running on stale data unknowingly | proposed by Claude, accepted by Simon Schötz, 2026-10-20; `devMirror.test`, `runDevMirror.test`, hand test |
| After a mirror, the entry prints one line naming the dev directory | — | Claude's call, 2026-10-20; `startDevMirror.test` |
| The dev app runs its pending migrations on the mirrored database when it starts | — | Claude's call, 2026-10-20; no test |
| The mirror builds no statement from a `where` string: each preserved set has its own fixed DELETE and INSERT statements, the table names are literals in them, and only the quoted column list (the columns both tables have, which no statement can bind) and the constant schema name `dev` are built into the INSERT text; the same applies to the test-only table definition in the shared test fixture | SQL built by interpolation is an injection risk, so only what no statement can bind is built into the text | proposed by Claude, accepted by Simon Schötz, 2026-10-20; no test |

## Open points

Whether a paired peer's sync cursor for the dev device goes stale when the dev app's `_sync_changes` and `_sync_meta` are replaced at each mirror is unverified.
