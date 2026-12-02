import { useState, type CSSProperties } from 'react';
import { FCProps } from '@/types/fcProps.type';
import { HtmlProps } from '@/types/htmlProps.type';
import './TextEditor.css';

import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary';
import { HeadingNode } from '@lexical/rich-text';
import { ListNode, ListItemNode } from '@lexical/list';
import { MentionNode } from './nodes/MentionNode';
import { ToggleNode } from './nodes/ToggleNode';
import { ToggleBodyNode } from './nodes/ToggleBodyNode';
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin';
import { OnChangePlugin } from '@lexical/react/LexicalOnChangePlugin';
import { ListPlugin } from '@lexical/react/LexicalListPlugin';
import { CheckListPlugin } from '@lexical/react/LexicalCheckListPlugin';
import { TabIndentationPlugin } from '@lexical/react/LexicalTabIndentationPlugin';
import { MarkdownShortcutPlugin } from '@lexical/react/LexicalMarkdownShortcutPlugin';
import { LinkPlugin } from '@lexical/react/LexicalLinkPlugin';
import { LinkNode } from '@lexical/link';
import { TableNode, TableRowNode, TableCellNode } from '@lexical/table';
import { TablePlugin } from '@lexical/react/LexicalTablePlugin';
import { FloatingToolbar } from './components/FloatingToolbar';
import { BlockDragHandlePlugin } from './plugins/BlockDragHandlePlugin';
import { MentionTypeaheadPlugin } from './plugins/MentionTypeaheadPlugin';
import { CheckListClickPlugin } from './plugins/CheckListClickPlugin';
import { ListItemTypePlugin } from './plugins/ListItemTypePlugin';
import { EmbeddedLinkPlugin } from './plugins/EmbeddedLinkPlugin/EmbeddedLinkPlugin';
import { EmptyNodeHintPlugin } from './plugins/EmptyNodeHintPlugin/EmptyNodeHintPlugin';
import { ExternalValueSyncPlugin } from './plugins/ExternalValueSyncPlugin/ExternalValueSyncPlugin';
import { SendOnEnterPlugin } from './plugins/SendOnEnterPlugin/SendOnEnterPlugin';
import { ScrollPaddingCaretPlugin } from './plugins/ScrollPaddingCaretPlugin';
import { MentionFormatPlugin } from './plugins/MentionFormatPlugin/MentionFormatPlugin';
import { SlashCommandPlugin } from './plugins/SlashCommandPlugin';
import { TableCellBackgroundGuardPlugin } from './plugins/TableCellBackgroundGuardPlugin/TableCellBackgroundGuardPlugin';
import { TableEdgeHandlePlugin } from './plugins/TableEdgeHandlePlugin';
import { ToggleGutterPlugin } from './plugins/ToggleGutterPlugin/ToggleGutterPlugin';
import { ToggleHeaderGuardPlugin } from './plugins/ToggleHeaderGuardPlugin';
import { ToggleKeyboardPlugin } from './plugins/ToggleKeyboardPlugin';
import { TogglePastePlugin } from './plugins/TogglePastePlugin';
import { EditorState, LexicalEditor } from 'lexical';
import { parseSafeEditorState } from './helper/parseSafeEditorState';
import { serializeEditorState } from './helper/serializeEditorState';
import {
  EXTERNAL_SYNC_TAG,
  TEXT_EDITOR_GUTTER_WIDTH,
} from './TextEditor.constants';
import { textEditorTheme } from './textEditorTheme';
import { getMarkdownTransformers } from './helper/getMarkdownTransformers';
import { cn } from '@/util/className';
import { useTypingAttributes } from '@/hooks/useTypingAttributes';

type Props = {
  value: string;
  textEditorId: string;
  placeholder?: string;
  readOnly?: boolean;
  onChange?: (value: string) => void;
  // 'message' is the one-line composer form of the editor: Enter sends through onSubmit, and the toolbar, slash commands, lists, headings, tables and toggles are left out.
  variant?: 'document' | 'message';
  // Resolves true when the message was recorded, false when the write was refused and the text must stay.
  onSubmit?: (value: string) => Promise<boolean>;
  className?: HtmlProps<'div'>['className'];
};

export const TextEditor: FCProps<Props> = ({
  value,
  textEditorId,
  onChange,
  placeholder = 'Description...',
  readOnly = false,
  variant = 'document',
  onSubmit,
  className,
}) => {
  const isDocument = variant === 'document';
  const [anchorElem, setAnchorElem] = useState<HTMLDivElement | null>(null);
  const typingAttributes = useTypingAttributes();
  const initialConfig = {
    namespace: textEditorId,
    theme: textEditorTheme,
    onError: (err: Error) => {
      console.error('Lexical error:', err);
    },
    nodes: [
      HeadingNode,
      ListNode,
      ListItemNode,
      MentionNode,
      LinkNode,
      TableNode,
      TableRowNode,
      TableCellNode,
      ToggleNode,
      ToggleBodyNode,
    ],
    editorState: value ? parseSafeEditorState(value) : null,
    editable: !readOnly,
  };

  const handleChange = (
    editorState: EditorState,
    _editor: LexicalEditor,
    tags: Set<string>,
  ) => {
    // Skip changes the sync plugin applied — re-emitting them would save a peer's value back out and echo it to that device.
    if (tags.has(EXTERNAL_SYNC_TAG)) return;
    if (onChange) {
      onChange(serializeEditorState(editorState));
    }
  };

  const markdownTransformers = getMarkdownTransformers(isDocument);

  return (
    <div
      className={cn('text-editor-container', className)}
      style={
        {
          '--text-editor-gutter-width':
            readOnly || !isDocument ? '0' : TEXT_EDITOR_GUTTER_WIDTH,
        } as CSSProperties
      }
    >
      {/* key={textEditorId} forces a full remount when the caller renders a different entity's field at the same call site (e.g. TanStack Router reusing a screen component across /foe/$foeId param changes) — without it, ExternalValueSyncPlugin's focus-skip guard (correctly there to protect active typing during a same-entity peer sync) can also skip adopting the new entity's value, since a click on an in-text mention link doesn't necessarily blur the contentEditable, leaving the previous entity's content in place and then saving it over the newly-navigated entity on the next selection-driven change. */}
      {/* eslint-disable-next-line @typescript-eslint/no-deprecated -- LexicalExtensionComposer takes only extension, children and contentEditable, has no initialConfig, and re-creates the editor (losing all state) unless its extension argument is stable; the initialConfig below carries the per-instance namespace, editorState and editable, so moving to it would mean re-expressing those through defineExtension and abandoning the deliberate key={textEditorId} remount described above. */}
      <LexicalComposer key={textEditorId} initialConfig={initialConfig}>
        <div className='text-editor' ref={setAnchorElem}>
          <RichTextPlugin
            contentEditable={
              <ContentEditable
                className='editor-content'
                {...typingAttributes}
              />
            }
            placeholder={
              <div className='placeholder'>
                {!readOnly ? placeholder : null}
              </div>
            }
            ErrorBoundary={LexicalErrorBoundary}
          />

          <HistoryPlugin />
          {isDocument && <ListPlugin />}
          {isDocument && <CheckListPlugin />}
          {isDocument && !readOnly && <ListItemTypePlugin />}
          {/* hasCellMerge disabled — insert/delete/move operations assume a regular cell grid */}
          {isDocument && <TablePlugin hasCellMerge={false} />}
          {isDocument && <TableCellBackgroundGuardPlugin />}
          {isDocument && <TabIndentationPlugin />}
          {isDocument && <LinkPlugin />}
          {isDocument && <EmbeddedLinkPlugin />}
          <MarkdownShortcutPlugin transformers={markdownTransformers} />

          {onChange && <OnChangePlugin onChange={handleChange} />}
          <ExternalValueSyncPlugin value={value} />
          {isDocument && <ToggleGutterPlugin />}
          {isDocument && !readOnly && <FloatingToolbar />}
          {!readOnly && <MentionTypeaheadPlugin />}
          {isDocument && !readOnly && <SlashCommandPlugin />}
          {isDocument && !readOnly && <TableEdgeHandlePlugin />}
          {isDocument && !readOnly && anchorElem && (
            <BlockDragHandlePlugin anchorElem={anchorElem} />
          )}
          {!readOnly && <MentionFormatPlugin />}
          {!readOnly && <ScrollPaddingCaretPlugin />}
          {isDocument && !readOnly && <EmptyNodeHintPlugin />}
          {isDocument && !readOnly && <ToggleKeyboardPlugin />}
          {isDocument && !readOnly && <ToggleHeaderGuardPlugin />}
          {isDocument && !readOnly && <TogglePastePlugin />}
          {isDocument && <CheckListClickPlugin />}
          {!isDocument && !readOnly && onSubmit && (
            <SendOnEnterPlugin onSubmit={onSubmit} />
          )}
        </div>
      </LexicalComposer>
    </div>
  );
};
