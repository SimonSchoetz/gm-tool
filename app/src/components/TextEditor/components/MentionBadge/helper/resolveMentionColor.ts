import type { TableConfig } from '@db/table-config';

// The color of the table config of the entity type, or null where no config matches it.
export const resolveMentionColor = (
  tableConfigs: readonly TableConfig[],
  entityType: string,
): string | null => {
  const tableConfig =
    tableConfigs.find((config) => config.table_name === entityType) ?? null;
  return tableConfig?.color ?? null;
};
