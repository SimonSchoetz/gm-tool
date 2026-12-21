import { useTableConfigs } from './useTableConfigs';

export const useTableColor = (tableName: string | null): string | null => {
  const { tableConfigs } = useTableConfigs();
  const color =
    tableConfigs.find((config) => config.table_name === tableName)?.color ??
    null;
  return color === null ? null : `rgb(${color})`;
};
