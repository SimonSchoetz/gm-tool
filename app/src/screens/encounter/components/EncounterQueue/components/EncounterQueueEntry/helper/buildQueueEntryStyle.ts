import type { CSSProperties } from 'react';
import type { describeQueueEntryHp } from '../../../../../helper/describeQueueEntryHp';

export const buildQueueEntryStyle = (
  hp: ReturnType<typeof describeQueueEntryHp>,
  nameColor: string | null,
): CSSProperties =>
  ({
    '--rt-encounter-queue-entry-hp-lost': hp?.lostShare ?? null,
    '--rt-encounter-queue-entry-name-color': nameColor,
  }) as CSSProperties;
