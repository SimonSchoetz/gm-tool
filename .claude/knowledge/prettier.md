# Prettier

## Prettier 3.9.9 `--check` on a file whose type it has no parser for exits 2 with "No parser could be inferred", and `--ignore-unknown` makes it exit 0 for that file

**Verified at:** prettier 3.9.9, installed in `app/`, run 2026-11-10
**Citation:** [implement_3: ran `npx prettier --check assets/app-logo.svg` from `app/` — observed `[error] No parser could be inferred for file "…/app/assets/app-logo.svg".` and exit code 2; ran `npx prettier --check --ignore-unknown assets/app-logo.svg` — observed `All matched files use Prettier code style!` and exit code 0]

A hook that passes staged paths to Prettier without an extension filter needs the flag, or an `.svg` under `app/assets/` fails the commit.

## Prettier 3.10.3 moves a CSS comment that trails a comma in a multi-line `linear-gradient()` to the start of the next item, and `/* prettier-ignore */` above the declaration keeps it in place

**Verified at:** prettier 3.10.3, installed in `app/`, run 2026-12-26
**Citation:** [fix_1: ran `npx prettier src/components/BottomBar/components/PlayerTrackName/PlayerTrackName.css` from `app/` without the ignore comment — observed each `/* one-off */` that trailed a gradient stop's comma moved to the start of the following stop]

A marker that a check reads on its value's line, such as `/* one-off */`, ends up on another value's line.
