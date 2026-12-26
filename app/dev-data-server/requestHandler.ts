// Node host: the dev data server's HTTP surface — body reading, routing, status mapping and image and audio serving in front of the command table and the adapter.
import { existsSync, readFileSync } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { extname, join } from 'node:path';
import type { Connect } from 'vite';
import { z } from 'zod';
// Relative rather than `@domain`: Vite's config bundle, which loads this file, resolves no path alias.
import { AUDIO_FILE_EXTENSIONS } from '../domain/audio-tracks/index.ts';
import {
  IMAGE_FILE_EXTENSIONS,
  isImageFileExtension,
} from '../domain/images/index.ts';
import { answerCommand, type CommandContext } from './commands.ts';
import { listFixtures } from './fixtureCycle.ts';
import {
  DEV_DATA_SERVER_PREFIX,
  DEV_DATA_SERVER_ROUTES,
  type DialogOpenMultipleResponse,
  type DialogOpenRequest,
  type DialogOpenResponse,
  type ErrorResponse,
  type InvokeRequest,
  type InvokeResponse,
  type SqlExecuteResponse,
  type SqlRequest,
  type VersionResponse,
} from './protocol.ts';
import {
  isAllowedHost,
  isJsonContentType,
  isRequestRejectionError,
  isSafeAudioFileName,
  isSafeImageFileName,
  MAX_JSON_BODY_BYTES,
  readJsonBody,
  requestRejectionError,
} from './requestGuard.ts';

type DevDataContext = CommandContext & {
  nextFixture: (extensions: readonly string[]) => string | null;
  version: string;
};

const sqlRequestSchema = z.object({
  query: z.string(),
  bindValues: z.array(z.unknown()),
}) satisfies z.ZodType<SqlRequest>;
const invokeRequestSchema = z.object({
  args: z.record(z.string(), z.unknown()),
}) satisfies z.ZodType<InvokeRequest>;
const dialogOpenRequestSchema = z.object({
  extensions: z.array(z.string()),
}) satisfies z.ZodType<DialogOpenRequest>;

const IMAGE_CONTENT_TYPES: Record<
  (typeof IMAGE_FILE_EXTENSIONS)[number],
  string
> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
};

const AUDIO_CONTENT_TYPES: Record<
  (typeof AUDIO_FILE_EXTENSIONS)[number],
  string
> = {
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  aac: 'audio/aac',
  wav: 'audio/wav',
  flac: 'audio/flac',
  ogg: 'audio/ogg',
};

const sendJson = (res: ServerResponse, status: number, body: unknown): void => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
};

const sendEmpty = (res: ServerResponse, status: number): void => {
  res.statusCode = status;
  res.end();
};

const parseBody = <T>(schema: z.ZodType<T>, body: unknown): T => {
  const result = schema.safeParse(body);
  if (!result.success) {
    throw requestRejectionError(400, result.error.message);
  }
  return result.data;
};

const readPostBody = async (req: IncomingMessage): Promise<unknown> => {
  if (!isJsonContentType(req.headers['content-type'])) {
    throw requestRejectionError(
      415,
      'A POST to the dev data server carries application/json',
    );
  }
  const read = await readJsonBody(req, MAX_JSON_BODY_BYTES);
  if (!read.ok) {
    throw requestRejectionError(
      read.status,
      read.status === 413
        ? `The body exceeds ${MAX_JSON_BODY_BYTES} bytes`
        : 'The body is not valid JSON',
    );
  }
  return read.body;
};

const errorMessage = (value: unknown): string =>
  typeof value === 'object' &&
  value !== null &&
  'message' in value &&
  typeof value.message === 'string'
    ? value.message
    : String(value);

const errorStatus = (value: unknown): number =>
  isRequestRejectionError(value) ? value.status : 500;

const serveImage = (
  res: ServerResponse,
  file: string,
  imagesDir: string,
): void => {
  if (!isSafeImageFileName(file)) {
    throw requestRejectionError(400, `Unsafe image file name: ${file}`);
  }
  const extension = extname(file).slice(1);
  const path = join(imagesDir, file);
  if (!isImageFileExtension(extension) || !existsSync(path)) {
    sendEmpty(res, 404);
    return;
  }
  res.statusCode = 200;
  res.setHeader('Content-Type', IMAGE_CONTENT_TYPES[extension]);
  res.setHeader('Cache-Control', 'no-store');
  res.end(readFileSync(path));
};

const serveAudio = (
  res: ServerResponse,
  file: string,
  audioDir: string,
  rangeHeader: string | null,
): void => {
  if (!isSafeAudioFileName(file)) {
    throw requestRejectionError(400, `Unsafe audio file name: ${file}`);
  }
  const path = join(audioDir, file);
  if (!existsSync(path)) {
    sendEmpty(res, 404);
    return;
  }
  const bytes = readFileSync(path);
  res.setHeader(
    'Content-Type',
    AUDIO_CONTENT_TYPES[
      extname(file).slice(1) as (typeof AUDIO_FILE_EXTENSIONS)[number]
    ],
  );
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Accept-Ranges', 'bytes');
  const range = /^bytes=(\d+)-(\d*)$/.exec(rangeHeader ?? '');
  if (range === null) {
    res.statusCode = 200;
    res.setHeader('Content-Length', bytes.length);
    res.end(bytes);
    return;
  }
  const start = Number(range[1]);
  const end = Math.min(
    range[2] === '' ? bytes.length - 1 : Number(range[2]),
    bytes.length - 1,
  );
  if (start > end) {
    res.setHeader('Content-Range', `bytes */${bytes.length}`);
    sendEmpty(res, 416);
    return;
  }
  res.statusCode = 206;
  res.setHeader('Content-Range', `bytes ${start}-${end}/${bytes.length}`);
  res.setHeader('Content-Length', end - start + 1);
  res.end(bytes.subarray(start, end + 1));
};

const handle = async (
  req: IncomingMessage,
  res: ServerResponse,
  route: string,
  context: DevDataContext,
): Promise<void> => {
  if (!isAllowedHost(req.headers.host)) {
    throw requestRejectionError(
      403,
      'The dev data server answers loopback hosts only',
    );
  }
  // node:http sets `method` on every request it parses; the fallback is there only for the optional type.
  const method = req.method ?? 'GET';
  if (method === 'GET') {
    if (route === DEV_DATA_SERVER_ROUTES.health) {
      sendEmpty(res, 204);
      return;
    }
    if (route === DEV_DATA_SERVER_ROUTES.version) {
      sendJson(res, 200, {
        version: context.version,
      } satisfies VersionResponse);
      return;
    }
    if (route.startsWith(DEV_DATA_SERVER_ROUTES.images)) {
      serveImage(
        res,
        route.slice(DEV_DATA_SERVER_ROUTES.images.length),
        context.imagesDir,
      );
      return;
    }
    if (route.startsWith(DEV_DATA_SERVER_ROUTES.audio)) {
      serveAudio(
        res,
        route.slice(DEV_DATA_SERVER_ROUTES.audio.length),
        context.audioDir,
        req.headers.range ?? null,
      );
      return;
    }
  }
  if (method === 'POST') {
    if (route === DEV_DATA_SERVER_ROUTES.sqlExecute) {
      const { query, bindValues } = parseBody(
        sqlRequestSchema,
        await readPostBody(req),
      );
      const { rowsAffected, lastInsertId } = await context.db.execute(
        query,
        bindValues,
      );
      // plugin-sql's QueryResult declares `lastInsertId` optional, unset on Postgres; the adapter always sets it, so the 0 only satisfies the type.
      sendJson(res, 200, {
        rowsAffected,
        lastInsertId: lastInsertId ?? 0,
      } satisfies SqlExecuteResponse);
      return;
    }
    if (route === DEV_DATA_SERVER_ROUTES.sqlSelect) {
      const { query, bindValues } = parseBody(
        sqlRequestSchema,
        await readPostBody(req),
      );
      sendJson(res, 200, await context.db.select<unknown[]>(query, bindValues));
      return;
    }
    if (route.startsWith(DEV_DATA_SERVER_ROUTES.invoke)) {
      const command = route.slice(DEV_DATA_SERVER_ROUTES.invoke.length);
      const { args } = parseBody(invokeRequestSchema, await readPostBody(req));
      sendJson(res, 200, {
        result: await answerCommand(command, args, context),
      } satisfies InvokeResponse);
      return;
    }
    if (route === DEV_DATA_SERVER_ROUTES.dialogOpen) {
      const { extensions } = parseBody(
        dialogOpenRequestSchema,
        await readPostBody(req),
      );
      sendJson(res, 200, {
        path: context.nextFixture(extensions),
      } satisfies DialogOpenResponse);
      return;
    }
    if (route === DEV_DATA_SERVER_ROUTES.dialogOpenMultiple) {
      const { extensions } = parseBody(
        dialogOpenRequestSchema,
        await readPostBody(req),
      );
      const paths = listFixtures(context.fixturePaths, extensions);
      sendJson(res, 200, {
        paths: paths.length === 0 ? null : paths,
      } satisfies DialogOpenMultipleResponse);
      return;
    }
  }
  sendEmpty(res, 404);
};

export const createRequestHandler =
  (context: DevDataContext) =>
  (
    req: IncomingMessage,
    res: ServerResponse,
    next: Connect.NextFunction,
  ): void => {
    // node:http sets `url` on every request it parses; the fallback is there only for the optional type.
    const url = req.url ?? '';
    if (!url.startsWith(DEV_DATA_SERVER_PREFIX)) {
      next();
      return;
    }
    const route = url.slice(DEV_DATA_SERVER_PREFIX.length).split('?')[0];
    // A Connect middleware returns void, so the async work starts here and its rejection is answered by this catch; an async middleware would trip @typescript-eslint/no-misused-promises.
    handle(req, res, route, context).catch((error: unknown) => {
      sendJson(res, errorStatus(error), {
        error: errorMessage(error),
      } satisfies ErrorResponse);
    });
  };
