import { describe, expect, it } from 'vitest';
import { buildAudioTrack } from '@/__tests__/support/buildAudioTrack';
import { getVisibleTracks } from '../getVisibleTracks';

const alpha = buildAudioTrack({ id: 'a', name: 'Alpha' });
const track2 = buildAudioTrack({ id: 't2', name: 'Track 2' });
const blank = buildAudioTrack({ id: 'blank', name: '' });

const ids = (tracks: { id: string }[]) => tracks.map((track) => track.id);

describe('getVisibleTracks', () => {
  it('shows the tracks whose name contains the typed text in any case, and all of them for no text', () => {
    expect(ids(getVisibleTracks([track2, alpha], 'TRACK', null))).toEqual([
      't2',
    ]);
    expect(ids(getVisibleTracks([track2, alpha], 'ph', null))).toEqual(['a']);
    expect(ids(getVisibleTracks([track2, alpha], '', null))).toEqual([
      'a',
      't2',
    ]);
    expect(getVisibleTracks([track2, alpha], 'zzz', null)).toEqual([]);
  });

  it('searches a blank name as "Untitled Track"', () => {
    expect(ids(getVisibleTracks([alpha, blank], 'untitled', null))).toEqual([
      'blank',
    ]);
  });

  it('orders and matches the held track by the name it had at focus, shows it under a search it no longer matches, and returns the track as stored', () => {
    const renamed = buildAudioTrack({ id: 'a', name: 'Zz' });
    const held = { id: 'a', name: 'Alpha' };

    const visible = getVisibleTracks([renamed, track2], 'track', held);

    expect(ids(visible)).toEqual(['a', 't2']);
    expect(visible[0]).toBe(renamed);
  });

  it('orders the held track by its own name again once it is released', () => {
    const renamed = buildAudioTrack({ id: 'a', name: 'Zz' });

    expect(ids(getVisibleTracks([renamed, track2], '', null))).toEqual([
      't2',
      'a',
    ]);
  });
});
