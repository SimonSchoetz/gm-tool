// The files under `app/src/` that the check scripts read, as repository-relative paths.
import { readdirSync, readFileSync } from 'fs';
import path from 'path';

export const REPOSITORY_ROOT = path.resolve(import.meta.dirname, '..');
export const SOURCE_ROOT = 'app/src/';

const TESTS_FOLDER = '__tests__/';

export const isTestFile = (repositoryPath: string) =>
  repositoryPath.includes(TESTS_FOLDER);

export const sourcePaths = (extension: string) =>
  readdirSync(path.join(REPOSITORY_ROOT, SOURCE_ROOT), {
    recursive: true,
    encoding: 'utf8',
  })
    .filter((file) => file.endsWith(extension))
    .map((file) => path.posix.join(SOURCE_ROOT, file));

export const readRepositoryFile = (repositoryPath: string) =>
  readFileSync(path.join(REPOSITORY_ROOT, repositoryPath), 'utf8');
