type VolumeView = { label: string; shownVolume: number };

export const getVolumeView = (volume: number, isMuted: boolean): VolumeView =>
  isMuted
    ? { label: 'Unmute', shownVolume: 0 }
    : { label: 'Mute', shownVolume: volume };
