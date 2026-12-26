import { generateId } from '../util';

// The id a track will get, generated before it is created so the caller can record it first.
export const generateAudioTrackId = (): string => generateId();
