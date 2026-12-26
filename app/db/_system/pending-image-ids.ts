import { PENDING_IMAGE_IDS_SYSTEM_KEY } from '@domain';
import { addPendingIds, getPendingIds, removePendingIds } from './pending-ids';

export const getPendingImageIds = (): Promise<string[]> =>
  getPendingIds(PENDING_IMAGE_IDS_SYSTEM_KEY);

export const addPendingImageIds = (ids: string[]): Promise<void> =>
  addPendingIds(PENDING_IMAGE_IDS_SYSTEM_KEY, ids);

export const removePendingImageIds = (ids: string[]): Promise<void> =>
  removePendingIds(PENDING_IMAGE_IDS_SYSTEM_KEY, ids);
