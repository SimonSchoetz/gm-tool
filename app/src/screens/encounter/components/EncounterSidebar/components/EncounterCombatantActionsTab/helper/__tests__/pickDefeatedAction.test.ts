import { describe, expect, it } from 'vitest';
import { pickDefeatedAction } from '../pickDefeatedAction';
import { combatantRow, eventRow } from './support/planRowFixtures';

describe('pickDefeatedAction', () => {
  it.each([
    { selection: 'no row', rows: [] },
    { selection: 'events alone', rows: [eventRow('e')] },
  ])('records a defeat for $selection', ({ rows }) => {
    expect(pickDefeatedAction(rows).kind).toBe('defeated');
  });

  it('records a defeat while any combatant is not defeated', () => {
    expect(
      pickDefeatedAction([
        combatantRow('a', { defeated: true }),
        combatantRow('b', { defeated: false }),
      ]).kind,
    ).toBe('defeated');
  });

  it('reverses the defeat when every combatant is defeated', () => {
    expect(
      pickDefeatedAction([
        combatantRow('a', { defeated: true }),
        combatantRow('b', { defeated: true }),
      ]).kind,
    ).toBe('undefeated');
  });

  it('leaves an event out when it decides whether every combatant is defeated', () => {
    expect(
      pickDefeatedAction([eventRow('e'), combatantRow('a', { defeated: true })])
        .kind,
    ).toBe('undefeated');
  });
});
