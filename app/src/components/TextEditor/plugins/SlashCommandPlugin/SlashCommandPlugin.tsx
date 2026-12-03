import { useCallback, useMemo, useState } from 'react';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import {
  LexicalTypeaheadMenuPlugin,
  useBasicTypeaheadTriggerMatch,
} from '@lexical/react/LexicalTypeaheadMenuPlugin';
import { TextNode } from 'lexical';
import { AnchoredPopup } from '../../../AnchoredPopup/AnchoredPopup';
import { PopupSurface } from '../../../PopupSurface/PopupSurface';
import { getSelectionRangeRect } from '../../helper/getSelectionRangeRect';
import { filterSlashCommandOptions } from './helper/filterSlashCommandOptions';
import { readActiveOptionKeys } from './helper/readActiveOptionKeys';
import type { SlashCommandOption } from './slashCommandOptions';
import { SlashCommandOptionList } from './components/SlashCommandOptionList/SlashCommandOptionList';

export const SlashCommandPlugin = () => {
  const [editor] = useLexicalComposerContext();
  const [query, setQuery] = useState<string | null>(null);

  const triggerFn = useBasicTypeaheadTriggerMatch('/', {
    minLength: 0,
    allowWhitespace: false,
  });

  // Consumer: LexicalTypeaheadMenuPlugin lists `onQueryChange` in the dependency array of its editor-update effect (`.claude/knowledge/lexical.md`).
  const onQueryChange = useCallback((matchingString: string | null) => {
    setQuery(matchingString);
  }, []);

  // Consumer: LexicalMenu lists `options` in the dependency array of its key-handler effect (`.claude/knowledge/lexical.md`).
  const options = useMemo(() => filterSlashCommandOptions(query), [query]);

  // Consumer: LexicalMenu lists `onSelectOption` in the dependencies of `selectOptionAndCleanUp`, which its key-handler effect lists (`.claude/knowledge/lexical.md`).
  const onSelectOption = useCallback(
    (
      option: SlashCommandOption,
      textNodeContainingQuery: TextNode | null,
      closeMenu: () => void,
    ) => {
      editor.update(() => {
        textNodeContainingQuery?.remove();
        option.onSelect(editor);
      });
      closeMenu();
    },
    [editor],
  );

  const menuRenderFn = (
    anchorElementRef: React.RefObject<HTMLElement | null>,
    {
      options: menuOptions,
      selectedIndex,
      selectOptionAndCleanUp,
      setHighlightedIndex,
    }: {
      options: SlashCommandOption[];
      selectedIndex: number | null;
      selectOptionAndCleanUp: (option: SlashCommandOption) => void;
      setHighlightedIndex: (index: number) => void;
    },
  ) => {
    if (anchorElementRef.current === null || menuOptions.length === 0) {
      return null;
    }

    const activeOptionKeys = readActiveOptionKeys(editor, menuOptions);

    const getAnchorRect = () => getSelectionRangeRect(editor);

    return (
      <AnchoredPopup getAnchorRect={getAnchorRect}>
        <PopupSurface>
          <SlashCommandOptionList
            menuOptions={menuOptions}
            selectedIndex={selectedIndex}
            activeOptionKeys={activeOptionKeys}
            selectOptionAndCleanUp={selectOptionAndCleanUp}
            setHighlightedIndex={setHighlightedIndex}
          />
        </PopupSurface>
      </AnchoredPopup>
    );
  };

  return (
    <LexicalTypeaheadMenuPlugin
      options={options}
      onQueryChange={onQueryChange}
      onSelectOption={onSelectOption}
      menuRenderFn={menuRenderFn}
      triggerFn={triggerFn}
    />
  );
};
