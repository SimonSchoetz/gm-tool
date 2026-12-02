import { describe, expect, it } from 'vitest';
import type { TableConfig } from '@db/table-config';
import { resolveMentionColor } from '../resolveMentionColor';

const config = (table_name: TableConfig['table_name'], color: string) =>
  ({ table_name, color }) as TableConfig;

const configs = [config('foes', '9, 9, 9'), config('npcs', '1, 2, 3')];

describe('resolveMentionColor', () => {
  it('takes the color of the table config of the entity type', () => {
    expect(resolveMentionColor(configs, 'npcs')).toBe('1, 2, 3');
  });

  it('has no color when no config matches the entity type', () => {
    expect(resolveMentionColor(configs, 'items')).toBeNull();
  });
});
