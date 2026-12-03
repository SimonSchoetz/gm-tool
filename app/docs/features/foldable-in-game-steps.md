# Foldable in-game steps

**Purpose.** In the session's read-only (in-game) view, each step section folds and unfolds, so the GM running a session hides the prep steps not in use and keeps the ones needed in view. Each step's fold state is kept across leaving the session, restarting the app and syncing to another device.

**Users.** The GM, as everywhere in the app.

## How it works

In the in-game view, each step section has a header with the step's title and a chevron. A click on the header folds or unfolds the step. The fold state is kept across leaving the session, restarting the app and syncing, and a duplicated session copies it. The steps nav unfolds a folded step when it scrolls to it, and the prep view ignores folding.

Where the user waits: nowhere. The fold responds at once; the database write follows about 0.5 s later.

## Data

- **Reads:** each step's fold state (the `collapsed` column of `session_steps`), with the rest of the step, through the session's steps list.
- **Writes:** the step's `collapsed` flag, 0 unfolded or 1 folded, through the session steps' autosave about 500 ms after the click; a duplicate session's steps are written with the original's flag. A fold bumps the step's `updated_at`, so the whole step row syncs as for any other step change.

## Rules

| Rule | Why | Source |
| --- | --- | --- |
| The step section's header is the click target, anywhere on it, and a click toggles the step between folded and unfolded | Matches the text editor's toggle block, which the feature follows | Simon Schötz, 2026-11-09; `InGameStepSection.test` |
| The header's chevron sits at its right edge, points down unfolded and right folded, and rotates over 0.2 s; the content height animates between full and zero over 0.2 s, and folded content is not visible | Same look and timing as the text editor's toggle | Simon Schötz, 2026-11-09; hand test |
| Hovering the header turns the chevron blue to white and shows a pointer cursor, and changes nothing else: no background change, no gradient | Matches the requested hover behaviour without a gradient across a full-width header | proposed by Claude, accepted by Simon Schötz, 2026-11-09; hand test |
| The fold state is a column of the synced `session_steps` table, so it survives leaving the session, a restart and a sync to another device; every existing and new step starts unfolded | The editor toggles' collapsed state is likewise saved in the step's synced content, and the app has no localStorage use | proposed by Claude, accepted by Simon Schötz, 2026-11-09; `create.test`, `update.test` (the `session-step` db tests); sync between devices and restart are a hand test |
| A nav click on a folded step in the in-game view unfolds it, saves that, and scrolls to it; a click on an unfolded step, or in the prep view, only scrolls | A nav click should always show the content | proposed by Claude, accepted by Simon Schötz, 2026-11-09; `SessionStepsNav.test` |
| A duplicated session copies each step's fold state | The duplicate query copies every column of a step but its id, session id and timestamps, as it does the checked state | proposed by Claude, accepted by Simon Schötz, 2026-11-09; `duplicate-by-session.test` |
| The prep view shows every step's content whatever its fold state, and shows no fold control; a fold set in the in-game view is still there on returning to it | Folding is a feature of the in-game view only | Simon Schötz, 2026-11-09; no test |
| Toggle blocks inside a step's content fold independently of the step's own fold state | The editor's toggle state lives in the step's content, which the step section does not touch | Simon Schötz, 2026-11-09; hand test |
| A step with no title text still gets the header row with its chevron | Keeps every step foldable | Claude's call, 2026-11-09; hand test |
| The 8 px gap under a folded header stays; only the content height animates | The gap belongs to the section, not to its content | Claude's call, 2026-11-09; hand test |
| A fold saves through the session steps' autosave, so quitting within its delay can lose the last fold | One save path with every other autosaved field of a step | Claude's call, 2026-11-09; `InGameStepSection.test` |
| The synced column stays, accepting that a fold can overwrite another device's not-yet-synced content edit | The checked state already has this shape: the sync compares `updated_at` and upserts the whole row | Claude's call, 2026-11-09; no test |
