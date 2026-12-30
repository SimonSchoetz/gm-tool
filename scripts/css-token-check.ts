// Reports, in the component stylesheets under `app/src/`, every raw value that equals a token of its property's family in `app/src/styles/variables/` and every custom property that lacks its component's prefix, and exits 1 when there is one. `--staged` limits the report to the stylesheets staged for commit.
import { execFileSync } from 'child_process';
import {
  readRepositoryFile,
  REPOSITORY_ROOT,
  sourcePaths,
} from './app-source-files.ts';
import {
  buildTokenIndex,
  findPrefixHits,
  findRawValueHits,
  isComponentStylesheet,
  tokenNamesOf,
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

const componentFiles = sourcePaths('.tsx');
const stylesheets = (
  process.argv.includes('--staged') ? stagedPaths() : sourcePaths('.css')
).filter(isComponentStylesheet);

let rawValueCount = 0;
let prefixCount = 0;
for (const stylesheet of stylesheets) {
  const css = readRepositoryFile(stylesheet);
  for (const hit of findRawValueHits(css, index)) {
    rawValueCount++;
    console.log(
      `${stylesheet}:${hit.line}:${hit.column} ${hit.value} equals ${hit.tokens.join(', ')}`,
    );
  }
  for (const hit of findPrefixHits(
    css,
    stylesheet,
    componentFiles,
    tokenNames,
  )) {
    prefixCount++;
    const prefixes = hit.owners
      .map((owner) => `--${owner}- or --rt-${owner}-`)
      .join(', ');
    console.log(
      `${stylesheet}:${hit.line}:${hit.column} ${hit.name} is no design token and does not start with ${prefixes}`,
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
