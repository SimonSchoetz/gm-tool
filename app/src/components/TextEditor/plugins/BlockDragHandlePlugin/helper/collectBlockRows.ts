import { $getRoot } from 'lexical';
import type { LexicalEditor } from 'lexical';
import type { BlockRow } from '../types/blockRow.type';
import { rowsOf } from './rowsOf';

// The one entry to reading layout: every resolver downstream is pure over the rows this returns. The rows run in document order, which is the order down the page: a toggle's or a list item's row comes first and the rows inside it follow. A collapsed toggle body's blocks are hidden, a table is one row whose cells are never entered, and a list is its items.
export const collectBlockRows = (editor: LexicalEditor): BlockRow[] =>
  editor.read('latest', () => rowsOf(editor, $getRoot(), []));
