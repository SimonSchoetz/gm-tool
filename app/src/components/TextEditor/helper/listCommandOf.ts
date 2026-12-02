import {
  INSERT_CHECK_LIST_COMMAND,
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
  type ListType,
} from '@lexical/list';
import type { LexicalCommand } from 'lexical';

export const listCommandOf = (type: ListType): LexicalCommand<void> => {
  switch (type) {
    case 'bullet':
      return INSERT_UNORDERED_LIST_COMMAND;
    case 'number':
      return INSERT_ORDERED_LIST_COMMAND;
    case 'check':
      return INSERT_CHECK_LIST_COMMAND;
  }
};
