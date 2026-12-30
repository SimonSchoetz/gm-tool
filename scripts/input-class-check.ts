// Reports every class passed to `Input` or `SyncedInput` that sets a property `Input.css` owns, and exits 1 when there is one. It always reads all of `app/src/`: a change to `Input.css` or to one call site can break the rule in a stylesheet the change does not touch.
import {
  isTestFile,
  readRepositoryFile,
  sourcePaths,
} from './app-source-files.ts';
import {
  findInputClassHits,
  inputPropertiesOf,
  passedClassesOf,
} from './input-class-check-find.ts';

const INPUT_STYLESHEET = 'app/src/components/Input/Input.css';

// `AudioTrackRow` colours the name of the loaded track itself instead of through a variant, because that loaded state is due to be removed with the change to playlists. Never add a second entry: another field takes a variant.
const EXCEPTION = {
  selector: '.audio-track-row--loaded .audio-track-row-name',
  property: 'color',
};

const passedClasses = new Set<string>();
let problemCount = 0;

const report = (problem: string) => {
  problemCount++;
  console.log(problem);
};

for (const file of sourcePaths('.tsx').filter((path) => !isTestFile(path))) {
  const { classes, unreadable } = passedClassesOf(
    file,
    readRepositoryFile(file),
  );
  classes.forEach((name) => passedClasses.add(name));
  for (const { line, column } of unreadable) {
    report(
      `${file}:${line}:${column} the class passed to the field is only known at run time, so it cannot be checked — pass it as a literal`,
    );
  }
}

const inputProperties = inputPropertiesOf(readRepositoryFile(INPUT_STYLESHEET));
let isExceptionUsed = false;
for (const stylesheet of sourcePaths('.css')) {
  if (stylesheet === INPUT_STYLESHEET) continue;
  for (const hit of findInputClassHits(
    readRepositoryFile(stylesheet),
    passedClasses,
    inputProperties,
  )) {
    if (
      hit.selector === EXCEPTION.selector &&
      hit.property === EXCEPTION.property
    ) {
      isExceptionUsed = true;
      continue;
    }
    report(
      `${stylesheet}:${hit.line}:${hit.column} ${hit.selector} sets ${hit.property}, which Input.css owns, and .${hit.className} is passed to Input or SyncedInput`,
    );
  }
}
if (!isExceptionUsed) {
  report(
    `scripts/input-class-check.ts: no rule "${EXCEPTION.selector}" sets ${EXCEPTION.property} any more — remove EXCEPTION`,
  );
}

if (problemCount > 0) {
  console.error(
    `input-class-check: ${problemCount} problem(s) — a field that needs another look gets a variant held by Input, see .claude/rules/src-css.md, A class passed to \`Input\` or \`SyncedInput\`.`,
  );
  process.exit(1);
}
