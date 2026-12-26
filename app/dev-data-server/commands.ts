// Node host: the server-side answer to every `invoke` the browser forwards in web mode, one case per Tauri command of app/src-tauri/src/lib.rs.
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import { DEVICE_SYSTEM_KEY } from '../domain/database/index.ts';
import { DEV_DATA_SERVER_PREFIX, DEV_DATA_SERVER_ROUTES } from './protocol.ts';
import {
  isFixturePath,
  isSafeAudioFileName,
  isSafeImageFileName,
  requestRejectionError,
} from './requestGuard.ts';
import type { SqliteDatabase } from './sqliteDatabase.ts';

export type CommandContext = {
  db: SqliteDatabase;
  imagesDir: string;
  audioDir: string;
  fixturePaths: readonly string[];
};

const WAV_HEADER_BYTES = 44;

// The web stub reads the length of a canonical 44-byte-header PCM WAV, which is what the audio fixtures are, and answers null for any other file; the Rust command reads every format.
const wavDurationMs = (path: string): number | null => {
  const header = readFileSync(path).subarray(0, WAV_HEADER_BYTES);
  if (
    header.length < WAV_HEADER_BYTES ||
    header.toString('latin1', 0, 4) !== 'RIFF' ||
    header.toString('latin1', 8, 12) !== 'WAVE' ||
    header.toString('latin1', 36, 40) !== 'data' ||
    header.readUInt16LE(20) !== 1
  ) {
    return null;
  }
  const bytesPerSecond = header.readUInt32LE(28);
  if (bytesPerSecond === 0) return null;
  return Math.round((header.readUInt32LE(40) / bytesPerSecond) * 1000);
};

// eslint-disable-next-line local/no-unused-exports -- tests assert the code the pairing command answers with
export const WEB_MODE_PAIRING_CODE = '123456';
// The shape of a device id (domain/devices/identity.ts) that no real endpoint has, for a copy whose _system table holds no device row yet.
const WEB_MODE_DEVICE_ID = '0'.repeat(64);

const deviceValueSchema = z.object({ id: z.string() });

const stringArgument = (
  args: Record<string, unknown>,
  name: string,
): string => {
  const value = args[name];
  if (typeof value !== 'string') {
    throw requestRejectionError(400, `${name} must be a string`);
  }
  return value;
};

// The one place an image command's `id` and `extension` become a file: the name is checked against the safe pattern before it is joined to the images directory.
const imageFile = (
  args: Record<string, unknown>,
  context: CommandContext,
): { name: string; path: string } => {
  const name = `${stringArgument(args, 'id')}.${stringArgument(args, 'extension')}`;
  if (!isSafeImageFileName(name)) {
    throw requestRejectionError(400, `Unsafe image file name: ${name}`);
  }
  return { name, path: join(context.imagesDir, name) };
};

const audioFile = (
  args: Record<string, unknown>,
  context: CommandContext,
): { name: string; path: string } => {
  const name = `${stringArgument(args, 'id')}.${stringArgument(args, 'extension')}`;
  if (!isSafeAudioFileName(name)) {
    throw requestRejectionError(400, `Unsafe audio file name: ${name}`);
  }
  return { name, path: join(context.audioDir, name) };
};

const fixtureSourcePath = (
  args: Record<string, unknown>,
  context: CommandContext,
): string => {
  const { sourcePath } = args;
  if (!isFixturePath(sourcePath, context.fixturePaths)) {
    throw requestRejectionError(
      400,
      'sourcePath must be one of the fixture files the dialog offers',
    );
  }
  return sourcePath;
};

export const answerCommand = async (
  command: string,
  args: Record<string, unknown>,
  context: CommandContext,
): Promise<unknown> => {
  switch (command) {
    case 'save_image': {
      const { path } = imageFile(args, context);
      if (!isFixturePath(args.sourcePath, context.fixturePaths)) {
        throw requestRejectionError(
          400,
          'sourcePath must be one of the fixture files the dialog offers',
        );
      }
      mkdirSync(context.imagesDir, { recursive: true });
      copyFileSync(args.sourcePath, path);
      return statSync(path).size;
    }
    case 'get_image_url': {
      const { name } = imageFile(args, context);
      return `${DEV_DATA_SERVER_PREFIX}${DEV_DATA_SERVER_ROUTES.images}${name}`;
    }
    case 'save_image_bytes': {
      const { path } = imageFile(args, context);
      const dataBase64 = stringArgument(args, 'dataBase64');
      mkdirSync(context.imagesDir, { recursive: true });
      writeFileSync(path, Buffer.from(dataBase64, 'base64'));
      return null;
    }
    case 'read_image_bytes': {
      const { path } = imageFile(args, context);
      return readFileSync(path).toString('base64');
    }
    case 'delete_image': {
      const { path } = imageFile(args, context);
      rmSync(path, { force: true });
      return null;
    }
    case 'check_image_file_exists': {
      const { path } = imageFile(args, context);
      return existsSync(path);
    }
    case 'inspect_audio': {
      const sourcePath = fixtureSourcePath(args, context);
      return {
        fileSize: statSync(sourcePath).size,
        durationMs: wavDurationMs(sourcePath),
      };
    }
    case 'save_audio': {
      const { path } = audioFile(args, context);
      const sourcePath = fixtureSourcePath(args, context);
      mkdirSync(context.audioDir, { recursive: true });
      copyFileSync(sourcePath, path);
      return null;
    }
    case 'get_audio_url': {
      const { name } = audioFile(args, context);
      return `${DEV_DATA_SERVER_PREFIX}${DEV_DATA_SERVER_ROUTES.audio}${name}`;
    }
    case 'delete_audio': {
      const { path } = audioFile(args, context);
      rmSync(path, { force: true });
      return null;
    }
    case 'init_connectivity': {
      const rows = await context.db.select<{ value: string | null }[]>(
        'SELECT value FROM _system WHERE id = $1',
        [DEVICE_SYSTEM_KEY],
      );
      const raw = rows[0]?.value ?? null;
      if (raw === null) return WEB_MODE_DEVICE_ID;
      return deviceValueSchema.parse(JSON.parse(raw)).id;
    }
    case 'get_connected_peers':
      return [];
    case 'enter_pairing_mode':
      return WEB_MODE_PAIRING_CODE;
    case 'exit_pairing_mode':
    case 'submit_pairing_code':
    case 'request_pairing_code':
    case 'send_message':
    case 'remove_trusted_peer':
    case 'update_own_name':
    case 'check_update':
      return null;
    case 'download_update':
    case 'install_and_relaunch':
    case 'prepare_database_backup':
    case 'finish_database_backup':
    case 'prune_database_backups':
      throw new Error(`${command} is not available in web mode`);
    default:
      throw new Error(`Unknown command: ${command}`);
  }
};
