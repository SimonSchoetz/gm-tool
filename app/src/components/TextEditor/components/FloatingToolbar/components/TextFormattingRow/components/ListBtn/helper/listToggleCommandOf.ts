import type { LexicalCommand, RangeSelection } from 'lexical';
import { REMOVE_LIST_COMMAND, type ListType } from '@lexical/list';
import { listCommandOf } from '../../../../../../../helper/listCommandOf';
import { isCurrentListType } from './isCurrentListType';

export const listToggleCommandOf = (
  selection: RangeSelection,
  listType: ListType,
): LexicalCommand<void> =>
  isCurrentListType(selection, listType)
    ? REMOVE_LIST_COMMAND
    : listCommandOf(listType);
