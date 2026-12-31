import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getSetting, updateSetting } from '@db/_settings';
import type { SettingsKey, SettingsValueMap } from '@db/_settings';
import { settingsKeys } from './settingsKeys';

export const useSetting = <K extends SettingsKey>(
  key: K,
): {
  value: SettingsValueMap[K] | null;
  isLoaded: boolean;
  update: (value: SettingsValueMap[K]) => void;
} => {
  const queryClient = useQueryClient();
  const queryKey = settingsKeys.setting(key);
  const mutationKey = settingsKeys.writeSetting(key);

  const { data, isSuccess } = useQuery({
    queryKey,
    queryFn: () => getSetting(key),
    throwOnError: true,
  });

  const mutation = useMutation({
    mutationKey,
    // Writes of one key land in the order they were made.
    scope: { id: `setting-${key}` },
    mutationFn: (value: SettingsValueMap[K]) => updateSetting(key, value),
    onSettled: () => {
      // The settling write still counts as pending here. A read while a later one waits would put the earlier value back.
      const isLastWrite = queryClient.isMutating({ mutationKey }) === 1;
      if (isLastWrite) void queryClient.invalidateQueries({ queryKey });
    },
  });

  const update = (value: SettingsValueMap[K]) => {
    // A read started before this write would put the old value back.
    void queryClient.cancelQueries({ queryKey });
    queryClient.setQueryData<SettingsValueMap[K]>(queryKey, value);
    mutation.mutate(value);
  };

  return {
    value: data ?? null,
    isLoaded: isSuccess,
    update,
  };
};
