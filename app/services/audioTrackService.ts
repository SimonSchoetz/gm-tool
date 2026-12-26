import { invoke, pickFiles } from '@platform';
import * as audioTrackDb from '@db/audio-track';
import * as systemDb from '@db/_system';
import type { AudioTrack, UpdateAudioTrackInput } from '@db/audio-track';
import {
  AUDIO_FILE_EXTENSIONS,
  audioTrackDeleteError,
  audioTrackLoadError,
  audioTrackPickError,
  audioTrackUpdateError,
  isAudioFileExtension,
  type AudioTrackAddFailure,
} from '@domain';

type InspectedAudio = { fileSize: number; durationMs: number | null };

type AddProgress = {
  onFileStart: (position: number, total: number) => void;
  onTrackSaved: () => void;
};

// Removes the files of each recorded track no row names and then forgets it; a track a row names is only forgotten. A track whose removal fails stays recorded, so the next start tries again. Never rejects: the row is the only authority over the track, and a leftover file nothing names is invisible.
const settle = async (ids: string[]): Promise<void> => {
  for (const id of ids) {
    try {
      if ((await audioTrackDb.get(id)) === null) {
        await audioTrackDb.removeFiles(id);
      }
      await systemDb.removePendingAudioTrackIds([id]);
    } catch {
      // Swallowed on purpose: see the comment above.
    }
  }
};

// The path's file name, split on both separators, and the part before and after its last dot.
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

// Records the id before the file is written and settles it when the flow ends, failed or not, so a quit part-way leaves either a complete track or a recorded leftover that the next start removes.
const addOne = async (path: string): Promise<AudioTrackAddFailure | null> => {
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
    if (
      stored.some(
        (track) =>
          track.original_filename === fileName && track.file_size === fileSize,
      )
    ) {
      return { fileName, reason: 'duplicate' };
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

// The paths the user picked, or null when the dialog was cancelled.
export const pickAudioFiles = async (): Promise<string[] | null> => {
  try {
    return await pickFiles({ extensions: AUDIO_FILE_EXTENSIONS });
  } catch (cause) {
    throw audioTrackPickError(cause);
  }
};

// Adds the files one after another and reports each file's start and each saved track. A file that cannot be added is returned as a failure and never stops the others; never rejects.
export const addAudioTracks = async (
  paths: string[],
  { onFileStart, onTrackSaved }: AddProgress,
): Promise<AudioTrackAddFailure[]> => {
  const failures: AudioTrackAddFailure[] = [];
  for (const [index, path] of paths.entries()) {
    onFileStart(index + 1, paths.length);
    const result = await addOne(path);
    if (result === null) {
      onTrackSaved();
    } else {
      failures.push(result);
    }
  }
  return failures;
};

// Records the id, deletes the row and settles, so a quit between the row and the files leaves a recorded leftover the next start removes. A failed row delete raises and the track keeps its files: the settling only forgets an id whose row still exists. A failed file removal raises nothing and stays recorded.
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

// Settles the tracks that a flow of this device recorded and never settled, because the app quit part-way or the settling failed. Never rejects: a failure leaves the ids recorded for the next start and must not keep the app from starting.
export const cleanUpAbandonedAudioFiles = async (): Promise<void> => {
  try {
    await settle(await systemDb.getPendingAudioTrackIds());
  } catch {
    // Swallowed on purpose: see the comment above.
  }
};
