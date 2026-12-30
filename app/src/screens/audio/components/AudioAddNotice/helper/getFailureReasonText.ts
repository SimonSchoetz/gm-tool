import type { AudioTrackAddFailureReason } from '@domain';

const REASON_TEXTS: Record<AudioTrackAddFailureReason, string> = {
  unsupported: 'format not supported',
  duplicate: 'already in the library',
  'in-playlist': 'already in this playlist',
  failed: 'could not be saved',
};

export const getFailureReasonText = (
  reason: AudioTrackAddFailureReason,
): string => REASON_TEXTS[reason];
