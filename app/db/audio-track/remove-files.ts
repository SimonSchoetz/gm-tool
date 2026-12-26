import { invoke } from '@platform';
import { AUDIO_FILE_EXTENSIONS } from '@domain';
import { assertValidId } from '../util';

// Only the row names the extension, so a leftover file of an id is deleted under every extension a track can have; delete_audio succeeds for a file that is not there.
export const removeFiles = async (id: string): Promise<void> => {
  assertValidId(id, 'audio track');

  for (const extension of AUDIO_FILE_EXTENSIONS) {
    await invoke('delete_audio', { id, extension });
  }
};
