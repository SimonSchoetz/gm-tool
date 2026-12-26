export type AudioTrackAddFailureReason = 'unsupported' | 'duplicate' | 'failed';

export type AudioTrackAddFailure = {
  fileName: string;
  reason: AudioTrackAddFailureReason;
};
