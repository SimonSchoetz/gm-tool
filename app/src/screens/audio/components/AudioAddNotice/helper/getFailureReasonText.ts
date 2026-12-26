import type { AudioTrackAddFailureReason } from '@domain';

const REASON_TEXTS: Record<AudioTrackAddFailureReason, string> = {
  unsupported: 'format not supported',
  duplicate: 'already in the library',
  failed: 'could not be saved',
};

export const getFailureReasonText = (
  reason: AudioTrackAddFailureReason,
): string => REASON_TEXTS[reason];
