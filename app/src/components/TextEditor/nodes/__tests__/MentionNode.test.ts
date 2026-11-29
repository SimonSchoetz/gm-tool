import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  $createParagraphNode,
  $getRoot,
  $isElementNode,
  createEditor,
  PASTE_COMMAND,
} from 'lexical';
import { registerRichText } from '@lexical/rich-text';
import type {
  LexicalEditor,
  SerializedElementNode,
  SerializedLexicalNode,
} from 'lexical';
import {
  pasteEvent,
  stubClipboardEvents,
} from '../../__tests__/support/clipboardPaste';
import { throwOnError } from '../../plugins/__tests__/support/editorBlockFixtures';
import { $isMentionNode, MentionNode } from '../MentionNode';

const createMentionEditor = () =>
  createEditor({ nodes: [MentionNode], onError: throwOnError });

// Puts the mentions built by `build` into one paragraph of the editor.
const appendMentions = (editor: LexicalEditor, build: () => MentionNode[]) => {
  editor.update(
    () => {
      const paragraph = $createParagraphNode();
      paragraph.append(...build());
      $getRoot().append(paragraph);
    },
    { discrete: true },
  );
};

const serializedParagraphOf = (
  editor: LexicalEditor,
): SerializedLexicalNode[] => {
  const [paragraph] = editor.getEditorState().toJSON().root
    .children as SerializedElementNode[];
  return paragraph.children;
};

// The serialized form of the mentions built by `build`, as the editor state stored in the database holds them.
const serializedMentions = (
  build: () => MentionNode[],
): SerializedLexicalNode[] => {
  const editor = createMentionEditor();
  appendMentions(editor, build);
  return serializedParagraphOf(editor);
};

// An editor with a root element, so Lexical itself creates and updates each mention's span as it does in the text editor. The badge React draws inside a span is not mounted.
const renderMentions = (build: () => MentionNode[]) => {
  const editor = createMentionEditor();
  const rootElement = document.createElement('div');
  editor.setRootElement(rootElement);
  appendMentions(editor, build);
  const spans = () =>
    Array.from(rootElement.querySelectorAll<HTMLElement>('p > span'));
  return { editor, spans };
};

const renderedSpan = (build: () => MentionNode): HTMLElement => {
  const [span] = renderMentions(() => [build()]).spans();
  return span;
};

const mentionAttributes = (element: Element) =>
  Object.fromEntries(
    Array.from(element.attributes)
      .filter(({ name }) => name.startsWith('data-lexical-mention-'))
      .map(({ name, value }) => [name, value]),
  );

// The mention a paste builds from the span, through the conversion `importDOM` offers for it, in its serialized form.
const importedMention = (span: HTMLElement): SerializedLexicalNode => {
  const conversion = MentionNode.importDOM()?.span(span) ?? null;
  if (conversion === null) {
    throw new Error('The span was not taken for a mention');
  }
  const [mention] = serializedMentions(() => {
    const node = conversion.conversion(span)?.node ?? null;
    if (node === null || Array.isArray(node) || !$isMentionNode(node)) {
      throw new Error('The conversion built no mention');
    }
    return [node];
  });
  return mention;
};

const boldItalicMara = () =>
  new MentionNode('npc-1', 'npcs', 'Mara', 'adventure-1', ['bold', 'italic']);

describe('MentionNode', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('serializes a mention with its type, version, entity and display name, and its adventure and formats only where it has them', () => {
    const mentions = serializedMentions(() => [
      new MentionNode('npc-1', 'npc', 'Mara', 'adventure-1', ['bold']),
      new MentionNode('session-1', 'session', 'Session 1'),
    ]);

    expect(mentions).toEqual([
      {
        type: 'mention',
        version: 1,
        entityId: 'npc-1',
        entityType: 'npc',
        displayName: 'Mara',
        adventureId: 'adventure-1',
        mentionFormats: ['bold'],
      },
      {
        type: 'mention',
        version: 1,
        entityId: 'session-1',
        entityType: 'session',
        displayName: 'Session 1',
      },
    ]);
  });

  it('renders each mention with the attributes a paste reads it back from, with an adventure and formats only where it has them', () => {
    const { spans } = renderMentions(() => [
      boldItalicMara(),
      new MentionNode('session-1', 'sessions', 'Session 1'),
    ]);

    expect(spans().map(mentionAttributes)).toEqual([
      {
        'data-lexical-mention-entity-id': 'npc-1',
        'data-lexical-mention-entity-type': 'npcs',
        'data-lexical-mention-display-name': 'Mara',
        'data-lexical-mention-adventure-id': 'adventure-1',
        'data-lexical-mention-formats': 'bold,italic',
      },
      {
        'data-lexical-mention-entity-id': 'session-1',
        'data-lexical-mention-entity-type': 'sessions',
        'data-lexical-mention-display-name': 'Session 1',
      },
    ]);
  });

  it('keeps the rendered formats in step with a toggled format, dropping the attribute with the last one', () => {
    const { editor, spans } = renderMentions(() => [
      new MentionNode('npc-1', 'npcs', 'Mara'),
    ]);
    const toggleBold = () => {
      editor.update(
        () => {
          const paragraph = $getRoot().getFirstChildOrThrow();
          const mention = $isElementNode(paragraph)
            ? paragraph.getFirstChild()
            : null;
          if (!$isMentionNode(mention)) throw new Error('No mention');
          mention.toggleMentionFormat('bold');
        },
        { discrete: true },
      );
    };

    const [span] = spans();

    toggleBold();

    expect(spans()[0].getAttribute('data-lexical-mention-formats')).toBe(
      'bold',
    );

    toggleBold();

    expect(spans()[0].hasAttribute('data-lexical-mention-formats')).toBe(false);
    // The badge React draws lives inside the span, so an update must not replace it.
    expect(spans()[0]).toBe(span);
  });

  it('exports a mention as a span with the attributes of the rendered one and its @name as text', () => {
    const exported: unknown[] = [];
    serializedMentions(() => {
      const mention = boldItalicMara();
      exported.push(mention.exportDOM().element);
      return [mention];
    });
    const span = exported[0] as HTMLElement;

    expect(mentionAttributes(span)).toEqual(
      mentionAttributes(renderedSpan(boldItalicMara)),
    );
    expect(span.textContent).toBe('@Mara');
  });

  it('reads a rendered mention back with the same entity, adventure, name and formats', () => {
    const span = renderedSpan(boldItalicMara);
    span.textContent = 'Mara';

    expect(importedMention(span)).toEqual({
      type: 'mention',
      version: 1,
      entityId: 'npc-1',
      entityType: 'npcs',
      displayName: 'Mara',
      adventureId: 'adventure-1',
      mentionFormats: ['bold', 'italic'],
    });
  });

  it("is pasted as one mention from its rendered span's HTML, through the editor's own paste, the badge inside adding no text", async () => {
    stubClipboardEvents();
    const span = renderedSpan(boldItalicMara);
    // Stands for the badge React draws inside the span. The inline styles give the editor's own conversion of a styled span something to claim, on the mention's span and inside it.
    span.innerHTML = '<span style="font-weight: 700">Mara</span>';
    span.setAttribute('style', 'font-weight: 700');
    const editor = createMentionEditor();
    registerRichText(editor);
    editor.update(
      () => {
        const paragraph = $createParagraphNode();
        $getRoot().append(paragraph);
        paragraph.select();
      },
      { discrete: true },
    );

    editor.dispatchCommand(
      PASTE_COMMAND,
      pasteEvent({ 'text/html': span.outerHTML }) as ClipboardEvent,
    );
    await Promise.resolve();

    expect(serializedParagraphOf(editor)).toEqual([
      {
        type: 'mention',
        version: 1,
        entityId: 'npc-1',
        entityType: 'npcs',
        displayName: 'Mara',
        adventureId: 'adventure-1',
        mentionFormats: ['bold', 'italic'],
      },
    ]);
  });

  it('reads the whole stored name from a span that holds only part of it', () => {
    const span = renderedSpan(
      () => new MentionNode('foe-1', 'foes', 'Goblin King'),
    );
    span.textContent = 'Gob';

    expect(importedMention(span)).toMatchObject({
      displayName: 'Goblin King',
    });
  });

  it('keeps an empty stored name, whatever text the span holds', () => {
    const span = renderedSpan(() => new MentionNode('npc-1', 'npcs', ''));
    span.textContent = 'Mara';

    expect(importedMention(span)).toMatchObject({ displayName: '' });
  });

  it('builds no mention from a span that carries no entity type', () => {
    const span = renderedSpan(boldItalicMara);
    span.removeAttribute('data-lexical-mention-entity-type');

    expect(MentionNode.importDOM()?.span(span)?.conversion(span)).toBeNull();
  });

  it('takes the name from the text, without its @, of a span that carries no name attribute', () => {
    const span = document.createElement('span');
    span.setAttribute('data-lexical-mention-entity-id', 'npc-1');
    span.setAttribute('data-lexical-mention-entity-type', 'npcs');
    span.textContent = '@Mara';

    expect(importedMention(span)).toMatchObject({ displayName: 'Mara' });
  });
});
