import { describe, it, expect } from 'vitest';
import { buildTokenIndex, findRawValueHits } from '../css-token-check-find.ts';

const VARIABLES = `:root {
  --color-primary-rgb: 57, 156, 187;
  --color-primary: rgb(var(--color-primary-rgb));
  --color-primary-muted: rgb(var(--color-primary-rgb), 0.5);
  --color-text: var(--color-primary);
  --spacing-sm: 0.5rem; /* eight pixels */
  --spacing-lg: 24px;
  --radius-md: 0.5rem;
  --border-thin: 1px;
  --most-front: 1000;
  --shadow: 0 0.125rem 0.375rem rgb(0, 0, 0, 0.3);
  --color-dangling: var(--missing);
  --color-loop-a: var(--color-loop-b);
  --color-loop-b: var(--color-loop-a);
}`;

const index = buildTokenIndex([VARIABLES]);
const inRule = (declaration: string) => `.a { ${declaration}; }`;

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
    const [hit] = findRawValueHits(inRule(`color: ${raw}`), index);
    expect(hit.value).toBe(raw);
    expect(hit.tokens).toEqual([
      '--color-primary-rgb',
      '--color-primary',
      '--color-text',
    ]);
  });
});
