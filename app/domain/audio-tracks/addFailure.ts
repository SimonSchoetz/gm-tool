export type AudioTrackAddFailureReason =
  'unsupported' | 'duplicate' | 'in-playlist' | 'failed';

export type AudioTrackAddFailure = {
  fileName: string;
  reason: AudioTrackAddFailureReason;
};
