import { describe, expect, it } from 'vitest';
import type { AudioTrack } from '@db/audio-track';
import { DEFAULT_LIBRARY_SORT } from '@domain/audio-tracks';
import { buildAudioTrack } from '@/__tests__/support/buildAudioTrack';
import { getVisibleTracks, type HeldTrack } from '../getVisibleTracks';

const alpha = buildAudioTrack({ id: 'a', name: 'Alpha' });
const track2 = buildAudioTrack({ id: 't2', name: 'Track 2' });
const blank = buildAudioTrack({ id: 'blank', name: '' });

const ids = (tracks: { id: string }[]) => tracks.map((track) => track.id);

const visibleBy = (
  tracks: AudioTrack[],
  searchTerm: string,
  held: HeldTrack | null,
) => getVisibleTracks(tracks, searchTerm, held, DEFAULT_LIBRARY_SORT);

describe('getVisibleTracks', () => {
  it('shows the tracks whose name contains the typed text in any case, and all of them for no text', () => {
    expect(ids(visibleBy([track2, alpha], 'TRACK', null))).toEqual(['t2']);
    expect(ids(visibleBy([track2, alpha], 'ph', null))).toEqual(['a']);
    expect(ids(visibleBy([track2, alpha], '', null))).toEqual(['a', 't2']);
    expect(visibleBy([track2, alpha], 'zzz', null)).toEqual([]);
  });

  it('searches a blank name as "Untitled Track"', () => {
    expect(ids(visibleBy([alpha, blank], 'untitled', null))).toEqual(['blank']);
  });

  it('orders and matches the held track by the name it had at focus, shows it under a search it no longer matches, and returns the track as stored', () => {
    const renamed = buildAudioTrack({ id: 'a', name: 'Zz' });
    const held = { id: 'a', name: 'Alpha' };

    const visible = visibleBy([renamed, track2], 'track', held);

    expect(ids(visible)).toEqual(['a', 't2']);
    expect(visible[0]).toBe(renamed);
  });

  it('orders the held track by its own name again once it is released', () => {
    const renamed = buildAudioTrack({ id: 'a', name: 'Zz' });

    expect(ids(visibleBy([renamed, track2], '', null))).toEqual(['t2', 'a']);
  });

  it('shows the matches in the chosen order', () => {
    const early = buildAudioTrack({ id: 'z', name: 'Zulu', created_at: '1' });
    const late = buildAudioTrack({ id: 'a', name: 'Alpha', created_at: '2' });

    const visible = getVisibleTracks([late, early], '', null, {
      key: 'added',
      direction: 'asc',
    });

    expect(ids(visible)).toEqual(['z', 'a']);
  });
});
