import { MenuOption } from '@lexical/react/LexicalTypeaheadMenuPlugin';
import {
  $createParagraphNode,
  $getSelection,
  $isRangeSelection,
  LexicalEditor,
  LexicalNode,
} from 'lexical';

import { $setBlocksType } from '@lexical/selection';
import { $createHeadingNode, $isHeadingNode } from '@lexical/rich-text';
import { $isListNode } from '@lexical/list';
import { INSERT_TABLE_COMMAND } from '@lexical/table';
import {
  Heading1Icon,
  Heading2Icon,
  Heading3Icon,
  ListIcon,
  ListChecksIcon,
  ListOrderedIcon,
  LucideIcon,
  TableIcon,
  ChevronRightIcon,
} from 'lucide-react';
import { $createToggleNode, $isToggleNode } from '../../nodes/ToggleNode';
import { $createToggleBodyNode } from '../../nodes/ToggleBodyNode';
import { resolveTopLevelBlock } from '../../helper/resolveTopLevelBlock';
import { isToggleHeader } from '../../helper/isToggleHeader';
import { listCommandOf } from '../../helper/listCommandOf';

export class SlashCommandOption extends MenuOption {
  label: string;
  Icon: LucideIcon;
  section: string;
  onSelect: (editor: LexicalEditor) => void;
  isActive: (element: LexicalNode) => boolean;

  constructor(
    label: string,
    Icon: LucideIcon,
    section: string,
    onSelect: (editor: LexicalEditor) => void,
    isActive: (element: LexicalNode) => boolean,
  ) {
    super(label);
    this.label = label;
    this.Icon = Icon;
    this.section = section;
    this.onSelect = onSelect;
    this.isActive = isActive;
  }
}

export const SLASH_COMMAND_OPTIONS: SlashCommandOption[] = [
  new SlashCommandOption(
    'Heading 1',
    Heading1Icon,
    'Text',
    (editor) => {
      editor.update(() => {
        const selection = $getSelection();
        if ($isRangeSelection(selection)) {
          $setBlocksType(selection, () => $createHeadingNode('h1'));
        }
      });
    },
    (element) => $isHeadingNode(element) && element.getTag() === 'h1',
  ),
  new SlashCommandOption(
    'Heading 2',
    Heading2Icon,
    'Text',
    (editor) => {
      editor.update(() => {
        const selection = $getSelection();
        if ($isRangeSelection(selection)) {
          $setBlocksType(selection, () => $createHeadingNode('h2'));
        }
      });
    },
    (element) => $isHeadingNode(element) && element.getTag() === 'h2',
  ),
  new SlashCommandOption(
    'Heading 3',
    Heading3Icon,
    'Text',
    (editor) => {
      editor.update(() => {
        const selection = $getSelection();
        if ($isRangeSelection(selection)) {
          $setBlocksType(selection, () => $createHeadingNode('h3'));
        }
      });
    },
    (element) => $isHeadingNode(element) && element.getTag() === 'h3',
  ),
  new SlashCommandOption(
    'Bullet list',
    ListIcon,
    'List',
    (editor) => {
      editor.dispatchCommand(listCommandOf('bullet'), undefined);
    },
    (element) => $isListNode(element) && element.getListType() === 'bullet',
  ),
  new SlashCommandOption(
    'Numbered list',
    ListOrderedIcon,
    'List',
    (editor) => {
      editor.dispatchCommand(listCommandOf('number'), undefined);
    },
    (element) => $isListNode(element) && element.getListType() === 'number',
  ),
  new SlashCommandOption(
    'Checklist',
    ListChecksIcon,
    'List',
    (editor) => {
      editor.dispatchCommand(listCommandOf('check'), undefined);
    },
    (element) => $isListNode(element) && element.getListType() === 'check',
  ),
  new SlashCommandOption(
    'Table',
    TableIcon,
    'Table',
    (editor) => {
      editor.dispatchCommand(INSERT_TABLE_COMMAND, {
        columns: '3',
        rows: '3',
      });
    },
    () => false,
  ),
  new SlashCommandOption(
    'Toggle',
    ChevronRightIcon,
    'Other',
    (editor) => {
      editor.update(() => {
        const selection = $getSelection();
        if (!$isRangeSelection(selection)) return;

        const anchorNode = selection.anchor.getNode();
        if (isToggleHeader(anchorNode)) return;

        const block = resolveTopLevelBlock(anchorNode);

        const toggleNode = $createToggleNode();
        const body = $createToggleBodyNode().append($createParagraphNode());

        block.replace(toggleNode);
        toggleNode.append(block, body);
        block.selectEnd();
      });
    },
    (element) => $isToggleNode(element.getParent()),
  ),
];
