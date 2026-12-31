import { z } from 'zod';
import { BASE_ENTITY_TYPES } from '@domain';
import {
  LIBRARY_SORT_KEYS,
  REPEAT_MODES,
  SORT_DIRECTIONS,
} from '@domain/audio-tracks';

const SETTINGS_SCHEMAS = {
  background: z.object({ animation_enabled: z.boolean() }),
  autocorrect: z.object({ enabled: z.boolean() }),
  autoCapitalization: z.object({ enabled: z.boolean() }),
  borderGlow: z.object({ enabled: z.boolean() }),
  borderMotion: z.object({ enabled: z.boolean() }),
  encounterAddFilter: z.object({
    entity_types: z.array(z.enum(BASE_ENTITY_TYPES)),
  }),
  audioPlayer: z.object({
    volume: z.number().min(0).max(1),
    muted: z.boolean(),
    shuffle: z.boolean(),
    repeat: z.enum(REPEAT_MODES),
    track_id: z.string().nullable(),
    playlist_id: z.string().nullable().default(null),
    position_ms: z.int().min(0),
  }),
  audioLibrarySort: z.object({
    key: z.enum(LIBRARY_SORT_KEYS),
    direction: z.enum(SORT_DIRECTIONS),
  }),
} as const;

export type SettingsKey = keyof typeof SETTINGS_SCHEMAS;
export type SettingsValueMap = {
  [K in SettingsKey]: z.infer<(typeof SETTINGS_SCHEMAS)[K]>;
};

// Typed per key: a lookup by a generic key then parses to that key's own value type, where the union of every key's schema would parse to the union of their values.
export const settingsSchemas: {
  [K in SettingsKey]: z.ZodType<SettingsValueMap[K]>;
} = SETTINGS_SCHEMAS;
