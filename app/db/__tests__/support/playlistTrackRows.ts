export const seedTrack = async (id: string) => {
  const { getDatabase } = await import('@db/database');
  await (
    await getDatabase()
  ).execute(
    "INSERT INTO audio_tracks (id, name, file_extension, original_filename, file_size, created_at, updated_at) VALUES ($1, $1, 'wav', $1, 1, $2, $2)",
    [id, '2026-01-10T09:00:00.000Z'],
  );
};

export const readMembers = async (playlistId: string): Promise<string[]> => {
  const { getDatabase } = await import('@db/database');
  const db = await getDatabase();
  const rows = await db.select<{ track_id: string }[]>(
    'SELECT track_id FROM playlist_tracks WHERE playlist_id = $1 ORDER BY sort_order',
    [playlistId],
  );
  return rows.map(({ track_id }) => track_id);
};
