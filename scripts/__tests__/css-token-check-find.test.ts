import { describe, it, expect } from 'vitest';
import { buildTokenIndex, findRawValueHits } from '../css-token-check-find.ts';

const VARIABLES = `:root {
  --color-primary-rgb: 57, 156, 187;
  --color-primary: rgb(var(--color-primary-rgb));
  --color-primary-muted: rgb(var(--color-primary-rgb), 0.5);
  --color-text: var(--color-primary);
}`;

const index = buildTokenIndex([VARIABLES]);

describe('colour comparison', () => {
  it.each([
    '#399cbb',
    '#399CBB',
    '#399cbbff',
    'rgb(57, 156, 187)',
    'rgba(57,156,187,1)',
    'rgb(57 156 187)',
    'rgb(57 156 187 / 100%)',
  ])('reports %s as equal to the primary colour', (raw) => {
    const [hit] = findRawValueHits(`.a { color: ${raw}; }`, index);
    expect(hit.value).toBe(raw);
    expect(hit.tokens).toEqual([
      '--color-primary-rgb',
      '--color-primary',
      '--color-text',
    ]);
  });

  it('reports a see-through value as equal to the token written with alpha(from …), which it would otherwise drop', () => {
    const alphaIndex = buildTokenIndex([
      `:root {
  --color-base: rgb(57, 156, 187);
  --color-base-muted: alpha(from var(--color-base) / 0.5);
}`,
    ]);

    const [hit] = findRawValueHits(
      '.a { color: rgba(57, 156, 187, 0.5); }',
      alphaIndex,
    );

    expect(hit.tokens).toEqual(['--color-base-muted']);
  });
});
