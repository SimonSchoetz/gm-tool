// The added or changed lines staged for commit that hold a `one-off` marker, for scripts/css-token-check.ts. A marker is the user's decision (.claude/rules/src-css.md), so the check lists each one instead of judging it.
import { execFileSync } from 'child_process';
import { SOURCE_ROOT } from './app-source-files.ts';
import { blankNonDeclarationText } from './css-token-check-find.ts';
import { stagedChangedLines } from './mutation-check-diff.ts';

// Read from the index, since the staged line numbers are not the working tree's when a file is staged in part.
const readStagedFile = (cwd: string, file: string) =>
  execFileSync('git', ['show', `:${file}`], { cwd, encoding: 'utf8' });

export const addedOneOffLines = (cwd: string) =>
  [...stagedChangedLines({ cwd, paths: [`${SOURCE_ROOT}*.css`] })].flatMap(
    ([file, ranges]) => {
      const css = readStagedFile(cwd, file);
      const sourceLines = css.split('\n');
      return [...blankNonDeclarationText(css).oneOffLines]
        .filter((line) =>
          ranges.some(({ start, end }) => line >= start && line <= end),
        )
        .map((line) => ({ file, line, text: sourceLines[line - 1].trim() }));
    },
  );
