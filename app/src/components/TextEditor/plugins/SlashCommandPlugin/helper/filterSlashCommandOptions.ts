import {
  SLASH_COMMAND_OPTIONS,
  type SlashCommandOption,
} from '../slashCommandOptions';

// The options whose label holds the typed query, in any letter case; none while no query is being typed.
export const filterSlashCommandOptions = (
  query: string | null,
): SlashCommandOption[] => {
  if (query === null) return [];
  const lowerQuery = query.toLowerCase();
  return SLASH_COMMAND_OPTIONS.filter((option) =>
    option.label.toLowerCase().includes(lowerQuery),
  );
};
