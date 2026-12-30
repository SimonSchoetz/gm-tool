import { describe, expect, it } from 'vitest';
import { buildAudioTrack } from '@/__tests__/support/buildAudioTrack';
import { buildPlaylist } from '@/__tests__/support/buildPlaylist';
import { getPickerDetail } from '../getPickerDetail';

const tracks = [
  buildAudioTrack({ id: 'a', name: 'Boss Drums' }),
  buildAudioTrack({ id: 'b', name: 'Forest Paths' }),
];
const playlist = buildPlaylist({
  trackIds: ['a', 'b'],
  resume_track_id: 'b',
  resume_position_ms: 72000,
});

describe('getPickerDetail', () => {
  it('names the track and time it would continue at', () => {
    expect(getPickerDetail(playlist, tracks, null)).toBe(
      'Continues · Forest Paths 1:12',
    );
  });

  it('names the first track when it would start over', () => {
    expect(
      getPickerDetail({ ...playlist, starts_with: 'first' }, tracks, null),
    ).toBe('From the start · Boss Drums');
  });

  it('starts over a playlist set to its first track also when it stopped on that one', () => {
    expect(
      getPickerDetail(
        { ...playlist, starts_with: 'first', resume_track_id: 'a' },
        tracks,
        null,
      ),
    ).toBe('From the start · Boss Drums');
  });

  it('shows a track whose name has not arrived as untitled', () => {
    expect(getPickerDetail(playlist, [], null)).toBe(
      'Continues · Untitled Track 1:12',
    );
  });

  it('names what sounds while the playlist plays', () => {
    expect(getPickerDetail(playlist, tracks, 'a')).toBe('Playing · Boss Drums');
  });

  it('says a playlist has no tracks', () => {
    expect(getPickerDetail({ ...playlist, trackIds: [] }, tracks, null)).toBe(
      'No tracks yet',
    );
  });
});
