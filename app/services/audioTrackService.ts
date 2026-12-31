import { convertFileSrc, invoke, pickFiles } from '@platform';
import * as audioTrackDb from '@db/audio-track';
import * as systemDb from '@db/_system';
import type { AudioTrack, UpdateAudioTrackInput } from '@db/audio-track';
import {
  AUDIO_FILE_EXTENSIONS,
  audioTrackDeleteError,
  audioTrackLoadError,
  audioTrackPickError,
  audioTrackUpdateError,
  audioTrackUrlError,
  isAudioFileExtension,
  sortTracks,
  type AudioTrackAddFailure,
} from '@domain';
import * as playlistService from '@services/playlistService';

type InspectedAudio = { fileSize: number; durationMs: number | null };

type AddOptions = {
  playlistId: string | null;
  onFileStart: (position: number, total: number) => void;
  onTrackSaved: () => void;
};

const settle = async (ids: string[]): Promise<void> => {
  for (const id of ids) {
    try {
      if ((await audioTrackDb.get(id)) === null) {
        await audioTrackDb.removeFiles(id);
      }
      await systemDb.removePendingAudioTrackIds([id]);
    } catch {
      // Never rejects: the row is the only authority over the track, and the id stays recorded for the next start. Also keeps the catch block non-empty for no-empty.
    }
  }
};

const parsePath = (
  path: string,
): { fileName: string; baseName: string; extension: string } => {
  const fileName = path.split(/[\\/]/).pop() ?? path;
  const dot = fileName.lastIndexOf('.');
  return {
    fileName,
    baseName: dot > 0 ? fileName.slice(0, dot) : fileName,
    extension: dot === -1 ? '' : fileName.slice(dot + 1).toLowerCase(),
  };
};

const addSavedTrack = async (
  playlistId: string,
  trackId: string,
  fileName: string,
): Promise<AudioTrackAddFailure | null> => {
  const playlists = await playlistService.getPlaylists();
  const playlist = playlists.find(({ id }) => id === playlistId) ?? null;
  if (playlist?.trackIds.includes(trackId)) {
    return { fileName, reason: 'in-playlist' };
  }
  await playlistService.addTracksToPlaylist(playlistId, [trackId]);
  return null;
};

const addOne = async (
  path: string,
  playlistId: string | null,
  onTrackSaved: () => void,
): Promise<AudioTrackAddFailure | null> => {
  const { fileName, baseName, extension } = parsePath(path);
  try {
    if (!isAudioFileExtension(extension)) {
      return { fileName, reason: 'unsupported' };
    }
    const { fileSize, durationMs } = await invoke<InspectedAudio>(
      'inspect_audio',
      { sourcePath: path },
    );
    const stored = await audioTrackDb.getAll();
    const saved =
      stored.find(
        (track) =>
          track.original_filename === fileName && track.file_size === fileSize,
      ) ?? null;
    if (saved !== null) {
      if (playlistId === null) return { fileName, reason: 'duplicate' };
      const failure = await addSavedTrack(playlistId, saved.id, fileName);
      if (failure === null) onTrackSaved();
      return failure;
    }
    const id = audioTrackDb.generateAudioTrackId();
    await systemDb.addPendingAudioTrackIds([id]);
    try {
      await audioTrackDb.create(
        {
          filePath: path,
          extension,
          originalFilename: fileName,
          name: baseName,
          fileSize,
          durationMs,
        },
        id,
      );
    } finally {
      await settle([id]);
    }
    // The track is in the library also when the playlist does not take it.
    try {
      if (playlistId !== null) {
        await playlistService.addTracksToPlaylist(playlistId, [id]);
      }
    } finally {
      onTrackSaved();
    }
    return null;
  } catch {
    return { fileName, reason: 'failed' };
  }
};

export const getAudioTracks = async (): Promise<AudioTrack[]> => {
  try {
    return await audioTrackDb.getAll();
  } catch (cause) {
    throw audioTrackLoadError(cause);
  }
};

export const getAudioTrackUrl = async (
  id: string,
  extension: string,
): Promise<string> => {
  try {
    const path = await invoke<string>('get_audio_url', { id, extension });
    return convertFileSrc(path);
  } catch (cause) {
    throw audioTrackUrlError(id, cause);
  }
};

export const pickAudioFiles = async (): Promise<string[] | null> => {
  try {
    return await pickFiles({ extensions: AUDIO_FILE_EXTENSIONS });
  } catch (cause) {
    throw audioTrackPickError(cause);
  }
};

export const addAudioTracks = async (
  paths: string[],
  { playlistId, onFileStart, onTrackSaved }: AddOptions,
): Promise<AudioTrackAddFailure[]> => {
  const orderedPaths =
    playlistId === null
      ? paths
      : sortTracks(paths, (path) => parsePath(path).fileName);
  const failures: AudioTrackAddFailure[] = [];
  for (const [index, path] of orderedPaths.entries()) {
    onFileStart(index + 1, orderedPaths.length);
    const failure = await addOne(path, playlistId, onTrackSaved);
    if (failure !== null) failures.push(failure);
  }
  return failures;
};

export const deleteAudioTrack = async (id: string): Promise<void> => {
  try {
    await systemDb.addPendingAudioTrackIds([id]);
    try {
      await audioTrackDb.remove(id);
    } finally {
      await settle([id]);
    }
  } catch (cause) {
    throw audioTrackDeleteError(cause);
  }
};

export const updateAudioTrack = async (
  id: string,
  data: UpdateAudioTrackInput,
): Promise<void> => {
  try {
    await audioTrackDb.update(id, data);
  } catch (cause) {
    throw audioTrackUpdateError(cause);
  }
};

export const cleanUpAbandonedAudioFiles = async (): Promise<void> => {
  try {
    await settle(await systemDb.getPendingAudioTrackIds());
  } catch {
    // Never keeps the app from starting; the ids stay recorded for the next start. Also keeps the catch block non-empty for no-empty.
  }
};
