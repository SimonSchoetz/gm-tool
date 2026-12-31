# Docs

This directory contains feature pages, product documents and planning documents. The Plan Format Extension below adds this project's own rules to the architect's brief (its Files affected lists) and to the implementer's plan record.

`domain-scaffold.md` is a long-living infrastructure reference document — it must not be deleted. Update it when core domain infrastructure changes (new layers, changed conventions, new ambient systems).

## Plan Format Extension

**Layered breakdown** — layers in dependency order:

1. Domain
2. Platform
3. Database
4. Rust backend
5. Services
6. Data Access Layer
7. Frontend

The Rust backend depends on neither Domain nor Database — it is ordered here because Services invokes its Tauri commands, so a command is specified before its caller. Platform imports none of these layers and Database, Services, the Data Access Layer and the Frontend import it, so it is specified before them; `app/dev-data-server/` is development tooling outside this order. In the TypeScript layers an import at runtime never points to a later layer in this order. The `lint` row reports a static value import or re-export that does, and leaves a type-only import (allowed) and a dynamic `import()` (not reported) to the author, the dynamic one banned like the static one.

**Modified-file scan items.** For every file listed under `Modified:` in any Files affected subsection, check explicitly for: (1) inline sub-components; (2) `return null`/`return undefined` in void contexts.

**`[MANUAL-VERIFY]` trigger.** The testing-policy exemption is `app/src/CLAUDE.md` — Testing Policy's Components bullet. Its Required bullet "Required — an acceptance criterion only the component decides" takes an acceptance criterion that only the component's event handling decides out of the exemption, so that criterion gets a component test, never a note; the risk category the exemption still excludes is a criterion whose outcome depends on layout, which that bullet leaves without a test. The required scope under `src/` is that bullet plus the shared Writing Tests criterion.

**Verification dataset.** The browser pane's seeded web mode is this project's declared verification dataset: its data is the same at every start, and `app/docs/features/web-dev-mode.md` — Seeded mode names its entities. An acceptance criterion or `[MANUAL-VERIFY]` item that the pane can drive (root `CLAUDE.md` — Development Commands) names the seeded entities it runs on by those names, never an id, a URL or data a tester must create first. A scenario that needs a scroll area to overflow (its end state, its faded edges) is met by sizing the pane's viewport short enough, not by a seed addition. An item that deletes or empties a seeded entity names it and is placed after every item that runs on that entity; a later item that needs the entity again restarts `pnpm run web:seed` first.

**Seed addition (a Files affected line).** When the brief is written, compare the scenario each pane-drivable acceptance criterion or `[MANUAL-VERIFY]` item needs, one criterion at a time, with the entities `app/docs/features/web-dev-mode.md` — Seeded mode names; a search of the seed code for what handles the changed rows is not that comparison. When a scenario is not in the seed, the Files affected list of the sub-feature that first needs it carries the seed addition that section requires — one `Modified:` line per file it lists, each naming the new entity.

**Mutation-check verification step.** Each sub-feature that creates or modifies a production source `mutation-check` mutates, and which has, or in that sub-feature gets, its own test file (`__tests__/<name>.test.ts` or `.test.tsx` in the source's folder), carries one verification step for the implementer: after its check rows pass and before it records any result in its ledger or commits, since a test added for a survivor makes a recorded result stale, run `pnpm run mutation-check -- <those production sources>` and resolve every survivor and timeout it prints, as root `CLAUDE.md` — Tool Use Discipline, Check Commands states for the per-file run and the re-run. The step states no expected result and names no file: which sources the run mutates is the tool's to report. Given files, `scripts/mutation-check.ts` prints `mutates <file>` or `skips <file> — <reason>` for each one, so the step lists the sub-feature's changed production sources with their own test file and the printed report settles the set; the header of `scripts/mutation-check.ts` states which given files also fail the run. A survivor that a test specified for a later sub-feature will kill waits for that sub-feature.

**Barrel instructions require explicit validation.** Before writing any barrel instruction (including "no change needed"), read the actual barrel file and verify every export against the barrel conventions in `app/CLAUDE.md` — Directory Structure. Existing `export *` is not evidence that it is correct. A brief or plan record that instructs "no change needed" for a barrel that violates the explicit-exports rule is a defect.

**Test fixture accuracy example.** ✅ `Modified: db/image/remove.ts` — the guard that rejects a bad id changed; `Modified: db/image/__tests__/remove.test.ts` — update the assertion that the bad id is rejected. ❌ `Modified: db/image/remove.ts` only.

**Reference-document updates — `domain-scaffold.md`.** `app/docs/_product/domain-scaffold.md` is this project's long-living reference document: a stale reference, a missing section, or an invalidated example there is resolved by editing it during the feature's own implementation, encoded as `Modified: app/docs/_product/domain-scaffold.md — <what changes>` in the relevant sub-feature's Files affected list.

**Default sortable columns.** All entity lists support sorting by `name`, `created_at`, and `updated_at` as baseline columns. These are app-wide defaults — never re-specify them in a feature story or a screen-specific brief. Domain-specific sort columns (e.g. `session_date` for sessions) are additive and require their own story or brief entry.

- ❌ BAD: a session screen brief listing `name`, `created_at`, `updated_at` as session-specific sort work — already covered by the baseline
- ✅ GOOD: a session screen brief adding only `session_date` as a new sort column, relying on the baseline for the rest
