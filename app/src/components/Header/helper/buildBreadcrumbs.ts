import { AnyRouteMatch } from '@tanstack/react-router';
import type { EntityType } from '@domain';

export type BreadcrumbConfig =
  | {
      kind: 'static';
      label: string;
      to: string;
      params: Record<string, string>;
    }
  | { kind: EntityType }
  | { kind: 'playlist' };

export const buildBreadcrumbs = (
  matches: AnyRouteMatch[],
): BreadcrumbConfig[] =>
  matches.flatMap((match): BreadcrumbConfig[] => {
    const p = match.params as Record<string, string>;

    switch (match.routeId) {
      case '/adventures':
        return [
          {
            kind: 'static',
            label: 'Adventures',
            to: '/adventures',
            params: {},
          },
        ];
      case '/audio':
        return [
          { kind: 'static', label: 'Audio', to: '/audio/tracks', params: {} },
        ];
      case '/audio/playlists/$playlistId':
        return [{ kind: 'playlist' }];
      case '/settings':
        return [
          { kind: 'static', label: 'Settings', to: '/settings', params: {} },
        ];
      case '/adventure/$adventureId':
        return [
          {
            kind: 'static',
            label: 'Adventures',
            to: '/adventures',
            params: {},
          },
          { kind: 'adventures' },
        ];
      case '/adventure/$adventureId/npcs':
        return [
          {
            kind: 'static',
            label: 'NPCs',
            to: '/adventure/$adventureId/npcs',
            params: { adventureId: p.adventureId },
          },
        ];
      case '/adventure/$adventureId/npc/$baseEntityId':
        return [
          {
            kind: 'static',
            label: 'NPCs',
            to: '/adventure/$adventureId/npcs',
            params: { adventureId: p.adventureId },
          },
          { kind: 'npcs' },
        ];
      case '/adventure/$adventureId/foes':
        return [
          {
            kind: 'static',
            label: 'Foes',
            to: '/adventure/$adventureId/foes',
            params: { adventureId: p.adventureId },
          },
        ];
      case '/adventure/$adventureId/foe/$baseEntityId':
        return [
          {
            kind: 'static',
            label: 'Foes',
            to: '/adventure/$adventureId/foes',
            params: { adventureId: p.adventureId },
          },
          { kind: 'foes' },
        ];
      case '/adventure/$adventureId/items':
        return [
          {
            kind: 'static',
            label: 'Items',
            to: '/adventure/$adventureId/items',
            params: { adventureId: p.adventureId },
          },
        ];
      case '/adventure/$adventureId/item/$baseEntityId':
        return [
          {
            kind: 'static',
            label: 'Items',
            to: '/adventure/$adventureId/items',
            params: { adventureId: p.adventureId },
          },
          { kind: 'items' },
        ];
      case '/adventure/$adventureId/factions':
        return [
          {
            kind: 'static',
            label: 'Factions',
            to: '/adventure/$adventureId/factions',
            params: { adventureId: p.adventureId },
          },
        ];
      case '/adventure/$adventureId/faction/$baseEntityId':
        return [
          {
            kind: 'static',
            label: 'Factions',
            to: '/adventure/$adventureId/factions',
            params: { adventureId: p.adventureId },
          },
          { kind: 'factions' },
        ];
      case '/adventure/$adventureId/pcs':
        return [
          {
            kind: 'static',
            label: 'PCs',
            to: '/adventure/$adventureId/pcs',
            params: { adventureId: p.adventureId },
          },
        ];
      case '/adventure/$adventureId/pc/$baseEntityId':
        return [
          {
            kind: 'static',
            label: 'PCs',
            to: '/adventure/$adventureId/pcs',
            params: { adventureId: p.adventureId },
          },
          { kind: 'pcs' },
        ];
      case '/adventure/$adventureId/sessions':
        return [
          {
            kind: 'static',
            label: 'Sessions',
            to: '/adventure/$adventureId/sessions',
            params: { adventureId: p.adventureId },
          },
        ];
      case '/adventure/$adventureId/session/$sessionId':
        return [
          {
            kind: 'static',
            label: 'Sessions',
            to: '/adventure/$adventureId/sessions',
            params: { adventureId: p.adventureId },
          },
          { kind: 'sessions' },
        ];
      case '/adventure/$adventureId/encounters':
        return [
          {
            kind: 'static',
            label: 'Encounters',
            to: '/adventure/$adventureId/encounters',
            params: { adventureId: p.adventureId },
          },
        ];
      case '/adventure/$adventureId/encounter/$encounterId':
        return [
          {
            kind: 'static',
            label: 'Encounters',
            to: '/adventure/$adventureId/encounters',
            params: { adventureId: p.adventureId },
          },
          { kind: 'encounters' },
        ];
      case '/adventure/$adventureId/locations':
        return [
          {
            kind: 'static',
            label: 'Locations',
            to: '/adventure/$adventureId/locations',
            params: { adventureId: p.adventureId },
          },
        ];
      case '/adventure/$adventureId/location/$baseEntityId':
        return [
          {
            kind: 'static',
            label: 'Locations',
            to: '/adventure/$adventureId/locations',
            params: { adventureId: p.adventureId },
          },
          { kind: 'locations' },
        ];
      default:
        return [];
    }
  });
