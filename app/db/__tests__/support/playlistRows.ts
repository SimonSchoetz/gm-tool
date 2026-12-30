export const seedPlaylist = async (id: string, sortOrder: number) => {
  const { getDatabase } = await import('@db/database');
  await (
    await getDatabase()
  ).execute(
    'INSERT INTO playlists (id, name, sort_order, created_at, updated_at) VALUES ($1, $1, $2, $3, $3)',
    [id, sortOrder, '2026-01-10T09:00:00.000Z'],
  );
};

export const readPlaylists = async () => {
  const { getDatabase } = await import('@db/database');
  const db = await getDatabase();
  return db.select<{ id: string; name: string | null; sort_order: number }[]>(
    'SELECT id, name, sort_order FROM playlists ORDER BY sort_order',
  );
};
