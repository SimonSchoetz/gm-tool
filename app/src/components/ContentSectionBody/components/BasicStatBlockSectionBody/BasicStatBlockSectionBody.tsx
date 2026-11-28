import { useState } from 'react';
import type { CSSProperties } from 'react';
import { useBaseEntityContentSections } from '@/data-access-layer';
import { useSyncedInputValue } from '@/hooks/useSyncedInputValue';
import { Input } from '@/components/Input/Input';
import { TEXT_EDITOR_GUTTER_WIDTH, TextEditor } from '@/components/TextEditor';
import { FCProps } from '@/types/fcProps.type';
import { cn } from '@/util/className';
import {
  BASIC_STAT_BLOCK_HP_LABEL,
  parseBasicStatBlockContent,
  patchBasicStatBlockContent,
} from '@domain';
import { CONTENT_SECTION_EDITOR_PLACEHOLDER } from '../../ContentSectionBody.constants';
import type { SectionBodyProps } from '../../types';
import { readSaveableWholeNumber } from '../../helper/readSaveableWholeNumber';
import { buildSectionTextEditorId } from '../../helper/buildSectionTextEditorId';
import { formatSavedHpText } from './helper/formatSavedHpText';
import './BasicStatBlockSectionBody.css';

type Props = SectionBodyProps;

export const BasicStatBlockSectionBody: FCProps<Props> = ({
  section,
  baseEntityId,
  readOnly,
}) => {
  // HP and text both rewrite the whole `content`, so every write composes against the cached section through `updateSectionContent`, never against the rendered `section`, which lags a cache write by a task — an HP edit would otherwise be overwritten by the editor's next save.
  const { updateSectionContent } = useBaseEntityContentSections(baseEntityId);
  const content = parseBasicStatBlockContent(section.content);
  const savedHp = content.basicStatBlock.hp;
  const savedHpText = formatSavedHpText(savedHp);

  const {
    value: hpText,
    setValue: setHpText,
    focusProps,
  } = useSyncedInputValue(savedHpText);
  const [hpInputRevision, setHpInputRevision] = useState(0);

  const textEditorId = buildSectionTextEditorId(
    'basic-stat-block',
    section.id,
    readOnly,
  );

  const onHpChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setHpText(event.currentTarget.value);
    // Saves and reverts go through `readSaveableWholeNumber`, never `parseWholeNumberInput(value)` alone: a number input holding text it cannot convert (`1.` while typing `1.5`, a lone `-`) reports `value` as `''`, and reading that as a cleared field would save an empty HP.
    const hpInput = readSaveableWholeNumber(event.currentTarget);
    if (!hpInput.valid) return;
    const { value: hp } = hpInput;
    updateSectionContent(section.id, (current) =>
      patchBasicStatBlockContent(current, { hp }),
    );
  };

  const onHpBlur = (event: React.FocusEvent<HTMLInputElement>) => {
    focusProps.onBlur();
    if (readSaveableWholeNumber(event.currentTarget).valid) return;
    setHpText(savedHpText);
    setHpInputRevision((revision) => revision + 1);
  };

  const onTextEditorChange = (textEditor: string) => {
    updateSectionContent(section.id, (current) =>
      patchBasicStatBlockContent(current, { textEditor }),
    );
  };

  return (
    <div
      className='basic-stat-block-section-body'
      style={
        {
          '--basic-stat-block-section-body-gutter-width':
            TEXT_EDITOR_GUTTER_WIDTH,
        } as CSSProperties
      }
    >
      <label
        className={cn(
          'basic-stat-block-section-body-hp',
          !readOnly && 'basic-stat-block-section-body-hp--editable',
        )}
      >
        <span className='label'>{BASIC_STAT_BLOCK_HP_LABEL}</span>
        <Input
          className='number-input'
          // Remounted on every revert: React rewrites a number input's text only when its DOM value differs from the bound value, and unconvertible text already reads `''`, so a revert to an empty HP would otherwise leave `-` or `1.` on screen.
          key={hpInputRevision}
          type='number'
          value={hpText}
          onChange={onHpChange}
          onFocus={focusProps.onFocus}
          onBlur={onHpBlur}
          readOnly={readOnly}
        />
      </label>
      <TextEditor
        textEditorId={textEditorId}
        value={content.textEditor}
        placeholder={CONTENT_SECTION_EDITOR_PLACEHOLDER}
        readOnly={readOnly}
        // Passed only when editable: OnChangePlugin mounts whenever onChange is passed and fires on selection-only updates, and CheckListClickPlugin toggles checklist items in a read-only editor too, so a passed onChange would save a popup checkbox tick.
        {...(!readOnly && { onChange: onTextEditorChange })}
      />
    </div>
  );
};
