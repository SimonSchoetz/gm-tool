import { describe, expect, it } from 'vitest';
import { SLASH_COMMAND_OPTIONS } from '../../slashCommandOptions';
import { filterSlashCommandOptions } from '../filterSlashCommandOptions';

const labelsFor = (query: string | null) =>
  filterSlashCommandOptions(query).map(({ label }) => label);

describe('filterSlashCommandOptions', () => {
  it('offers nothing while no query is being typed', () => {
    expect(filterSlashCommandOptions(null)).toEqual([]);
  });

  it('offers every option for an empty query', () => {
    expect(filterSlashCommandOptions('')).toEqual(SLASH_COMMAND_OPTIONS);
  });

  it('offers the options whose label holds the query, whatever the letter case of either', () => {
    expect(labelsFor('LIST')).toEqual([
      'Bullet list',
      'Numbered list',
      'Checklist',
    ]);
    expect(labelsFor('head')).toEqual(['Heading 1', 'Heading 2', 'Heading 3']);
  });
});
