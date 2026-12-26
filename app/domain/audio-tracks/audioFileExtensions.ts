export const AUDIO_FILE_EXTENSIONS = [
  'mp3',
  'm4a',
  'aac',
  'wav',
  'flac',
  'ogg',
] as const;

type AudioFileExtension = (typeof AUDIO_FILE_EXTENSIONS)[number];

export const isAudioFileExtension = (
  value: string,
): value is AudioFileExtension =>
  AUDIO_FILE_EXTENSIONS.some((extension) => extension === value);
