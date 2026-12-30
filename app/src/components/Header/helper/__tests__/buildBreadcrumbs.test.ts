import { describe, expect, it } from 'vitest';
import { AnyRouteMatch } from '@tanstack/react-router';
import { buildBreadcrumbs } from '../buildBreadcrumbs';

const match = (
  routeId: string,
  params: Record<string, string> = {},
): AnyRouteMatch => ({ routeId, params }) as unknown as AnyRouteMatch;

// Where each crumb leads: a static crumb's link target, a dynamic crumb's entity.
const targetsOf = (...matches: AnyRouteMatch[]) =>
  buildBreadcrumbs(matches).map((crumb) =>
    crumb.kind === 'static'
      ? { to: crumb.to, params: crumb.params }
      : { kind: crumb.kind },
  );

const inAdventure = (routeId: string) =>
  targetsOf(
    match('__root__'),
    match('/adventure/$adventureId', { adventureId: 'adv-1' }),
    match(routeId, { adventureId: 'adv-1' }),
  );

const ADVENTURE_TARGETS = [
  { to: '/adventures', params: {} },
  { kind: 'adventures' },
];

const DOMAINS = [
  { kind: 'npcs', detail: 'npc/$baseEntityId' },
  { kind: 'foes', detail: 'foe/$baseEntityId' },
  { kind: 'items', detail: 'item/$baseEntityId' },
  { kind: 'factions', detail: 'faction/$baseEntityId' },
  { kind: 'pcs', detail: 'pc/$baseEntityId' },
  { kind: 'locations', detail: 'location/$baseEntityId' },
  { kind: 'sessions', detail: 'session/$sessionId' },
  { kind: 'encounters', detail: 'encounter/$encounterId' },
];

const listTarget = (kind: string) => ({
  to: `/adventure/$adventureId/${kind}`,
  params: { adventureId: 'adv-1' },
});

describe('buildBreadcrumbs', () => {
  it('filters __root__ and / matches', () => {
    expect(targetsOf(match('__root__'), match('/'))).toEqual([]);
  });

  it('silently ignores unknown routeIds', () => {
    expect(targetsOf(match('/unknown-route'))).toEqual([]);
  });

  it.each(['/adventures', '/settings'])('leads %s to itself', (routeId) => {
    expect(targetsOf(match('__root__'), match(routeId))).toEqual([
      { to: routeId, params: {} },
    ]);
  });

  it('leads an open playlist back to the track list, then names the playlist', () => {
    expect(
      targetsOf(
        match('__root__'),
        match('/audio'),
        match('/audio/playlists/$playlistId', { playlistId: 'playlist-1' }),
      ),
    ).toEqual([{ to: '/audio/tracks', params: {} }, { kind: 'playlist' }]);
  });

  it('leads an open adventure back to the adventure list, then names the adventure', () => {
    expect(
      targetsOf(
        match('__root__'),
        match('/adventure/$adventureId', { adventureId: 'adv-1' }),
      ),
    ).toEqual(ADVENTURE_TARGETS);
  });

  it.each(DOMAINS)(
    "leads the $kind list to the open adventure's list",
    ({ kind }) => {
      expect(inAdventure(`/adventure/$adventureId/${kind}`)).toEqual([
        ...ADVENTURE_TARGETS,
        listTarget(kind),
      ]);
    },
  );

  it.each(DOMAINS)(
    'leads a $kind detail back to its list, then names the entity',
    ({ kind, detail }) => {
      expect(inAdventure(`/adventure/$adventureId/${detail}`)).toEqual([
        ...ADVENTURE_TARGETS,
        listTarget(kind),
        { kind },
      ]);
    },
  );
});
