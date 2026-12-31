// Runs a script in a page in an off-screen WKWebView, the web view the Mac app draws with, and prints what the script returned, so a question about that web view needs no Swift code. macOS with Apple's developer tools only.
// Usage, from anywhere:
//   `node scripts/webview-probe.ts <script.js> [--page <page.html>] [--files <folder>]`.
//   `node scripts/webview-probe.ts <script.js> --url http://localhost:<port>/audio`.
// The first form loads a blank page or the given one at `tauri://localhost/`, with the files beside that page, and serves the files of `--files` at `asset://localhost/<name>`, answering byte ranges as Tauri's asset protocol does. The second loads a running server, such as the seeded web mode (`pnpm --dir app run web:seed --port <port>`).
// Further options: `--timeout <seconds>` (60) from the start of the load, `--size <width>x<height>` (1200x800), `--volume <factor>` (0.01), by which every audio element's volume is multiplied so nothing is heard, while the page reads back the volume it set. The factor is above 0, because a hidden page that plays at volume 0 is suspended after a few seconds (.claude/knowledge/webkit.md). Web Audio output is not scaled.
// The script is the body of an async function: it may `await`, and what it returns is printed. It has:
//   `probe.log(value)` adds a value to the printed log, which a run that fails or times out prints too.
//   `probe.wait(ms)` resolves after that time.
//   `probe.mouse(type, x, y)` sends a real mouse event, `move`, `down`, `drag` or `up`, at CSS pixels from the page's top left; await it.
//   `probe.media` holds every media element that has been played, in order of first play.
// Prints `{ "value": …, "error": null, "log": […] }`; an uncaught error of the page is a `{ "pageError": … }` entry of the log. Exits 0, 1 when the script or the load failed or the time ran out, and 2 when it cannot run: another system, no Swift, or wrong arguments.
// The page reads `document.visibilityState` as `hidden`: a finding about a visible window needs the app itself.
import { spawnSync } from 'child_process';
import { readFileSync, statSync } from 'fs';
import path from 'path';
import { parseArgs } from 'util';

type Answer = { value: string | null; error: string | null; log: string[] };

const SWIFT_SOURCE = path.resolve(import.meta.dirname, 'webview-probe.swift');
// Compiling the Swift file comes on top of the script's own time.
const START_ALLOWANCE_SECONDS = 120;

const cannotRun = (reason: string): never => {
  console.error(`webview-probe: ${reason}`);
  process.exit(2);
};

const requireSwift = () => {
  if (process.platform !== 'darwin') {
    cannotRun(
      `WKWebView exists only on macOS, and this system is ${process.platform}.`,
    );
  }
  // `swift` itself opens an install dialog when the tools are missing; `xcode-select -p` only fails.
  const hasTools = [
    ['xcode-select', '-p'],
    ['xcrun', '--find', 'swift'],
  ].every(([command, ...args]) => spawnSync(command, args).status === 0);
  if (!hasTools) {
    cannotRun(
      "Swift is not installed; `xcode-select --install` installs Apple's command line tools.",
    );
  }
};

const readArguments = () => {
  try {
    return parseArgs({
      allowPositionals: true,
      options: {
        url: { type: 'string' },
        page: { type: 'string' },
        files: { type: 'string' },
        timeout: { type: 'string', default: '60' },
        size: { type: 'string', default: '1200x800' },
        volume: { type: 'string', default: '0.01' },
      },
    });
  } catch (error) {
    return cannotRun(String(error));
  }
};

const readScript = (file: string) => {
  try {
    return readFileSync(file, 'utf8');
  } catch (error) {
    return cannotRun(String(error));
  }
};

const existingPath = (
  option: string,
  given: string | undefined,
  kind: 'file' | 'folder',
) => {
  if (given === undefined) return null;
  const stats = statSync(given, { throwIfNoEntry: false }) ?? null;
  const isKind = kind === 'file' ? stats?.isFile() : stats?.isDirectory();
  return isKind
    ? path.resolve(given)
    : cannotRun(`${option} names no ${kind}: ${given}`);
};

requireSwift();
const { positionals, values } = readArguments();
if (positionals.length !== 1) {
  cannotRun('give one script file; the usage is in the header of this file.');
}
if (values.url !== undefined && (values.page ?? values.files) !== undefined) {
  cannotRun('--url takes neither --page nor --files.');
}
if (values.url !== undefined && !/^https?:\/\/./.test(values.url)) {
  cannotRun(`--url is an http or https address, not "${values.url}".`);
}
const size = /^(\d+)x(\d+)$/.exec(values.size);
const timeoutSeconds = Number(values.timeout);
const volume = Number(values.volume);
if (size === null) {
  cannotRun(`--size is <width>x<height>, not ${values.size}.`);
}
if (!(timeoutSeconds > 0 && Number.isFinite(timeoutSeconds))) {
  cannotRun(`--timeout is a number of seconds, not ${values.timeout}.`);
}
if (!(volume > 0 && volume <= 1)) {
  cannotRun(`--volume is above 0 and at most 1, not ${values.volume}.`);
}

const request = {
  script: readScript(positionals[0]),
  url: values.url ?? null,
  page: existingPath('--page', values.page, 'file'),
  files: existingPath('--files', values.files, 'folder'),
  width: Number(size?.[1]),
  height: Number(size?.[2]),
  volume,
  timeoutSeconds,
};
const { stdout, stderr, status, error } = spawnSync(
  'swift',
  [SWIFT_SOURCE, JSON.stringify(request)],
  {
    encoding: 'utf8',
    timeout: Math.ceil((timeoutSeconds + START_ALLOWANCE_SECONDS) * 1000),
    maxBuffer: Infinity,
  },
);
if (status !== 0) {
  cannotRun(`the Swift part failed. ${error?.message ?? ''}\n${stderr}`);
}

const parse = (json: string): unknown => JSON.parse(json);
const answer = parse(stdout) as Answer;
console.log(
  JSON.stringify(
    {
      value: answer.value === null ? null : parse(answer.value),
      error: answer.error,
      log: answer.log.map(parse),
    },
    null,
    2,
  ),
);
if (answer.error !== null) process.exitCode = 1;
