// Reports, in the component stylesheets under `app/src/`, every raw value that equals a token of its property's family in `app/src/styles/variables/` and every custom property that lacks its component's prefix, and exits 1 when there is one. `--staged` limits the report to the stylesheets staged for commit.
import { execFileSync } from 'child_process';
import { readdirSync, readFileSync } from 'fs';
import path from 'path';
import {
  buildTokenIndex,
  findPrefixHits,
  findRawValueHits,
  isComponentStylesheet,
  tokenNamesOf,
} from './css-token-check-find.ts';

const repositoryRoot = path.resolve(import.meta.dirname, '..');
const sourceRoot = path.join(repositoryRoot, 'app/src');
const variablesRoot = path.join(sourceRoot, 'styles/variables');

const filesUnder = (directory: string, extension: string) =>
  readdirSync(directory, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith(extension))
    .map((file) => path.join(directory, file));

const read = (file: string) => readFileSync(file, 'utf8');

const variableSheets = filesUnder(variablesRoot, '.css').map(read);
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
    { cwd: repositoryRoot, encoding: 'utf8' },
  )
    .split('\0')
    .filter(Boolean);

const sourcePaths = (extension: string) =>
  filesUnder(sourceRoot, extension).map((file) =>
    path.relative(repositoryRoot, file),
  );

const componentFiles = sourcePaths('.tsx');
const stylesheets = (
  process.argv.includes('--staged') ? stagedPaths() : sourcePaths('.css')
).filter(isComponentStylesheet);

let rawValueCount = 0;
let prefixCount = 0;
for (const stylesheet of stylesheets) {
  const css = read(path.join(repositoryRoot, stylesheet));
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
