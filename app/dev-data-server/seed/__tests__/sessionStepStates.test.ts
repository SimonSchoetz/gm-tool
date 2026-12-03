// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { buildSecretsCluesState } from '../sessionStepStates';

type SavedBlock = {
  type: string;
  listType?: string;
  children: {
    checked?: boolean;
    indent?: number;
    value?: number;
    children?: { text?: string }[];
  }[];
};

const blocksOf = (state: string) =>
  (JSON.parse(state) as { root: { children: SavedBlock[] } }).root.children;

describe('buildSecretsCluesState', () => {
  it('holds one paragraph: its text, then a mention of the given NPC and, after a space, one of the given foe, each by its id and name in the given adventure', () => {
    const blocks = blocksOf(
      buildSecretsCluesState({
        adventureId: 'adventure-1',
        seedNpc: { id: 'npc-1', name: 'Mara' },
        nestedBlocksFoe: { id: 'foe-1', name: 'Goblin King' },
      }),
    );

    const mention = { type: 'mention', version: 1, adventureId: 'adventure-1' };
    expect(blocks.map(({ type }) => type)).toEqual(['paragraph']);
    expect(blocks[0].children).toEqual([
      expect.objectContaining({ type: 'text', text: 'Seed Secrets content ' }),
      {
        ...mention,
        entityId: 'npc-1',
        entityType: 'npcs',
        displayName: 'Mara',
      },
      expect.objectContaining({ type: 'text', text: ' ' }),
      {
        ...mention,
        entityId: 'foe-1',
        entityType: 'foes',
        displayName: 'Goblin King',
      },
    ]);
  });
});
