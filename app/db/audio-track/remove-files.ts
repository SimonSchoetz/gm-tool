import { invoke } from '@platform';
import { AUDIO_FILE_EXTENSIONS } from '@domain';
import { assertValidId } from '../util';

// Only the row names the extension, so every extension a track can have is tried; delete_audio succeeds for a missing file.
export const removeFiles = async (id: string): Promise<void> => {
  assertValidId(id, 'audio track');

  for (const extension of AUDIO_FILE_EXTENSIONS) {
    await invoke('delete_audio', { id, extension });
  }
};
