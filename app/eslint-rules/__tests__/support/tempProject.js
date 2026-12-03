// @ts-check
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/**
 * Writes a project into a fresh temp folder, for a lint rule that resolves imports from disk.
 * @param {Record<string, string>} sources path inside the project to source text
 * @returns {{ files: Record<string, string>, at: (relativePath: string) => string, remove: () => void }} `files` maps each written file's absolute path to its text, as `lintInMemory` takes it; `at` gives that path; `remove` deletes the folder
 */
export const writeTempProject = (sources) => {
  const root = fs.realpathSync(
    fs.mkdtempSync(path.join(os.tmpdir(), 'lint-project-')),
  );
  /** @param {string} relativePath */
  const at = (relativePath) => path.join(root, relativePath);
  /** @type {Record<string, string>} */
  const files = {};
  for (const [relativePath, source] of Object.entries(sources)) {
    const file = at(relativePath);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, source);
    files[file] = source;
  }
  return {
    files,
    at,
    remove: () => {
      fs.rmSync(root, { recursive: true, force: true });
    },
  };
};
