// @vitest-environment node
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DATABASE_FILE } from '../../domain/database';
import {
  assertDevAppData,
  copyDatabase,
  copyDataFolders,
  DATA_FOLDERS,
  hasAppData,
  resolveAppDataDir,
} from '../installedAppData';
import { openSqliteDatabase } from '../sqliteDatabase';
import { createTempDirectory } from './support/tempDirectory';

let temp: ReturnType<typeof createTempDirectory>;
let sourceDir: string;
let targetDir: string;

beforeEach(() => {
  temp = createTempDirectory();
  sourceDir = join(temp.dir, 'source');
  targetDir = join(temp.dir, 'target');
  mkdirSync(sourceDir);
  mkdirSync(targetDir);
});

afterEach(() => {
  temp.remove();
});

const readRows = async (dir: string): Promise<unknown> => {
  const db = openSqliteDatabase(join(dir, DATABASE_FILE));
  const rows = await db.select('SELECT a FROM t ORDER BY a');
  await db.close();
  return rows;
};

describe('resolveAppDataDir', () => {
  it('resolves the macOS data directory from the given home and refuses another platform naming that path', () => {
    expect(resolveAppDataDir('darwin', '/Users/gm', 'com.app')).toBe(
      '/Users/gm/Library/Application Support/com.app',
    );
    expect(() => resolveAppDataDir('linux', '/home/gm', 'com.app')).toThrow(
      /^The app's data lives in ~\/Library\/Application Support\/com\.app, which exists on macOS only; this platform is linux\.$/,
    );
  });
});

describe('hasAppData', () => {
  it('is false for a directory without the database file and true once it exists', () => {
    expect(hasAppData(sourceDir)).toBe(false);

    writeFileSync(join(sourceDir, DATABASE_FILE), '');
    expect(hasAppData(sourceDir)).toBe(true);
  });
});

describe('assertDevAppData', () => {
  it('throws naming the missing database path and `pnpm run dev` as the way to create it, and passes once the file exists', () => {
    const databasePath = join(sourceDir, DATABASE_FILE);

    expect(() => {
      assertDevAppData(sourceDir);
    }).toThrow(
      `No dev app data at ${databasePath}. Run \`pnpm run dev\` once, which copies the installed app's data into a dev app without a database, before running web mode.`,
    );

    writeFileSync(databasePath, '');
    expect(() => {
      assertDevAppData(sourceDir);
    }).not.toThrow();
  });
});

describe('copyDatabase', () => {
  it('copies a closed database byte for byte and leaves the source directory as it was', () => {
    const sourcePath = join(sourceDir, DATABASE_FILE);
    const source = new DatabaseSync(sourcePath);
    source.exec("CREATE TABLE t (a TEXT); INSERT INTO t (a) VALUES ('kept')");
    source.close();
    const sourceBytes = readFileSync(sourcePath);
    const sourceListing = readdirSync(sourceDir).sort();

    copyDatabase(sourceDir, targetDir);

    expect(readFileSync(join(targetDir, DATABASE_FILE))).toEqual(sourceBytes);
    expect(readFileSync(sourcePath)).toEqual(sourceBytes);
    expect(readdirSync(sourceDir).sort()).toEqual(sourceListing);
    expect(readdirSync(targetDir)).toEqual([DATABASE_FILE]);
  });

  it('copies the committed rows a WAL writer still holds open, without changing the source main file or its directory', async () => {
    const sourcePath = join(sourceDir, DATABASE_FILE);
    const writer = new DatabaseSync(sourcePath);
    writer.exec('PRAGMA journal_mode = WAL');
    writer.exec(
      "CREATE TABLE t (a TEXT); INSERT INTO t (a) VALUES ('in-wal-1'), ('in-wal-2')",
    );
    expect(existsSync(`${sourcePath}-wal`)).toBe(true);
    const sourceBytes = readFileSync(sourcePath);
    const sourceListing = readdirSync(sourceDir).sort();

    copyDatabase(sourceDir, targetDir);

    expect(await readRows(targetDir)).toEqual([
      { a: 'in-wal-1' },
      { a: 'in-wal-2' },
    ]);
    expect(readFileSync(sourcePath)).toEqual(sourceBytes);
    expect(readdirSync(sourceDir).sort()).toEqual(sourceListing);
    writer.close();
  });

  it('copies the rows of a database left with its -wal and -shm files and, as the only connection, checkpoints them into the source on close', async () => {
    // A writer in another directory leaves a committed row in its -wal; copying its three files while it is open makes `sourceDir` look like an app that crashed or persisted its WAL.
    const writerDir = join(temp.dir, 'writer');
    mkdirSync(writerDir);
    const writer = new DatabaseSync(join(writerDir, DATABASE_FILE));
    writer.exec('PRAGMA journal_mode = WAL');
    writer.exec("CREATE TABLE t (a TEXT); INSERT INTO t (a) VALUES ('in-wal')");
    for (const suffix of ['', '-wal', '-shm']) {
      copyFileSync(
        join(writerDir, `${DATABASE_FILE}${suffix}`),
        join(sourceDir, `${DATABASE_FILE}${suffix}`),
      );
    }
    writer.close();
    expect(readdirSync(sourceDir).sort()).toEqual([
      DATABASE_FILE,
      `${DATABASE_FILE}-shm`,
      `${DATABASE_FILE}-wal`,
    ]);

    copyDatabase(sourceDir, targetDir);

    expect(await readRows(targetDir)).toEqual([{ a: 'in-wal' }]);
    expect(readdirSync(sourceDir)).toEqual([DATABASE_FILE]);
    expect(await readRows(sourceDir)).toEqual([{ a: 'in-wal' }]);
  });
});

describe('copyDataFolders', () => {
  it.each(DATA_FOLDERS)(
    'copies every file of the %s folder into the target and leaves the source as it was',
    (folder) => {
      const sourceFolder = join(sourceDir, folder);
      mkdirSync(sourceFolder);
      writeFileSync(join(sourceFolder, 'one.bin'), 'one');
      writeFileSync(join(sourceFolder, 'two.bin'), 'two');

      copyDataFolders(sourceDir, targetDir);

      const targetFolder = join(targetDir, folder);
      expect(readdirSync(targetFolder).sort()).toEqual(['one.bin', 'two.bin']);
      expect(readFileSync(join(targetFolder, 'two.bin'), 'utf8')).toBe('two');
      expect(readdirSync(sourceFolder).sort()).toEqual(['one.bin', 'two.bin']);
    },
  );

  it('copies one folder when the source holds the other alone, and creates the missing one empty', () => {
    const sourceImages = join(sourceDir, 'images');
    mkdirSync(sourceImages);
    writeFileSync(join(sourceImages, 'one.png'), 'one');

    copyDataFolders(sourceDir, targetDir);

    expect(readdirSync(join(targetDir, 'images'))).toEqual(['one.png']);
    expect(readdirSync(join(targetDir, 'audio'))).toEqual([]);
    expect(existsSync(join(sourceDir, 'audio'))).toBe(false);
  });

  it('creates every data folder empty when the source has none', () => {
    copyDataFolders(sourceDir, targetDir);

    for (const folder of DATA_FOLDERS) {
      expect(readdirSync(join(targetDir, folder))).toEqual([]);
      expect(existsSync(join(sourceDir, folder))).toBe(false);
    }
  });

  it('creates a missing target directory along with its empty data folders when the source has none', () => {
    const missingTarget = join(targetDir, 'not-yet');

    copyDataFolders(sourceDir, missingTarget);

    for (const folder of DATA_FOLDERS) {
      expect(readdirSync(join(missingTarget, folder))).toEqual([]);
    }
  });
});
