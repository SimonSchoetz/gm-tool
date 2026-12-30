// Node host — evaluated by the seed's own Vite server, never by Vite's config bundle: the services it calls import through the project's path aliases, which only a Vite server resolves. Every row is created through the app's own services, so a schema or service change breaks the seed at type-check time. The names and values below are the seeded dataset that app/docs/features/web-dev-mode.md lists for specs to refer to.
import { basename } from 'node:path';
import {
  patchBasicStatBlockContent,
  patchFiveEStatBlockContent,
  type BaseEntityType,
} from '@domain';
import * as adventureService from '@services/adventureService';
import * as audioTrackService from '@services/audioTrackService';
import * as baseEntityContentSectionService from '@services/baseEntityContentSectionService';
import * as baseEntityService from '@services/baseEntityService';
import * as encounterLogEntryService from '@services/encounterLogEntryService';
import * as encounterQueueService from '@services/encounterQueueService';
import * as encounterService from '@services/encounterService';
import * as playlistService from '@services/playlistService';
import * as sessionService from '@services/sessionService';
import * as sessionStepService from '@services/sessionStepService';
import type { CommandContext } from '../commands';
import {
  buildNestedBlocksState,
  editorStateOf,
  paragraphNodeOf,
  textNode,
} from './nestedBlocksState';
import { provideSeedContext } from './seedPlatform';
import {
  buildFantasticLocationsState,
  buildSecretsCluesState,
} from './sessionStepStates';

// One fixture image per shape, so the seeded covers show each aspect ratio the framing dialog handles.
const LANDSCAPE_FIXTURE = 'landscape.png';
const PORTRAIT_FIXTURE = 'portrait.jpg';
const SQUARE_FIXTURE = 'square.webp';

const LONG_NAME_AUDIO_FIXTURE = 'campfire.wav';
const LONG_TRACK_NAME =
  'Campfire crackling by the old mill while the rain falls on the roof';

const SEEDED_AUDIO_FIXTURES = [
  'Tavern Song.wav',
  'Track 10.wav',
  'Track 2.wav',
  LONG_NAME_AUDIO_FIXTURE,
  'rain.wav',
];

const SEED_NPC_NAME = 'Seed NPC';
const NESTED_BLOCKS_FOE_NAME = 'Nested Blocks Foe';

// A name with no space or hyphen, so no browser can break it: the fit checks of a narrow column read it.
const UNBROKEN_NAME_FOE_NAME =
  'UnbrokenNameFoeUnbrokenNameFoeUnbrokenNameFoeUnbrokenNameFoe';

// A step's content is a Lexical editor state; this one holds one paragraph with the given text.
const paragraphState = (text: string): string =>
  editorStateOf([paragraphNodeOf([textNode(text)])]);

const createNamedBaseEntity = async (
  entityType: BaseEntityType,
  adventureId: string,
  name: string | null,
): Promise<string> => {
  const id = await baseEntityService.createBaseEntity(entityType, adventureId);
  await baseEntityService.updateBaseEntity(entityType, id, { name });
  return id;
};

const addBasicStatBlock = async (baseEntityId: string): Promise<void> => {
  const sectionId = await baseEntityContentSectionService.createSection(
    baseEntityId,
    'basic-stat-block',
  );
  await baseEntityContentSectionService.updateSection(sectionId, {
    content: patchBasicStatBlockContent(null, { hp: 12 }),
  });
};

const addFiveEStatBlock = async (
  baseEntityId: string,
  hp: number,
): Promise<void> => {
  const sectionId = await baseEntityContentSectionService.createSection(
    baseEntityId,
    '5e-stat-block',
  );
  await baseEntityContentSectionService.updateSection(sectionId, {
    content: patchFiveEStatBlockContent(null, 'hp', hp),
  });
};

const fixturePathNamed = (
  fixturePaths: readonly string[],
  name: string,
): string => {
  const path =
    fixturePaths.find((candidate) => basename(candidate) === name) ?? null;
  if (path === null) {
    throw new Error(`The seed found no fixture named ${name}.`);
  }
  return path;
};

const createNamedBaseEntityWithImage = async (
  entityType: BaseEntityType,
  adventureId: string,
  name: string,
  imgFilePath: string,
): Promise<string> => {
  const id = await createNamedBaseEntity(entityType, adventureId, name);
  await baseEntityService.updateBaseEntity(entityType, id, { imgFilePath });
  return id;
};

// Expects the context's database to be freshly migrated and empty; the images and the audio tracks go through the context's command table into its images and audio folders. The fixtures are looked up before any row is written, so a missing one leaves the database untouched.
export const runSeed = async (context: CommandContext): Promise<void> => {
  const landscape = fixturePathNamed(context.fixturePaths, LANDSCAPE_FIXTURE);
  const portrait = fixturePathNamed(context.fixturePaths, PORTRAIT_FIXTURE);
  const square = fixturePathNamed(context.fixturePaths, SQUARE_FIXTURE);
  provideSeedContext(context);

  const adventureId = await adventureService.createAdventure();
  await adventureService.updateAdventure(adventureId, {
    name: 'Seed Adventure',
    imgFilePath: landscape,
  });
  // With Seed Adventure and the create card, these fill the adventure list past one row at its widest, so its row limit and its wrap can be checked. None of them gets an image, so the list also shows placeholders.
  for (const name of [
    'Imageless Adventure',
    'Third Adventure',
    'Fourth Adventure',
  ]) {
    const emptyAdventureId = await adventureService.createAdventure();
    await adventureService.updateAdventure(emptyAdventureId, { name });
  }

  const seedNpcId = await createNamedBaseEntityWithImage(
    'npcs',
    adventureId,
    SEED_NPC_NAME,
    portrait,
  );
  await createNamedBaseEntity('npcs', adventureId, null);
  const seedPcId = await createNamedBaseEntityWithImage(
    'pcs',
    adventureId,
    'Seed PC',
    portrait,
  );
  await createNamedBaseEntity('pcs', adventureId, 'Imageless PC');
  await createNamedBaseEntityWithImage(
    'factions',
    adventureId,
    'Seed Faction',
    square,
  );
  await createNamedBaseEntity('factions', adventureId, 'Imageless Faction');
  await createNamedBaseEntityWithImage(
    'locations',
    adventureId,
    'Seed Location',
    landscape,
  );
  await createNamedBaseEntity('locations', adventureId, 'Imageless Location');
  await createNamedBaseEntityWithImage(
    'items',
    adventureId,
    'Seed Item',
    square,
  );
  await createNamedBaseEntity('items', adventureId, 'Imageless Item');

  const singleStatBlockFoeId = await createNamedBaseEntityWithImage(
    'foes',
    adventureId,
    'Single Stat Block Foe',
    square,
  );
  await addFiveEStatBlock(singleStatBlockFoeId, 7);

  const twoStatBlockFoeId = await createNamedBaseEntity(
    'foes',
    adventureId,
    'Two Stat Block Foe',
  );
  await addBasicStatBlock(twoStatBlockFoeId);
  await addFiveEStatBlock(twoStatBlockFoeId, 30);

  const noStatBlockFoeId = await createNamedBaseEntity(
    'foes',
    adventureId,
    'No Stat Block Foe',
  );
  await baseEntityContentSectionService.createSection(noStatBlockFoeId, 'text');

  await createNamedBaseEntity('foes', adventureId, UNBROKEN_NAME_FOE_NAME);

  const nestedBlocksFoeId = await createNamedBaseEntity(
    'foes',
    adventureId,
    NESTED_BLOCKS_FOE_NAME,
  );
  const nestedBlocksSectionId =
    await baseEntityContentSectionService.createSection(
      nestedBlocksFoeId,
      'text',
    );
  await baseEntityContentSectionService.updateSection(nestedBlocksSectionId, {
    content: buildNestedBlocksState(),
  });

  const encounterId = await encounterService.createEncounter(adventureId);
  await encounterService.updateEncounter(encounterId, {
    name: 'Seed Encounter',
    imgFilePath: landscape,
  });
  const imagelessEncounterId =
    await encounterService.createEncounter(adventureId);
  await encounterService.updateEncounter(imagelessEncounterId, {
    name: 'Imageless Encounter',
  });
  await encounterQueueService.addEntityCombatant(
    encounterId,
    'foes',
    singleStatBlockFoeId,
  );
  await encounterQueueService.addEntityCombatant(
    encounterId,
    'foes',
    singleStatBlockFoeId,
  );
  await encounterQueueService.addEntityCombatant(
    encounterId,
    'npcs',
    seedNpcId,
  );
  await encounterQueueService.addEntityCombatant(encounterId, 'pcs', seedPcId);
  await encounterQueueService.addEntityCombatant(
    encounterId,
    'foes',
    twoStatBlockFoeId,
  );
  await encounterQueueService.addEvent(encounterId, 'Seed Event');
  await encounterQueueService.addEntityCombatant(
    encounterId,
    'foes',
    noStatBlockFoeId,
  );
  await encounterQueueService.addRandomCombatant(encounterId, 'Seed Bandit', 9);
  await encounterQueueService.addEntityCombatant(
    encounterId,
    'foes',
    nestedBlocksFoeId,
  );
  // An add stores no `added` entry, so the seed writes one itself: it stands for an entry an earlier app version stored, which the Log tab must hide.
  const [firstQueueItem] =
    await encounterQueueService.getQueueItems(encounterId);
  await encounterLogEntryService.recordLogEntry(encounterId, 'added', {
    queueItemIds: [firstQueueItem.id],
  });
  // createSession adds one step per default step, each with its default title; createCustomStep adds a last step with neither a name nor a default step, so its header has no title.
  const sessionId = await sessionService.createSession(adventureId);
  await sessionService.updateSession(sessionId, {
    name: 'Seed Session',
    active_view: 'ingame',
  });
  await sessionStepService.createCustomStep(sessionId);
  const contentByStepKey = new Map([
    ['strong_start', paragraphState('Seed Strong Start content')],
    ['potential_scenes', paragraphState('Seed Potential Scenes content')],
    [
      'secrets_clues',
      buildSecretsCluesState({
        adventureId,
        seedNpc: { id: seedNpcId, name: SEED_NPC_NAME },
        nestedBlocksFoe: {
          id: nestedBlocksFoeId,
          name: NESTED_BLOCKS_FOE_NAME,
        },
      }),
    ],
    ['fantastic_locations', buildFantasticLocationsState()],
  ]);
  for (const step of await sessionStepService.getStepsBySessionId(sessionId)) {
    const content = contentByStepKey.get(step.default_step_key ?? '') ?? null;
    if (content === null) continue;
    await sessionStepService.updateStep(step.id, { content });
  }
  // Last, so the ids of the rows above stay as they are.
  const audioFailures = await audioTrackService.addAudioTracks(
    SEEDED_AUDIO_FIXTURES.map((name) =>
      fixturePathNamed(context.fixturePaths, name),
    ),
    {
      playlistId: null,
      onFileStart: () => {
        return;
      },
      onTrackSaved: () => {
        return;
      },
    },
  );
  if (audioFailures.length > 0) {
    throw new Error(
      `The seed could not add its audio tracks: ${JSON.stringify(audioFailures)}`,
    );
  }
  const seededTracks = await audioTrackService.getAudioTracks();
  const seededTrackId = (fixtureName: string): string => {
    const track =
      seededTracks.find(
        ({ original_filename }) => original_filename === fixtureName,
      ) ?? null;
    if (track === null) {
      throw new Error(`The seed added no track from ${fixtureName}`);
    }
    return track.id;
  };
  await audioTrackService.updateAudioTrack(
    seededTrackId(LONG_NAME_AUDIO_FIXTURE),
    { name: LONG_TRACK_NAME },
  );

  // A dark colour, so the lifted colour and the chosen one can be told apart.
  const explorationId = await playlistService.createPlaylist();
  await playlistService.updatePlaylist(explorationId, {
    name: 'Seed Exploration',
    color: '20, 20, 90',
  });
  await playlistService.addTracksToPlaylist(explorationId, [
    seededTrackId(LONG_NAME_AUDIO_FIXTURE),
    seededTrackId('rain.wav'),
  ]);

  const combatId = await playlistService.createPlaylist();
  await playlistService.updatePlaylist(combatId, {
    name: 'Seed Combat',
    color: '217, 83, 79',
    starts_with: 'first',
    comes_in: 'full',
  });
  await playlistService.addTracksToPlaylist(combatId, [
    seededTrackId('Tavern Song.wav'),
    seededTrackId('Track 10.wav'),
  ]);
};
