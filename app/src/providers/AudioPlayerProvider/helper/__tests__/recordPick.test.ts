import { describe, expect, it } from 'vitest';
import { recordPick } from '../recordPick';

const IDS = ['a', 'b', 'c'];

describe('recordPick', () => {
  it('cuts the history after the current track and puts the pick there', () => {
    const order = { history: ['a', 'b'], cursor: 0, round: ['a', 'b'] };

    expect(recordPick(order, 'c', IDS)).toEqual({
      history: ['a', 'c'],
      cursor: 1,
      round: ['a', 'b', 'c'],
    });
  });

  it('starts a new round with the pick alone once every track was in one', () => {
    const order = { history: IDS, cursor: 2, round: IDS };

    expect(recordPick(order, 'a', IDS).round).toEqual(['a']);
  });
});
