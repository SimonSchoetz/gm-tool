import type { BaseEntityType } from '@domain';

type QueueEntryEntityInput =
  | { kind: 'combatant'; entity: { entityType: BaseEntityType } | null }
  | { kind: 'event' };

export const getQueueEntryEntityType = (
  entry: QueueEntryEntityInput,
): BaseEntityType | null =>
  entry.kind === 'combatant' ? (entry.entity?.entityType ?? null) : null;
