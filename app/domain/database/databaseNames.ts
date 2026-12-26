// The app's SQLite file inside its data directory.
export const DATABASE_FILE = 'gm_tool.db';
// The `_system` row holding this device's identity.
export const DEVICE_SYSTEM_KEY = 'device';
// The `_system` row listing the images this device's own image flows touched and have not yet settled; the startup cleanup settles them.
export const PENDING_IMAGE_IDS_SYSTEM_KEY = 'pending_image_ids';
// The `_system` row listing the audio tracks this device's own add and delete flows touched and have not yet settled; the startup cleanup settles them.
export const PENDING_AUDIO_TRACK_IDS_SYSTEM_KEY = 'pending_audio_track_ids';
