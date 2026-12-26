import { PENDING_AUDIO_TRACK_IDS_SYSTEM_KEY } from '@domain';
import { addPendingIds, getPendingIds, removePendingIds } from './pending-ids';

export const getPendingAudioTrackIds = (): Promise<string[]> =>
  getPendingIds(PENDING_AUDIO_TRACK_IDS_SYSTEM_KEY);

export const addPendingAudioTrackIds = (ids: string[]): Promise<void> =>
  addPendingIds(PENDING_AUDIO_TRACK_IDS_SYSTEM_KEY, ids);

export const removePendingAudioTrackIds = (ids: string[]): Promise<void> =>
  removePendingIds(PENDING_AUDIO_TRACK_IDS_SYSTEM_KEY, ids);
