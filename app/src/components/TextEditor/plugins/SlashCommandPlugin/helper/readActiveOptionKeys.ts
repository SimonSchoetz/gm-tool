import { $getSelection, $isRangeSelection, type LexicalEditor } from 'lexical';
import { resolveHoldingBlock } from '../../../helper/resolveHoldingBlock';
import type { SlashCommandOption } from '../slashCommandOptions';

// The keys of the options that are active for the block the selection's anchor stands in; none without a range selection.
export const readActiveOptionKeys = (
  editor: LexicalEditor,
  options: readonly SlashCommandOption[],
): Set<string> =>
  editor.getEditorState().read(() => {
    const selection = $getSelection();
    if (!$isRangeSelection(selection)) return new Set<string>();
    const element = resolveHoldingBlock(selection.anchor.getNode());
    return new Set(
      options
        .filter((option) => option.isActive(element))
        .map((option) => option.key),
    );
  });
