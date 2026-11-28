// Node host — builds the Lexical editor states of the session steps the seed fills with more than one paragraph of plain text, in the JSON shape the text editor saves.
import type { BaseEntityType } from '@domain';
import { editorStateOf, paragraphNodeOf, textNode } from './nestedBlocksState';

type SeededEntity = { id: string; name: string };

type MentionSpec = {
  entityId: string;
  entityType: BaseEntityType;
  displayName: string;
  adventureId: string;
};

const mentionNode = (mention: MentionSpec) => ({
  type: 'mention',
  version: 1,
  ...mention,
});

export const buildSecretsCluesState = ({
  adventureId,
  seedNpc,
}: {
  adventureId: string;
  seedNpc: SeededEntity;
}): string =>
  editorStateOf([
    paragraphNodeOf([
      textNode('Seed Secrets content '),
      mentionNode({
        entityId: seedNpc.id,
        entityType: 'npcs',
        displayName: seedNpc.name,
        adventureId,
      }),
    ]),
  ]);
