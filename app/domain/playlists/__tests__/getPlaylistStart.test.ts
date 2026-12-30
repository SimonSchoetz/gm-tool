// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { getPlaylistStart } from '../getPlaylistStart';
import type { PlayablePlaylist } from '../types';

const PLAYLIST: PlayablePlaylist = {
  id: 'playlist-1',
  trackIds: ['a', 'b'],
  starts_with: 'resume',
  comes_in: 'full',
  between_tracks: 'none',
  shuffle: 0,
  repeat_mode: 'all',
  resume_track_id: 'b',
  resume_position_ms: 72500,
};

describe('getPlaylistStart', () => {
  it('starts where the playlist stopped', () => {
    expect(getPlaylistStart(PLAYLIST)).toEqual({ trackId: 'b', seconds: 72.5 });
  });

  it.each([
    ['one that starts with its first track', { starts_with: 'first' as const }],
    ['one never played', { resume_track_id: null }],
    ['one whose remembered track is gone', { resume_track_id: 'gone' }],
  ])('starts %s at the first track', (_case, change) => {
    expect(getPlaylistStart({ ...PLAYLIST, ...change })).toEqual({
      trackId: 'a',
      seconds: 0,
    });
  });

  it('has no start without a track', () => {
    expect(getPlaylistStart({ ...PLAYLIST, trackIds: [] })).toBeNull();
  });
});
