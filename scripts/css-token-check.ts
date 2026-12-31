// Reports, in the component stylesheets under `app/src/`, every raw value that equals a token of its property's family in `app/src/styles/variables/` and every custom property that lacks its component's prefix, and, in the `.ts` and `.tsx` files there that are no tests, every custom property declared without that prefix; exits 1 when there is one. `--staged` limits the report to the files staged for commit and also lists each added or changed line that holds a `one-off` marker, which never fails the check.
import { execFileSync } from 'child_process';
import {
  readRepositoryFile,
  REPOSITORY_ROOT,
  sourcePaths,
} from './app-source-files.ts';
import { addedOneOffLines } from './css-token-check-one-off.ts';
import {
  buildTokenIndex,
  findDeclaredPrefixHits,
  findPrefixHits,
  findRawValueHits,
  isComponentSource,
  isComponentStylesheet,
  tokenNamesOf,
  type PrefixHit,
} from './css-token-check-find.ts';

const VARIABLES_ROOT = 'app/src/styles/variables/';

const variableSheets = sourcePaths('.css')
  .filter((file) => file.startsWith(VARIABLES_ROOT))
  .map(readRepositoryFile);
const index = buildTokenIndex(variableSheets);
const tokenNames = tokenNamesOf(variableSheets);

const stagedPaths = () =>
  execFileSync(
    'git',
    [
      'diff',
      '--cached',
      '--name-only',
      '--no-renames',
      '--diff-filter=d',
      '-z',
    ],
    { cwd: REPOSITORY_ROOT, encoding: 'utf8' },
  )
    .split('\0')
    .filter(Boolean);

const componentFiles = ['.tsx', 'Plugin.ts'].flatMap(sourcePaths);
const isStagedRun = process.argv.includes('--staged');
const checkedPaths = isStagedRun
  ? stagedPaths()
  : ['.css', '.ts', '.tsx'].flatMap(sourcePaths);

let rawValueCount = 0;
let prefixCount = 0;

const reportPrefixHits = (file: string, hits: PrefixHit[]) => {
  for (const hit of hits) {
    prefixCount++;
    const prefixes = hit.owners
      .map((owner) => `--${owner}- or --rt-${owner}-`)
      .join(', ');
    const fault =
      prefixes === ''
        ? 'is declared where no component owns it'
        : `is no design token and does not start with ${prefixes}`;
    console.log(`${file}:${hit.line}:${hit.column} ${hit.name} ${fault}`);
  }
};

for (const stylesheet of checkedPaths.filter(isComponentStylesheet)) {
  const css = readRepositoryFile(stylesheet);
  for (const hit of findRawValueHits(css, index)) {
    rawValueCount++;
    console.log(
      `${stylesheet}:${hit.line}:${hit.column} ${hit.value} equals ${hit.tokens.join(', ')}`,
    );
  }
  reportPrefixHits(
    stylesheet,
    findPrefixHits(css, stylesheet, componentFiles, tokenNames),
  );
}
for (const file of checkedPaths.filter(isComponentSource)) {
  reportPrefixHits(
    file,
    findDeclaredPrefixHits(readRepositoryFile(file), file, componentFiles),
  );
}

if (isStagedRun) {
  for (const { file, line, text } of addedOneOffLines(REPOSITORY_ROOT)) {
    console.log(
      `${file}:${line} holds a one-off marker, the user's decision: ${text}`,
    );
  }
}
if (rawValueCount > 0) {
  console.error(
    `css-token-check: ${rawValueCount} raw value(s) equal a design token of the same family — use the token; a /* one-off */ marker is the user's decision.`,
  );
}
if (prefixCount > 0) {
  console.error(
    `css-token-check: ${prefixCount} use(s) of a custom property without its component's prefix — see .claude/rules/src-components.md, Component-scoped custom properties.`,
  );
}
if (rawValueCount + prefixCount > 0) process.exit(1);
