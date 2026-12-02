import type { TableConfig } from '@db/table-config';

export const resolveMentionColor = (
  tableConfigs: readonly TableConfig[],
  entityType: string,
): string | null => {
  const tableConfig =
    tableConfigs.find((config) => config.table_name === entityType) ?? null;
  return tableConfig?.color ?? null;
};
