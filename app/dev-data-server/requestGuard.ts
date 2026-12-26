// Node host: the pure checks every request to the dev data server passes before it reaches the database, the images or a command.
import type { Readable } from 'node:stream';
// Relative rather than `@domain`: Vite's config bundle, which loads this file, resolves no path alias.
import { AUDIO_FILE_EXTENSIONS } from '../domain/audio-tracks/index.ts';
import { IMAGE_FILE_EXTENSIONS } from '../domain/images/index.ts';

const ALLOWED_HOSTS: readonly string[] = ['localhost', '127.0.0.1', '[::1]'];

export const isAllowedHost = (hostHeader?: string): boolean =>
  !!hostHeader && ALLOWED_HOSTS.includes(hostHeader.replace(/:\d+$/, ''));

export const isJsonContentType = (header?: string): boolean =>
  header?.split(';')[0].trim().toLowerCase() === 'application/json';

export const MAX_JSON_BODY_BYTES = 64 * 1024 * 1024;

export const readJsonBody = async (
  req: Readable,
  // eslint-disable-next-line local/no-constant-argument -- tests probe the cap with a few bytes instead of MAX_JSON_BODY_BYTES
  maxBytes: number,
): Promise<{ ok: true; body: unknown } | { ok: false; status: 400 | 413 }> => {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req as AsyncIterable<Buffer | string>) {
    const bytes = typeof chunk === 'string' ? Buffer.from(chunk) : chunk;
    total += bytes.length;
    // Past the cap the rest is drained and dropped, so the socket is consumed but nothing more is held in memory.
    if (total <= maxBytes) {
      chunks.push(bytes);
    }
  }
  if (total > maxBytes) {
    return { ok: false, status: 413 };
  }
  try {
    return {
      ok: true,
      body: JSON.parse(Buffer.concat(chunks).toString('utf8')),
    };
  } catch {
    return { ok: false, status: 400 };
  }
};

const SAFE_IMAGE_FILE_NAME = new RegExp(
  `^[A-Za-z0-9_-]+(\\.(${IMAGE_FILE_EXTENSIONS.join('|')}))?$`,
);

export const isSafeImageFileName = (name: string): boolean =>
  SAFE_IMAGE_FILE_NAME.test(name);

const SAFE_AUDIO_FILE_NAME = new RegExp(
  `^[A-Za-z0-9_-]+\\.(${AUDIO_FILE_EXTENSIONS.join('|')})$`,
);

export const isSafeAudioFileName = (name: string): boolean =>
  SAFE_AUDIO_FILE_NAME.test(name);

export const isFixturePath = (
  sourcePath: unknown,
  fixturePaths: readonly string[],
): sourcePath is string =>
  // The typeof check narrows the type for `includes()`, which would reject a non-string on its own, since the list holds only strings.
  typeof sourcePath === 'string' && fixturePaths.includes(sourcePath);

// `isRequestRejectionError` compares with this same constant, so its text only has to differ from the names of the other errors the server meets (`Error`, `TypeError`, `ZodError`).
const REQUEST_REJECTION_ERROR_NAME = 'RequestRejectionError';

type RequestRejectionError = Error & {
  name: typeof REQUEST_REJECTION_ERROR_NAME;
  status: 400 | 403 | 413 | 415;
};

export const requestRejectionError = (
  status: 400 | 403 | 413 | 415,
  message: string,
): RequestRejectionError => {
  const error = new Error(message) as RequestRejectionError;
  error.name = REQUEST_REJECTION_ERROR_NAME;
  error.status = status;
  return error;
};

export const isRequestRejectionError = (
  value: unknown,
): value is RequestRejectionError =>
  typeof value === 'object' &&
  value !== null &&
  'name' in value &&
  value.name === REQUEST_REJECTION_ERROR_NAME;
