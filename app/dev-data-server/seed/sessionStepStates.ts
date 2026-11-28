// Node host — builds the Lexical editor states of the session steps the seed fills with more than plain text, a paragraph with mentions and a check list, in the JSON shape the text editor saves.
import type { BaseEntityType } from '@domain';
import {
  editorStateOf,
  listNode,
  paragraphNodeOf,
  textNode,
} from './nestedBlocksState';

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
  nestedBlocksFoe,
}: {
  adventureId: string;
  seedNpc: SeededEntity;
  nestedBlocksFoe: SeededEntity;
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
      textNode(' '),
      mentionNode({
        entityId: nestedBlocksFoe.id,
        entityType: 'foes',
        displayName: nestedBlocksFoe.name,
        adventureId,
      }),
    ]),
  ]);

export const buildFantasticLocationsState = (): string =>
  editorStateOf([
    listNode(
      'check',
      [
        { text: 'Seed unchecked location' },
        { text: 'Seed checked location', checked: true },
      ],
      0,
    ),
  ]);
