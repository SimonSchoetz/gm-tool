import type { EditorThemeClasses } from 'lexical';

// The classes Lexical puts on the elements it renders, by node and text format, for TextEditor.css to style: a class without a rule there, or a format or heading level the floating toolbar offers without an entry here, draws unstyled.
export const textEditorTheme: EditorThemeClasses = {
  text: {
    bold: 'text-bold',
    italic: 'text-italic',
    underline: 'text-underline',
    strikethrough: 'text-strikethrough',
  },
  heading: {
    h1: 'editor-heading-h1',
    h2: 'editor-heading-h2',
    h3: 'editor-heading-h3',
  },
  list: {
    ul: 'editor-list-ul',
    ol: 'editor-list-ol',
    listitemChecked: 'editor-listitem-checked',
    listitemUnchecked: 'editor-listitem-unchecked',
    checklist: 'editor-checklist',
    nested: {
      listitem: 'editor-nested-list-item',
    },
  },
  link: 'editor-link',
  table: 'editor-table',
  tableCellHeader: 'editor-table-header',
  tableCell: 'editor-table-cell',
};
