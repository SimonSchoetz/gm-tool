// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { buildSecretsCluesState } from '../sessionStepStates';

type SavedState = {
  root: { children: { type: string; children: unknown[] }[] };
};

const blocksOf = (state: string) =>
  (JSON.parse(state) as SavedState).root.children;

describe('buildSecretsCluesState', () => {
  it('holds one paragraph: its text, then a mention of the given NPC, by its id and name, in the given adventure', () => {
    const blocks = blocksOf(
      buildSecretsCluesState({
        adventureId: 'adventure-1',
        seedNpc: { id: 'npc-1', name: 'Mara' },
      }),
    );

    expect(blocks.map(({ type }) => type)).toEqual(['paragraph']);
    expect(blocks[0].children).toEqual([
      expect.objectContaining({ type: 'text', text: 'Seed Secrets content ' }),
      {
        type: 'mention',
        version: 1,
        entityId: 'npc-1',
        entityType: 'npcs',
        displayName: 'Mara',
        adventureId: 'adventure-1',
      },
    ]);
  });
});
