// @vitest-environment node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { textEditorTheme } from '../textEditorTheme';

// Comments are left out, since one that names a class would pass for a rule.
const stylesheet = readFileSync(
  resolve(import.meta.dirname, '../TextEditor.css'),
  'utf-8',
).replace(/\/\*[\s\S]*?\*\//g, '');

const hasRule = (className: string) =>
  new RegExp(`\\.${className}(?![\\w-])[^{};]*\\{`).test(stylesheet);

const classAt = (path: string): unknown =>
  path
    .split('.')
    .reduce<unknown>(
      (entry, key) => (entry as Record<string, unknown> | null)?.[key] ?? null,
      textEditorTheme,
    );

// Every element the editor draws with a look of its own, by the path of its theme entry.
const STYLED_ELEMENTS = [
  'text.bold',
  'text.italic',
  'text.underline',
  'text.strikethrough',
  'heading.h1',
  'heading.h2',
  'heading.h3',
  'list.ul',
  'list.ol',
  'list.listitemChecked',
  'list.listitemUnchecked',
  'list.checklist',
  'list.nested.listitem',
  'link',
  'table',
  'tableCellHeader',
  'tableCell',
];

describe('textEditorTheme', () => {
  it('gives every element the editor styles a class that TextEditor.css has a rule for', () => {
    const unstyled = STYLED_ELEMENTS.filter((path) => {
      const className = classAt(path);
      return (
        typeof className !== 'string' || className === '' || !hasRule(className)
      );
    });

    expect(unstyled).toEqual([]);
  });
});
