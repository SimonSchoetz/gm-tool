import {
  DecoratorNode,
  DOMConversionMap,
  DOMConversionOutput,
  DOMExportOutput,
  LexicalNode,
  NodeKey,
  SerializedLexicalNode,
  TextFormatType,
} from 'lexical';
import { JSX } from 'react';
import { MentionBadge } from '../components/MentionBadge';

type SerializedMentionNode = SerializedLexicalNode & {
  entityId: string;
  entityType: string;
  displayName: string;
  adventureId?: string;
  mentionFormats?: TextFormatType[];
};

// The attributes that carry a mention's identity on a DOM element.
const MENTION_ATTRIBUTES = {
  entityId: 'data-lexical-mention-entity-id',
  entityType: 'data-lexical-mention-entity-type',
  displayName: 'data-lexical-mention-display-name',
  adventureId: 'data-lexical-mention-adventure-id',
  formats: 'data-lexical-mention-formats',
} as const;

const convertMentionElement = (
  domNode: HTMLElement,
): DOMConversionOutput | null => {
  const entityId = domNode.getAttribute(MENTION_ATTRIBUTES.entityId);
  const entityType = domNode.getAttribute(MENTION_ATTRIBUTES.entityType);
  if (!entityId || !entityType) return null;

  const adventureId = domNode.getAttribute(MENTION_ATTRIBUTES.adventureId);
  // A span can carry its attributes and only part of the badge's name, as a range clone ending inside the name does, so the text is the name only for a span without the attribute.
  const displayName =
    domNode.getAttribute(MENTION_ATTRIBUTES.displayName) ??
    domNode.textContent.replace(/^@/, '');
  const formatsAttr = domNode.getAttribute(MENTION_ATTRIBUTES.formats);
  const mentionFormats = (
    formatsAttr ? formatsAttr.split(',') : []
  ) as TextFormatType[];

  return {
    node: new MentionNode(
      entityId,
      entityType,
      displayName,
      adventureId,
      mentionFormats,
    ),
  };
};

// Writes the attributes `convertMentionElement` reads. The rendered span needs them as much as the exported one: when a selection reaches outside the editor, the browser copies the rendered span itself, and one without them pastes as plain text.
const writeMentionAttributes = (element: HTMLElement, node: MentionNode) => {
  const attributes: [string, string | null][] = [
    [MENTION_ATTRIBUTES.entityId, node.__entityId],
    [MENTION_ATTRIBUTES.entityType, node.__entityType],
    [MENTION_ATTRIBUTES.displayName, node.__displayName],
    [MENTION_ATTRIBUTES.adventureId, node.__adventureId],
    [
      MENTION_ATTRIBUTES.formats,
      node.__mentionFormats.length > 0 ? node.__mentionFormats.join(',') : null,
    ],
  ];
  for (const [name, value] of attributes) {
    if (value === null) {
      element.removeAttribute(name);
    } else {
      element.setAttribute(name, value);
    }
  }
};

export class MentionNode extends DecoratorNode<JSX.Element> {
  __entityId: string;
  __entityType: string;
  __displayName: string;
  __adventureId: string | null;
  __mentionFormats: TextFormatType[];

  constructor(
    entityId: string,
    entityType: string,
    displayName: string,
    adventureId?: string | null,
    mentionFormats: TextFormatType[] = [],
    key?: NodeKey,
  ) {
    super(key);
    this.__entityId = entityId;
    this.__entityType = entityType;
    this.__displayName = displayName;
    this.__adventureId = adventureId ?? null;
    this.__mentionFormats = mentionFormats;
  }

  static getType(): string {
    return 'mention';
  }

  static clone(node: MentionNode): MentionNode {
    return new MentionNode(
      node.__entityId,
      node.__entityType,
      node.__displayName,
      node.__adventureId,
      node.__mentionFormats,
      node.__key,
    );
  }

  static importJSON(json: SerializedMentionNode): MentionNode {
    return new MentionNode(
      json.entityId,
      json.entityType,
      json.displayName,
      json.adventureId ?? null,
      json.mentionFormats ?? [],
    );
  }

  createDOM(): HTMLElement {
    const element = document.createElement('span');
    writeMentionAttributes(element, this);
    return element;
  }

  updateDOM(_prevNode: unknown, dom: HTMLElement): boolean {
    writeMentionAttributes(dom, this);
    return false;
  }

  isInline(): boolean {
    return true;
  }

  getTextContent(): string {
    return `@${this.__displayName}`;
  }

  exportJSON(): SerializedMentionNode {
    const json: SerializedMentionNode = {
      ...super.exportJSON(),
      entityId: this.__entityId,
      entityType: this.__entityType,
      displayName: this.__displayName,
    };
    if (this.__adventureId !== null) {
      json.adventureId = this.__adventureId;
    }
    if (this.__mentionFormats.length > 0) {
      json.mentionFormats = this.__mentionFormats;
    }
    return json;
  }

  getMentionFormats(): readonly TextFormatType[] {
    return this.__mentionFormats;
  }

  toggleMentionFormat(format: TextFormatType): this {
    const self = this.getWritable();
    self.__mentionFormats = self.__mentionFormats.includes(format)
      ? self.__mentionFormats.filter((f) => f !== format)
      : [...self.__mentionFormats, format];
    return self;
  }

  setDisplayName(displayName: string): this {
    const self = this.getWritable();
    self.__displayName = displayName;
    return self;
  }

  decorate(): JSX.Element {
    return (
      <MentionBadge
        entityId={this.__entityId}
        entityType={this.__entityType}
        displayName={this.__displayName}
        adventureId={this.__adventureId}
        format={this.__mentionFormats}
      />
    );
  }

  exportDOM(): DOMExportOutput {
    const element = document.createElement('span');
    writeMentionAttributes(element, this);
    element.textContent = this.getTextContent();
    return { element };
  }

  static importDOM(): DOMConversionMap | null {
    return {
      span: (domNode: HTMLElement) => {
        if (!domNode.hasAttribute(MENTION_ATTRIBUTES.entityId)) {
          return null;
        }
        return {
          conversion: convertMentionElement,
          priority: 1,
        };
      },
    };
  }
}

export const $isMentionNode = (
  node: LexicalNode | null | undefined,
): node is MentionNode => node instanceof MentionNode;
