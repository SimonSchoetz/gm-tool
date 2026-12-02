# Lexical

## `LexicalTypeaheadMenuPlugin`, `MenuOption`, `useBasicTypeaheadTriggerMatch` are exported from `@lexical/react/LexicalTypeaheadMenuPlugin`

**Verified at:** @lexical/react 0.46.0
**Citation:** [spec-writer_1: app/node_modules/@lexical/react/dist/LexicalTypeaheadMenuPlugin.d.ts:40-73]

`useBasicTypeaheadTriggerMatch(trigger: string, { minLength?, maxLength?, punctuation?, allowWhitespace? }): TriggerFn` — `allowWhitespace` is present at this version. `onSelectOption` has signature `(option: TOption, textNodeContainingQuery: TextNode | null, closeMenu: () => void, matchingString: string) => void`; a consumer may omit trailing parameters it does not use (standard TS function-type contravariance) — `MentionTypeaheadPlugin.tsx` and the new `SlashCommandPlugin.tsx` both omit `matchingString`. `MenuOption`'s constructor is `constructor(key: string)`, and the base class already declares `icon?: JSX.Element` and `title?: JSX.Element | string` as public fields — a subclass field named `icon` typed as a component reference (e.g. `LucideIcon`) is not assignable to `JSX.Element` and is a TS compile error; subclasses needing an icon-component reference must use a different field name.

## `LexicalEditor.setRootElement(nextRootElement)` wipes the previous root element's DOM children via `textContent = ''` before firing `registerRootListener` callbacks — a React portal targeting the root element cannot react in time to unmount itself first

**Verified at:** lexical 0.46.0
**Citation:** [implement_1: app/node_modules/lexical/dist/Lexical.dev.mjs:14495-14552 — `setRootElement` calls `resetEditor(this, prevRootElement, nextRootElement, ...)` at line 14501, then `triggerListeners('root', ...)` at line 14550 (after); :13820-13859 — `resetEditor` sets `prevRootElement.textContent = ''` at line 13845, unconditionally and synchronously, before any root listener has run; app/node_modules/@lexical/react/dist/LexicalContentEditable.dev.mjs:82-90 — `ContentEditable`'s DOM `ref` callback calls `editor.setRootElement(null)` on unmount, meaning the wipe happens as part of React's ref-cleanup step]

Any consumer plugin that renders a `createPortal(..., anchorElem)` where `anchorElem` is `editor.getRootElement()` (e.g. `DraggableBlockPlugin_EXPERIMENTAL` — see the entry below) has its portaled DOM nodes forcibly removed by this `textContent = ''` wipe on unmount, with no opportunity to unmount the portal first via `registerRootListener` — by the time that listener fires, the wipe has already happened. The plugin's own portaled nodes are then already absent from the DOM by the time React's own deletion-effects pass reaches the portal fiber and calls `removeChild` on the node it still believes is present, throwing `NotFoundError: Failed to execute 'removeChild' on 'Node': The node to be removed is not a child of this node.` The only lever available to a consumer is deletion-traversal order — see `.claude/knowledge/react.md` — "`recursivelyTraverseDeletionEffects` deletes sibling subtrees left-to-right in render order...". A component that portals into `anchorElem` must be rendered before (never after) the component owning `ContentEditable` in the same JSX tree, so its own subtree — and therefore its portal's `removeChild` calls — is deleted before `ContentEditable`'s ref cleanup fires the wipe.

## `TableNode`, `TableRowNode`, `TableCellNode` and `INSERT_TABLE_COMMAND` are exported from `@lexical/table`, and `TablePlugin` from `@lexical/react/LexicalTablePlugin`

**Verified at:** @lexical/table 0.46.0 / @lexical/react 0.46.0 — 2026-09-19
**Citation:** [head-of-instructions_5: app/node_modules/@lexical/table/dist/index.d.ts:9,11,14,19 — `TableCellNode`, `INSERT_TABLE_COMMAND`, `TableNode`, `TableRowNode` exported; app/node_modules/@lexical/table/dist/LexicalTableCommands.d.ts:9-18 — `InsertTableCommandPayload = Readonly<{ columns: string; rows: string; includeHeaders?: InsertTableCommandPayloadHeaders }>` with `InsertTableCommandPayloadHeaders = Readonly<{ rows: boolean; columns: boolean }> | boolean`; app/node_modules/@lexical/react/dist/LexicalTablePlugin.d.ts:12-46 — `TablePluginProps` has only optional members, `TablePlugin` exported]

`INSERT_TABLE_COMMAND`'s payload is `{ columns: string; rows: string; includeHeaders?: boolean | { rows: boolean; columns: boolean } }`. `TablePlugin` has no required props; its optional props and their defaults are in the entry below headed "`TablePlugin` accepts `hasCellMerge` (default `true`) and other optional props".

## `INSERT_TABLE_COMMAND` is handled only while `TablePlugin` is mounted, and `TableNode`, `TableRowNode` and `TableCellNode` must all be registered in the editor's `nodes` array before table nodes are created

**Verified at:** @lexical/table 0.46.0 / @lexical/react 0.46.0 / lexical 0.46.0 — 2026-09-19
**Citation:** [head-of-instructions_6: app/node_modules/@lexical/table/dist/LexicalTable.dev.mjs:4436-4445 — `registerTablePlugin` reports (development build) `TablePlugin: TableNode is not registered on editor` when `!editor.hasNodes([TableNode])` and registers `editor.registerCommand(INSERT_TABLE_COMMAND, payload => $insertTable(...), COMMAND_PRIORITY_EDITOR)`; grep INSERT_TABLE_COMMAND in that file — the only `registerCommand` on it is :4445; app/node_modules/@lexical/react/dist/LexicalTablePlugin.dev.mjs:57 — `TablePlugin` calls `registerTablePlugin(editor, …)` in a `useEffect`; app/node_modules/@lexical/table/dist/LexicalTable.dev.mjs:341-343,464-466,4176-4178 — `$createTableCellNode`, `$createTableRowNode`, `$createTableNode` each return `$applyNodeReplacement(new …)`; app/node_modules/lexical/dist/Lexical.dev.mjs:16077-16083 — `$applyNodeReplacement` reports (development build) that the node "must be registered to the editor … via the "nodes" array in the editor config"]

`TablePlugin` runs `registerTablePlugin` on mount, and that call is the only place `@lexical/table` registers a handler for `INSERT_TABLE_COMMAND`, so with no `TablePlugin` mounted the command has no handler from this package. `registerTablePlugin` reports `TablePlugin: TableNode is not registered on editor` in development builds when `TableNode` is missing from the editor's `nodes` array. `$createTableNode`, `$createTableRowNode` and `$createTableCellNode` each go through `$applyNodeReplacement`, which reports in development builds that the node class must be registered via the `nodes` array — so `TableRowNode` and `TableCellNode` need registering as well.

## Nested/reentrant `editor.update()` and `editor.dispatchCommand()` calls made from inside an active update are queued, not dropped

**Verified at:** lexical 0.46.0
**Citation:** [spec-writer_3: app/node_modules/lexical/src/LexicalUpdates.ts:1288-1298 (`updateEditor` pushes to `editor._updates` when `editor._updating` is true, rather than running immediately) and app/node_modules/lexical/src/LexicalUtils.ts:1519-1525 (`dispatchCommand` → `triggerCommandListeners`); cross-checked against facebook/lexical's shipped `lexical-playground/src/plugins/ComponentPickerPlugin/index.tsx` (WebFetch), whose heading options call `editor.update()` from inside the outer `onSelectOption`'s `editor.update()`, and whose list options call `editor.dispatchCommand()` the same way]

Calling `editor.update()` or `editor.dispatchCommand()` from inside another editor.update() callback for the same editor does not run synchronously in place — it is queued (`editor._updates`) and flushed by `$triggerEnqueuedUpdates`, still within the same synchronous flush cycle before control returns to the caller. This is the verified basis for a typeahead `onSelectOption` calling `option.onSelect(editor)` — where `onSelect` itself calls `editor.update()` or `editor.dispatchCommand()` — from inside `onSelectOption`'s own outer `editor.update()` call.

## `useMenuAnchorRef`'s internal anchor `containerDiv` has a self-triggered one-hop vertical position jump on first open

**Verified at:** @lexical/react 0.46.0
**Citation:** [spec-writer_4: app/node_modules/@lexical/react/src/shared/LexicalMenu.tsx:664-725 (`positionMenu`), :211-281 (`useDynamicPositioning`), :756-761 (wiring: `useDynamicPositioning(resolution, anchorElementRef.current, positionMenu, onVisibilityChange)`)]

Every `LexicalTypeaheadMenuPlugin` instance (`MentionTypeaheadPlugin`, `SlashCommandPlugin`, or any future consumer) creates its own hidden `containerDiv` anchor element via `useMenuAnchorRef`. `positionMenu()` computes `containerDiv.style.top = top + anchorHeight + 3 + ...` where `anchorHeight = anchorElementRef.current.offsetHeight` — the container's own previously-applied height, not a stable value — and in the same call sets `containerDiv.style.height` to the caret line's height (e.g. 27px). `useDynamicPositioning` attaches a `ResizeObserver` watching that same `containerDiv`, so the height mutation from pass 1 (offsetHeight 0 → 27) fires the observer, triggering a second `positionMenu()` call that now reads `offsetHeight = 27` and shifts `top` down by exactly that amount before stabilizing. Net effect: the anchor rect returned by `anchorElementRef.current?.getBoundingClientRect()` visibly jumps down by one line-height (`x` unchanged, `top` increases by the anchor's own height) the first time a given typeahead plugin instance opens after mount. This is internal Lexical behavior, not a defect in any consumer's `menuRenderFn` — any component reading the anchor rect synchronously on every render (e.g. `EditorPopup`) will reproduce the jump visually. This codebase's resolution is to not read `anchorElementRef` for positioning at all: `MentionTypeaheadPlugin` and `SlashCommandPlugin`'s `getAnchorRect` instead read `window.getSelection()?.getRangeAt(0)?.getBoundingClientRect()` directly (the same technique `FloatingToolbar.tsx` already used for its own selection-based anchor), which sidesteps this containerDiv offset/jump entirely and keeps all three popup types anchored consistently to the real caret/selection geometry.

## `LexicalMenu`'s `KEY_ARROW_DOWN_COMMAND` handler never actually dispatches `SCROLL_TYPEAHEAD_OPTION_INTO_VIEW_COMMAND` in practice, despite its own precondition being met

**Verified at:** @lexical/react 0.46.0
**Citation:** [spec-writer_5: app/node_modules/@lexical/react/src/shared/LexicalMenu.tsx:467-506 (`KEY_ARROW_DOWN_COMMAND` handler, dispatches `SCROLL_TYPEAHEAD_OPTION_INTO_VIEW_COMMAND` only `if (option.ref && option.ref.current)`); empirically confirmed via a diagnostic build in this repo: a listener registered for `KEY_ARROW_DOWN_COMMAND` at `COMMAND_PRIORITY_HIGH` fires on every keypress and logs every option's `ref.current` as populated (non-null) for all 7 options; a listener registered for `SCROLL_TYPEAHEAD_OPTION_INTO_VIEW_COMMAND` (at both `COMMAND_PRIORITY_LOW` and `COMMAND_PRIORITY_NORMAL`) never fires; a diagnostic that manually calls `editor.dispatchCommand(SCROLL_TYPEAHEAD_OPTION_INTO_VIEW_COMMAND, {...})` from inside the same `KEY_ARROW_DOWN_COMMAND` handler successfully reaches the `SCROLL_TYPEAHEAD_OPTION_INTO_VIEW_COMMAND` listener every time, ruling out a reentrant-dispatch or priority-ordering explanation]

Despite `option.ref.current` being populated for every option (confirmed empirically) and the arrow-key handler visibly executing (the selection highlight updates correctly), Lexical's own dispatch of `SCROLL_TYPEAHEAD_OPTION_INTO_VIEW_COMMAND` from within that same handler never reaches any registered listener — including a handler manually registered at higher priority than Lexical's own default. The root cause could not be pinned down further via static source reading (the source condition for dispatch is provably true, and reentrant `dispatchCommand` calls are provably not blocked in this exact call stack), suggesting either a bug specific to the shipped bundle or an interaction not visible in the `.tsx` source. **Do not rely on `SCROLL_TYPEAHEAD_OPTION_INTO_VIEW_COMMAND` for scroll-into-view behavior in custom `menuRenderFn` implementations.** This codebase's resolution: extract the option list into a real React component (not the `menuRenderFn` render-prop function itself, which cannot use hooks) that receives `selectedIndex` as a prop and calls `option.ref.current.scrollIntoView({ block: 'nearest' })` via `useEffect` keyed on `selectedIndex` — the same value that already reliably drives the visual selected-item highlight. See `SlashCommandOptionList.tsx` / `MentionOptionList.tsx`.

## `DecoratorNode` has no access to Lexical's native text-format system

**Verified at:** lexical 0.46.0
**Citation:** [spec-writer_12: app/node_modules/lexical/dist/Lexical.dev.mjs:9197-9211; app/node_modules/lexical/dist/nodes/LexicalDecoratorNode.d.ts]

`RangeSelection.formatText()` — what `FORMAT_TEXT_COMMAND` dispatches to — only collects `TextNode` instances for a ranged selection and only `ElementNode` instances for its collapsed-selection fallback. A custom `DecoratorNode` subclass is neither, so it cannot receive formatting through Lexical's built-in text-format pipeline; a `DecoratorNode` needing bold/italic/underline-style state must store and toggle that state itself rather than relying on `FORMAT_TEXT_COMMAND`/`formatText()`.

## `TablePlugin` accepts `hasCellMerge` (default `true`) and other optional props

**Verified at:** @lexical/react 0.46.0
**Citation:** [spec-writer_8: app/node_modules/@lexical/react/dist/LexicalTablePlugin.d.ts:12-46]

`TablePlugin` props: `hasCellMerge?: boolean` (default `true` — merge enabled; set to `false` to force a regular grid), `hasCellBackgroundColor?: boolean` (default `true`), `hasTabHandler?: boolean` (default `true`), `hasHorizontalScroll?: boolean` (default `false`), `hasNestedTables?: boolean` (default `false`, experimental). When `hasCellMerge={false}`, all insert/delete/move table operations are safe with the `$`-prefixed utilities. Calling `<TablePlugin />` without `hasCellMerge={false}` leaves merge enabled.

## `TableObserver.$lookup()` returns `{ tableNode, tableElement }` and is `$`-prefixed

**Verified at:** @lexical/table 0.46.0
**Citation:** [spec-writer_9: app/node_modules/@lexical/table/dist/LexicalTableObserver.d.ts:124-127]

`TableObserver.$lookup(): { tableNode: TableNode; tableElement: HTMLTableElementWithWithTableSelectionState }`. Must be called inside `editor.read()` or `editor.update()` — it is a `$`-prefixed method. Obtain a `TableObserver` via `getTableObserverFromTableElement(tableElement)` (exported from `@lexical/table`), then call `observer.$lookup()`. `getTable()` (non-prefixed) returns the `TableDOMTable` and can be called outside an editor context. `TableDOMTable: { domRows: TableDOMRows; columns: number; rows: number }`. `TableDOMRows` is `((TableDOMCell | undefined)[] | undefined)[]`.

## `getDOMCellFromTarget` and `getTableObserverFromTableElement` are exported from `@lexical/table`

**Verified at:** @lexical/table 0.46.0
**Citation:** [spec-writer_10: app/node_modules/@lexical/table/dist/LexicalTableSelectionHelpers.d.ts:25-26]

`getDOMCellFromTarget(node: null | Node): TableDOMCell | null` — given any DOM node, returns the enclosing `TableDOMCell` or `null`. `TableDOMCell: { elem: HTMLElement; highlighted: boolean; hasBackgroundColor: boolean; x: number; y: number }`. `getTableObserverFromTableElement(tableElement): TableObserver | null` — reads a property stored on the DOM table element by `TablePlugin`; safe to call outside `editor.read()`.

## `TableCellNode.setHeaderStyles(state, mask?)` modifies only the bits specified by `mask`

**Verified at:** @lexical/table 0.46.0
**Citation:** [spec-writer_11: app/node_modules/@lexical/table/dist/LexicalTableCellNode.d.ts:54-62]

`setHeaderStyles(headerState: TableCellHeaderState, mask?: TableCellHeaderState): this`. When `mask` is provided, only the bits set in `mask` are modified; other bits are preserved. Example: `setHeaderStyles(TableCellHeaderStates.NO_STATUS, TableCellHeaderStates.ROW)` removes the ROW flag while preserving COLUMN. `TableCellHeaderStates: { BOTH, COLUMN, NO_STATUS, ROW }`. Also available: `hasHeaderState(state): boolean`, `toggleHeaderStyle(state): this`.

## `$findCellNode` returns the closest `TableCellNode` ancestor of a given node, or `null`

**Verified at:** @lexical/table 0.46.0
**Citation:** [spec-writer_6: app/node_modules/@lexical/table/dist/LexicalTableSelectionHelpers.d.ts:40 — `export declare function $findCellNode(node: LexicalNode): null | TableCellNode;`]

Exported from `@lexical/table`. Used to detect whether a selection anchor is inside a table cell, regardless of nesting depth within the cell (e.g., inside a paragraph within the cell). Must be called within an active editor read/update context, like all `$`-prefixed Lexical functions.

## `ListType` is a closed three-member union — a custom list type cannot be added without forking `@lexical/list`

**Verified at:** @lexical/list 0.46.0
**Citation:** [spec-writer_1: app/node_modules/@lexical/list/dist/LexicalListNode.d.ts:15 — `export type ListType = 'number' | 'bullet' | 'check';`; :40 — `setListType(type: ListType): this`; :16 — `export type ListNodeTagType = 'ul' | 'ol';`; :49-50 — `canBeEmpty(): false` and `canIndent(): false` declared as literal return types]

`ListType` admits only `'number' | 'bullet' | 'check'`, and `setListType`, `$createListNode`, and `SerializedListNode.listType` are all typed against it. `ListNode` additionally hardcodes `canBeEmpty()` and `canIndent()` to literal `false` return types (not overridable defaults) and can only render `ul`/`ol`. Any feature wanting a new list-like block must be a separate `ElementNode` subclass rather than a fourth list type.

## List keyboard behavior comes from `ElementNode` lifecycle hooks, not from list membership

**Verified at:** lexical 0.46.0, @lexical/list 0.46.0
**Citation:** [spec-writer_5: app/node_modules/lexical/dist/nodes/LexicalElementNode.d.ts:209-242 — `insertNewAfter`, `canIndent`, `collapseAtStart`, `excludeFromCopy`, `canBeEmpty`, `canInsertTextBefore`, `canInsertTextAfter`, `isInline`, `isShadowRoot`, `extractWithChild`, `canMergeWhenEmpty` all declared on `ElementNode`; S_6: app/node_modules/@lexical/list/dist/LexicalListItemNode.d.ts:46,47,61,62,63 — `ListItemNode` overrides `insertNewAfter`, `collapseAtStart`, `isParentRequired`, `createParentElementNode`, `canMergeWhenEmpty`]

`ListItemNode` obtains Enter-splitting, Backspace-collapsing, and empty-merge behavior by overriding hooks that `ElementNode` declares for every subclass. Any custom `ElementNode` can reproduce list-like keyboard semantics by overriding the same hooks — being a list type is not a prerequisite. Note that `canInsertAfter`, `canReplaceWith`, and `canMergeWith` on both classes carry `@deprecated @internal` tags and must not be used.

## `getTopLevelElement()` stops at any node whose `isShadowRoot()` returns true

**Verified at:** lexical 0.46.0
**Citation:** [spec-writer_23: app/node_modules/lexical/dist/Lexical.dev.mjs:5901-5909 — `getTopLevelElement()` walks parents until `$isRootOrShadowRoot(parent)`; :16053-16055 — `function $isRootOrShadowRoot(node) { return $isRootNode(node) || $isElementNode(node) && node.isShadowRoot(); }`; S_24: same file:13094-13096 — `TableCellNode.isShadowRoot()` returns true, with an inline comment naming `getTopLevelElement` as the reason]

`getTopLevelElement()` and `getTopLevelElementOrThrow()` resolve to the highest ancestor whose parent is the root node **or** any `ElementNode` returning `true` from `isShadowRoot()`. A custom container node that returns `true` therefore makes every editor-wide consumer of `getTopLevelElementOrThrow()` — placeholder/hint plugins, FloatingToolbar active-state predicates, slash-command `isActive` predicates — resolve to the block inside the container rather than to the container itself, usually without any change to those consumers. `TableCellNode` already relies on this.

## `ElementNode.getDOMSlot()` is the supported mechanism for accessory DOM outside the managed-children range

**Verified at:** lexical 0.46.0
**Citation:** [spec-writer_8: app/node_modules/lexical/dist/nodes/LexicalElementNode.d.ts:197-205 — doc comment "An ElementNode subclass can override this to control where its children are inserted into the DOM, e.g. to add a wrapping node or accessory nodes before or after the children. The root of the node returned by createDOM must still be exactly one HTMLElement."; S_9: app/node_modules/lexical/dist/LexicalDOMSlot.d.ts — `ElementDOMSlot.withElement<ElementType extends HTMLElement>(element: ElementType): ElementDOMSlot<ElementType>`; S_10: same file — `resolveLeafPosition` doc comment names the "wrap pattern that exposed the inner content element via `withElement`"; S_11: same file — `DOMSlot` class doc carries `@experimental`]

Overriding `getDOMSlot(element)` to return `super.getDOMSlot(element).withElement(innerElement)` lets `createDOM` build a wrapper containing both non-Lexical accessory elements and an inner element that receives the managed children. Selection mapping through this wrap pattern is explicitly handled by `resolveLeafPosition` and `resolveChildIndex`. `DOMSlot` is marked `@experimental`, so any Lexical upgrade must re-verify `getDOMSlot`, `ElementDOMSlot`, and `withElement` before being accepted.

## `DOMSlot` exposes exactly one content-bearing `element` — a node's children cannot be split across two DOM parents

**Verified at:** lexical 0.46.0
**Citation:** [spec-writer_17: app/node_modules/lexical/dist/LexicalDOMSlot.d.ts — `readonly element: T` with `before`/`after` declared only as boundary `Node | null` markers, not alternate insertion targets]

All Lexical-managed children of an `ElementNode` are inserted into the single `element` a `DOMSlot` points at; `before` and `after` mark boundaries within that one element rather than providing a second parent. A node whose children must render into two structurally separate DOM parents — for example one child inside `<summary>` and another as a following sibling inside `<details>` — cannot be expressed as live editor DOM and must be produced at the `exportDOM` boundary instead.

## `DOMExportOutput.after` runs after children are appended; `DOMConversionOutput.after` restructures converted children

**Verified at:** lexical 0.46.0
**Citation:** [spec-writer_25: app/node_modules/lexical/dist/LexicalNode.d.ts:387-400 — `DOMExportOutput.after?: (generatedElement: HTMLElement | DocumentFragment | Text | null | undefined) => HTMLElement | DocumentFragment | Text | null | undefined`, documented as "Called after the node and all of its children are constructed", parameter documented as "`element` after children are appended"; :381-385 — `DOMConversionOutput = { after?: (childLexicalNodes: LexicalNode[]) => LexicalNode[]; forChild?: DOMChildConversion; node: null | LexicalNode | LexicalNode[] }`]

`exportDOM` cannot restructure its own children in its body, because they do not exist yet when `element` is constructed — the `after` callback is the only place a generated element's children can be rewrapped or reordered. Symmetrically, `importDOM`'s conversion `after` callback receives the already-converted child Lexical nodes and returns the final array, which is where a flat pasted structure is reshaped into a node's required child arrangement.

## `getTopLevelElementOrThrow()` returns `ElementNode | DecoratorNode<unknown>` — never the root-case node's own type

**Verified at:** lexical 0.46.0
**Citation:** [spec-writer_1: app/node_modules/lexical/dist/LexicalNode.d.ts:637 — `getTopLevelElementOrThrow(): ElementNode | DecoratorNode<unknown>;`; :22 and :34 — `ElementNode` and `DecoratorNode` both exported from the `lexical` package root]

`LexicalNode.getTopLevelElementOrThrow()` is declared to return exactly `ElementNode | DecoratorNode<unknown>` — it never returns the receiver's own static type. The common codebase idiom `node.getKey() === 'root' ? node : node.getTopLevelElementOrThrow()` (used to special-case the root node, which has no top-level element of its own) therefore types as `LexicalNode | ElementNode | DecoratorNode<unknown>` when `node: LexicalNode`, not merely `ElementNode | DecoratorNode<unknown>` — TypeScript does not collapse the union even though `ElementNode` and `DecoratorNode<unknown>` are structural subtypes of `LexicalNode`, because a ternary's inferred type is the literal union of both branch types with no subtype-based reduction. Any extracted helper wrapping this idiom (e.g. a shared `resolveTopLevelBlock`) must declare its return type as `LexicalNode | ElementNode | DecoratorNode<unknown>`, both imported from `lexical`.

## `$setListItemThemeClassNames` applies checkbox classes to structural nesting wrappers, not only to real checklist items

**Verified at:** @lexical/list 0.46.0
**Citation:** [spec-writer_21: app/node_modules/@lexical/list/dist/LexicalList.dev.mjs:942-987 — `isCheckList` computed from the parent `ListNode`'s type at :950, `isNested` from whether the node has a `ListNode` child at :952; :975-980 adds `listitemChecked`/`listitemUnchecked` whenever `isCheckList` with no nesting exclusion; :981-983 separately adds `nested.listitem`]

The `<li>` that exists only to wrap a nested `<ul>` inside a check list receives both the `listitemChecked`/`listitemUnchecked` theme class and the `nested.listitem` theme class. Any stylesheet drawing the checkbox via a `::before` pseudo-element on the checked/unchecked classes must explicitly suppress that pseudo-element on the nested-wrapper class, or a non-interactive checkbox renders at every indentation level.

## Registering a command listener that returns `true` never calls `event.preventDefault()` on the caller's behalf — the handler must call it itself

**Verified at:** lexical 0.46.0
**Citation:** [implementer_1: app/node_modules/lexical/src/LexicalEvents.ts:1480 — `dispatchCommand(editor, KEY_ENTER_COMMAND, event)` called with no preceding `event.preventDefault()`; app/node_modules/@lexical/rich-text/src/index.ts:1151 — the default `KEY_ENTER_COMMAND` handler registered at `COMMAND_PRIORITY_EDITOR` calls `event.preventDefault()` itself, only on the branch that decides to handle the event; app/node_modules/lexical/src/LexicalUpdates.ts:912-943 — `triggerCommandListeners` iterates priorities from `COMMAND_PRIORITY_CRITICAL` (4) down to `COMMAND_PRIORITY_EDITOR` (0) and stops at the first listener returning `true`, so a higher-priority listener returning `true` prevents lower-priority listeners (including the default rich-text handler) from running, but this only stops *other Lexical command listeners* — it has no effect on the underlying native browser event]

`KEY_ENTER_COMMAND`, `KEY_BACKSPACE_COMMAND`, and `KEY_DELETE_COMMAND` are dispatched with the originating `KeyboardEvent` (nullable only for `KEY_ENTER_COMMAND`) as payload, and Lexical's core event handler never calls `preventDefault()` before dispatching — that responsibility belongs entirely to whichever registered listener decides to handle the command. A listener registered at a higher priority (e.g. `COMMAND_PRIORITY_LOW`) that returns `true` without calling `event.preventDefault()` successfully stops Lexical's own default handler (registered at `COMMAND_PRIORITY_EDITOR`) from running, but does nothing to prevent the browser's native contenteditable default action for that keystroke, which fires independently and produces an extra, unintended DOM mutation (e.g. a native line split) alongside whatever the Lexical-level handler did. Any custom command handler for a native-keyboard-backed command must accept the event parameter and call `event.preventDefault()` (guarding for `null` where the payload allows it) on every code path that returns `true`.

## `TextMatchTransformer` shortcuts are keyed by the last typed character, and first-match-wins within a trigger bucket

**Verified at:** @lexical/markdown 0.46.0

**Citation:** [spec-writer_26: app/node_modules/@lexical/markdown/src/utils.ts:406-426 — `indexBy` returns `Readonly<Record<string, T[]>>` and pushes onto an existing bucket rather than overwriting; app/node_modules/@lexical/markdown/src/MarkdownShortcuts.ts:447-450 — `indexBy(byType.textMatch, ({trigger}) => trigger)`; :163-208 — `runTextMatchTransformers` reads `lastChar = textContent[anchorOffset - 1]`, slices `textContent` to `anchorOffset`, iterates the bucket and `return true`s on the first regex match; :196-203 — the matched range is split off via `anchorNode.splitText` and passed to `transformer.replace`; app/node_modules/@lexical/markdown/dist/MarkdownTransformers.d.ts — `TextMatchTransformer` requires `dependencies: Klass<LexicalNode>[]`, `regExp: RegExp`, `type: 'text-match'`, with optional `trigger?: string` documented as "Single character that allows the transformer to trigger when typed in the editor" and `replace?: (node: TextNode, match: RegExpMatchArray) => void | TextNode`]

`registerMarkdownShortcuts` indexes text-match transformers into `Record<string, TextMatchTransformer[]>` keyed by the single-character `trigger`, so several transformers may share one trigger character. At runtime the bucket is selected by the character just typed, each transformer's `regExp` is matched against the text from the block start up to the caret, and the first match wins — so array order within a trigger bucket is significant. The transformer fires immediately on the triggering keystroke with no trailing-space requirement, only while typing at the caret; it never runs against pre-existing text and never on paste (paste routes through markdown import, not shortcuts). `replace` receives a `TextNode` already split to exactly the matched range, so `node.setTextContent(replacement)` substitutes in place and preserves the node's format bits, whereas replacing it with a freshly created `TextNode` drops them. `dependencies: []` is valid — `registerMarkdownShortcuts` only iterates the array to `invariant` that each listed node class is registered on the editor.

## `LexicalEditor.registerRootListener(listener)` is the documented way to attach a listener to the editor's root DOM element, since the reference `getRootElement()` returns may not be stable

**Verified at:** lexical 0.53.0
**Citation:** [implement_1: `app/node_modules/lexical/dist/LexicalEditor.d.ts:429`, `:727` and `:822-829` — `RootListener` takes `(rootElement, prevRootElement)` and may return `() => void`, `registerRootListener(listener: RootListener): () => void`, and `getRootElement()`'s own doc comment sends an event listener to `registerRootListener`, "since this reference may not be stable"] [implement_11: `app/node_modules/lexical/dist/Lexical.dev.js:19198-19201`, `:19432-19434` and `:19487` — read]

`registerRootListener` calls the listener at registration with the current root element (or `null` if not yet attached), and again when `setRootElement` is given another element, passing `(rootElement, prevRootElement)`. Any component that needs the root element as reactive state (e.g. to pass as a prop to a child) must call `setState` from inside this listener's callback, registered inside a `useEffect` returning the listener's own unregister function — calling `setState(editor.getRootElement())` directly at a bare `useEffect`'s top level trips `react-hooks/set-state-in-effect` (see `.claude/knowledge/eslint.md`).

## `DraggableBlockPlugin_EXPERIMENTAL` owns the entire drag interaction internally, including the node move — the consumer supplies only two positioned DOM elements

**Verified at:** @lexical/react 0.46.0
**Citation:** [spec-writer_13: app/node_modules/@lexical/react/dist/LexicalDraggableBlockPlugin.dev.mjs:375-505 (`useDraggableBlockMenu` registers `DRAGOVER_COMMAND` and `DROP_COMMAND` on the editor internally); :444-488 (`$onDrop` calls `targetNode.insertAfter(draggedNode)` / `insertBefore(draggedNode)` directly — the consumer never handles the move); :241-283 (`getBlockElement` scopes to `getTopLevelNodeKeys(editor)` — every direct child of root, with no node-type exclusions, so paragraphs/headings/lists/toggles/tables are all draggable uniformly); :614-621 (the plugin itself renders `createPortal(<><div draggable onDragStart onDragEnd>{menuComponent}</div>{targetLineComponent}</>, anchorElem)` — the draggable wrapper div is Lexical's own, not the consumer's)]

`DraggableBlockPlugin_EXPERIMENTAL({ anchorElem, menuRef, targetLineRef, menuComponent, targetLineComponent, isOnMenu, onElementChanged })` handles hover detection, drag-image setup, drop-position calculation, and the actual `LexicalNode` move — the consumer supplies only a handle element (`menuComponent`, its own root DOM node attached via `menuRef`) and a drop-indicator element (`targetLineComponent`, root attached via `targetLineRef`), plus an `isOnMenu(element)` predicate that must return `true` for any element inside the handle's own subtree (used to suppress hide-on-hover while the user is interacting with the handle itself). No manual `DROP_COMMAND`/`DRAGOVER_COMMAND` registration or node-splicing is needed or should be added by the consumer.

## `menuRef`/`targetLineRef` root elements must use `position: absolute; left: 0; top: 0;` as their base CSS, never `left: -10000px; top: -10000px;` — Lexical's `translate()` math is additive to this base, not a replacement for it

**Verified at:** @lexical/react 0.46.0

**Citation:** [spec-writer_14: app/node_modules/@lexical/react/dist/LexicalDraggableBlockPlugin.dev.mjs:214-227 (`setMenuPosition` computes `top = (targetRect.top + ... - anchorElementRect.top + anchorElem.scrollTop) / zoomLevel` — an offset measured from `anchorElem`'s own origin, with no term correcting for any pre-existing CSS `left`/`top` on the floating element — then sets only `.style.display`, `.style.opacity`, `.style.transform`); :245-272 (`setTargetLine` computes `top`/`left` the same way, sets only `.style.transform`/`.style.width`/`.style.opacity`); :274-279 (`hideTargetLine` hides via `transform: translate(-10000px, -10000px)`, itself relying on a zero CSS base to land off-screen); empirically confirmed via a diagnostic build in this repo: `.block-drag-handle` given a CSS base of `left: -10000px; top: -10000px;` received a real, non-default inline `transform: translate(4px, 694px)` from a genuine hover (proving the JS positioning logic ran correctly), yet was not visible on screen; forcing the element to `position: fixed; top: 50px; left: 50px;` via a devtools override made it visible immediately, isolating the defect to the CSS base conflicting with the additive transform, not to paint/z-index/visibility]

CSS `transform: translate(X, Y)` is always relative to the element's own already-laid-out position — for a `position: absolute` element that position is exactly its `left`/`top`. Lexical's own `top`/`left` math computes the desired offset **from `anchorElem`'s origin**, assuming the floating element's pre-transform position is `(0, 0)` relative to that origin; it never compensates for a nonzero CSS `left`/`top`. A stylesheet declaring `left: -10000px; top: -10000px;` as the "off-screen hidden" base therefore renders the shown state at approximately `(-10000 + X, -10000 + Y)`, which stays off-screen for any realistic `X`/`Y` — this is a previous, uncorrected entry in this file and is wrong; do not reintroduce it. The correct pattern: `position: absolute; left: 0; top: 0;` as the base, with the element hidden by other means — `display: none` (for the `menuRef` root, matching `setMenuPosition`'s own `display: none` branch when no target is hovered) or `opacity: 0` (for the `targetLineRef` root, matching `hideTargetLine`'s `-10000px` transform-based hide, which itself only lands off-screen correctly when the CSS base is zero). A consumer's stylesheet may add any other visual property (border-radius, cursor, hover color, height/background) but must never declare its own `transform`, which Lexical overwrites every frame, nor a nonzero `left`/`top`, which corrupts every subsequent `translate()` Lexical computes.

## `anchorElem` must itself be a positioned element (e.g. `position: relative`) — `setMenuPosition`/`setTargetLine` compute `translate()` offsets relative to `anchorElem.getBoundingClientRect()`, and the portaled handle/line elements are appended as `anchorElem`'s direct DOM children

**Verified at:** @lexical/react 0.46.0
**Citation:** [spec-writer_15: app/node_modules/@lexical/react/dist/LexicalDraggableBlockPlugin.dev.mjs:318,326 (`const anchorElementRect = anchorElem.getBoundingClientRect(); const top = (... - anchorElementRect.top + anchorElem.scrollTop) / zoomLevel;`); :351-363 (`setTargetLine` does the equivalent using `anchorElem.getBoundingClientRect()`'s `top`/`width`); :621 (`createPortal(..., anchorElem)` — the handle wrapper div and target-line element are appended directly into `anchorElem`, making `anchorElem` their DOM parent)]

Both position functions compute a `translate()` offset as `(targetRect.top - anchorElementRect.top)`, which is only correct when the CSS containing block for the portaled absolute-positioned children has its own top-left flush with `anchorElem`'s own `getBoundingClientRect()` origin — i.e. when `anchorElem` itself is the positioned ancestor (`position: relative` with no border/padding offsetting its content edge from its border-box). If `anchorElem` is `position: static`, the browser resolves the containing block to whatever further ancestor is positioned instead, which will not generally share the same top-left as `anchorElem`'s own rect, silently misplacing the handle and drop line. Any consumer passing `editor.getRootElement()` (a Lexical `contentEditable` element, not automatically `position: relative`) as `anchorElem` must add `position: relative` to that element's stylesheet rule.

## `anchorElem` must never be `editor.getRootElement()` — Lexical registers its own `MutationObserver` on the root element and reconciles away any DOM child it doesn't recognize, including a portal's own nodes, almost immediately after insertion

**Verified at:** lexical 0.46.0

**Citation:** [implement_2: app/node_modules/lexical/dist/Lexical.dev.mjs:1178-1183 — `initMutationObserver(editor)` creates `editor._observer = new MutationObserver((mutations, observer) => flushMutations(editor, mutations, observer))`; :14522 — `setRootElement` calls `initMutationObserver(this)` on the new root element; :1042 — `flushMutations` is the observer callback, reached via `$beginUpdate` → `updateEditorSync`; empirically confirmed via a diagnostic build in this repo: intercepting `Node.prototype.removeChild` and logging every call targeting `DraggableBlockPlugin_EXPERIMENTAL`'s portaled wrapper/drop-indicator divs showed `matched=true` (a legitimate, non-mismatched removal) with a stack trace `Node.removeChild → Lexical.dev.mjs:1102 → $beginUpdate → updateEditorSync → flushMutations → MutationObserver callback`, firing on the same synchronous tick as the portal's insertion via `commitPlacement`]

`DraggableBlockPlugin_EXPERIMENTAL` (and any other consumer using `createPortal(..., anchorElem)`) must receive an `anchorElem` that Lexical does not itself manage as a root element — this is why the plugin's own default is `document.body` [see `app/node_modules/@lexical/react/src/LexicalDraggableBlockPlugin.tsx:603` — `anchorElem = document.body`], never `editor.getRootElement()`. Passing the Lexical root element (the `contentEditable` node, e.g. `.editor-content`) as `anchorElem` causes Lexical's own root-scoped `MutationObserver` to observe the portal's `insertBefore`/`appendChild` calls as an unrecognized DOM mutation and reconcile it away via `flushMutations`, removing the portaled nodes on the same tick they were inserted — before they are ever painted, and independent of component unmount order entirely. This fully explains a `removeChild NotFoundError` on later unmount (the nodes are already gone) and a portal that silently never renders (the earlier symptom): the fix is to render the portal into a plain, React-owned ancestor element outside Lexical's root-element management — e.g. a wrapper `<div>` around `<ContentEditable>` that the consuming component also renders, obtained via a normal ref/state pair, not `editor.registerRootListener`. This is a more complete explanation than — not a contradiction of — the entry above ("`LexicalEditor.setRootElement(nextRootElement)` wipes the previous root element's DOM children..."): that entry's `textContent = ''` unmount-wipe mechanism is real and independently verified, but for this specific `anchorElem`-as-root-element bug it was never reached, because the MutationObserver reconciliation already removed the nodes long before any unmount occurred.

## `TextNode.setTextContent(text)` returns `this` and mutates the node in place

**Verified at:** lexical 0.46.0

**Citation:** [spec-writer_27: app/node_modules/lexical/dist/nodes/LexicalTextNode.d.ts:222 — `setTextContent(text: string): this;`; :245 — `spliceText(offset: number, delCount: number, newText: string, moveSelection?: boolean): TextNode;`]

`setTextContent` replaces a `TextNode`'s entire text content while preserving the same node identity, and therefore its format bits (bold, italic, underline, strikethrough) and its position in the tree. `spliceText` is the partial-range equivalent and additionally accepts `moveSelection`. Both must be called inside an active `editor.update()` context.

## `parseEditorState` does not throw on an unregistered node type — it passes the error to the editor's `onError` and returns the partially built state

**Verified at:** lexical 0.46.0

**Citation:** [review-decision_8: app/node_modules/lexical/dist/Lexical.dev.js:11638-11644 — `$parseSerializedNodeImpl` throws `parseEditorState: type "<type>" + not found` when `registeredNodes.get(type)` is undefined; :11706-11708 — `parseEditorState`'s `catch` hands any `Error` to `editor._onError(error)`; :11719 — `return editorState` after the `finally`] [review-decision_11: ran `node -e` with `createEditor({ onError })` parsing a root whose children are paragraph "before", an unregistered `mystery` node, paragraph "after" — observed one `onError` call and root text content `"before"`]

Whether a serialized state with an unknown node type fails loudly depends entirely on the `onError` the editor was created with. Nodes parsed before the unknown one stay in the returned state and the rest are missing, so the result is a truncated document rather than an exception at the call site.

## `setEditorState` throws when the given state holds only the root node and no selection

**Verified at:** lexical 0.46.0

**Citation:** [review-decision_9: app/node_modules/lexical/dist/Lexical.dev.js:14578-14582 — `setEditorState` calls `formatDevErrorMessage('setEditorState: the editor state is empty…')` when `editorState.isEmpty()`; :13372-13374 — `isEmpty()` returns `this._nodeMap.size === 1 && this._selection === null`; :21-23 — `formatDevErrorMessage` is `throw new Error(message)`]

A parsed state whose root has no children therefore throws synchronously when applied, unlike a state with an unknown node type, which reaches `setEditorState` already truncated.

## `registerNodeTransform` marks every existing node of the registered type dirty, so the transform runs on current content at the next update

**Verified at:** lexical 0.46.0

**Citation:** [review-decision_10: app/node_modules/lexical/dist/Lexical.dev.js:14421-14433 — `registerNodeTransform` calls `markNodesWithTypesAsDirty(this, registeredNodes.map(node => node.klass.getType()))` after registering the listener; :15243-15254 — `markNodesWithTypesAsDirty` collects the cached node map of each type from the current editor state]

A transform registered after content already exists is not limited to nodes created later: every node of that type in the current state is transformed on the next update, including a replacement class registered via `replaceWithKlass`.

## `LexicalComposer` carries no `@deprecated` tag at @lexical/react 0.46.0 and carries one at 0.52.0, naming `LexicalExtensionComposer` as its replacement

**Verified at:** @lexical/react 0.52.0 against 0.46.0 — 2026-10-01
**Citation:** [dependency-update_12: ran `grep -c "@deprecated"` over `@lexical/react/dist/LexicalComposer.d.ts` in the installed 0.52.0 and in a throwaway 0.46.0 install made for the comparison — observed 1 and 0; re-derivable by installing @lexical/react@0.46.0 outside the repository; ran `npx eslint .` from `app/` under 0.52.0 — observed a `@typescript-eslint/no-deprecated` report whose message names `LexicalExtensionComposer` from `@lexical/react/LexicalExtensionComposer` as the successor, states that `LexicalComposer` cannot accept extensions, and calls the migration "usually a two-line change"]

Which release between 0.47 and 0.51 introduced the tag was not checked.

## `LexicalExtensionComposerProps` declares only `extension`, `children` and `contentEditable`, and its documentation warns that an unstable `extension` argument re-creates the editor and loses all state

**Verified at:** @lexical/react 0.52.0 — 2026-10-01
**Citation:** [dependency-update_13: app/node_modules/@lexical/react/dist/LexicalExtensionComposer.d.ts — reads `export interface LexicalExtensionComposerProps { extension: AnyLexicalExtensionArgument; children?: React.ReactNode; contentEditable?: ReactConfig['contentEditable']; }`, the doc line `Make sure that your extension argument is stable (e.g. using module scope or useMemo) so that you are not re-creating the editor on every render!`, and an `Incorrect usage with unstable extension` example annotated `This argument is not stable, the editor is re-created every render and all state is lost!`]

There is no `initialConfig` prop, so a component that configures its editor through one has to supply that configuration as the `extension` argument instead, where the stability warning applies to it.

## Lexical 0.52 derives `formatText`'s toggle direction from `selection.format`, where 0.46 derived it from the first selected text node's format flags

**Verified at:** lexical 0.52.0 against 0.46.0 — 2026-10-01
**Citation:** [research-lexical-0.52-verify_31: diff of the `formatText` body in lexical 0.46's `src/LexicalSelection.ts` against the 0.52.0 source — observed 0.46 deriving the target across roughly 140 lines from `firstNode.getFormatFlags(formatType, alignWithFormat)`, and 0.52 delegating in one line to `$formatText`, which derives from `selection.format`]

What a mixed-format selection now does therefore depends on `selection.format` rather than on the first selected node, and `$formatText`'s own derivation was not read. The user-visible consequence was not observed in either version and needs a hands-on check before being relied on.

## The `lexical` package at 0.52.0 does not expose `./package.json` through its `exports` map

**Verified at:** lexical 0.52.0 — 2026-10-01
**Citation:** [dependency-update_14: ran `node -e "require('lexical/package.json')"` with lexical 0.52.0 installed under `app/` — observed `Error [ERR_PACKAGE_PATH_NOT_EXPORTED]: Package subpath './package.json' is not defined by "exports"`]

Reading its version needs the file path `app/node_modules/lexical/package.json` rather than module resolution. The `@lexical/*` packages were not checked.

## `OnChangePlugin`'s `ignoreSelectionChange` defaults to `false`, so a selection-only update calls `onChange`

**Verified at:** @lexical/react 0.53.0
**Citation:** [implement_2: `app/node_modules/@lexical/react/dist/LexicalOnChangePlugin.dev.js:46` and `:59-62` — `ignoreSelectionChange = false` in the props destructuring; the update listener returns early on a selection-only change only when `ignoreSelectionChange` is true]

Without `ignoreSelectionChange`, the plugin's update listener does not return early for an update merely because it dirtied no node.

## Under jsdom, text typed with user-event after a click on `TextEditor`'s editable did not reach the last editor state `onChange` received

**Verified at:** lexical 0.53.0, @testing-library/user-event 14.6.13, jsdom 31.0.1, vitest 5.1.1
**Citation:** [implement_3: ran `npx vitest run src/components/TextEditor/__scratch__` in `app/` — a scratch test rendered `TextEditor` from `@/components/TextEditor` inside `TanstackQueryClientProvider`, with `useParams` of `@tanstack/react-router` and `@services/tableConfigService` mocked, clicked its `[contenteditable="true"]` element and ran `user.keyboard('hello')`; `onChange` was called 6 times and the last value it received was `{"root":{"children":[],"direction":null,"format":"","indent":0,"type":"root","version":1}}`, without `hello`; scratch deleted]

The editor mounted and called `onChange`. Other ways of typing into the editor under jsdom were not tried.

## `LexicalTypeaheadMenuPlugin` takes a `commandPriority` prop, default `COMMAND_PRIORITY_LOW`, which sets the priority of every key handler of its menu, Enter included

**Verified at:** @lexical/react 0.52.0
**Citation:** [spec-writer_1: `app/node_modules/@lexical/react/src/LexicalTypeaheadMenuPlugin.tsx:138,162,300` — `commandPriority?: CommandListenerPriority` declared, defaulted to `COMMAND_PRIORITY_LOW` and forwarded to `LexicalMenu`; `app/node_modules/@lexical/react/src/shared/LexicalMenu.tsx:318,572,590` — the menu's `KEY_ENTER_COMMAND` listener is registered with that value; `app/node_modules/@lexical/react/dist/LexicalTypeaheadMenuPlugin.d.ts:25` — the prop is in the shipped declaration]

`MentionTypeaheadPlugin` passes no `commandPriority`, so its menu keys run at `COMMAND_PRIORITY_LOW`.

## `LexicalMenu` registers its `KEY_ENTER_COMMAND` listener again whenever `options` or `selectedIndex` change, and the listener acts only when `options[selectedIndex]` exists and Shift is not held

**Verified at:** @lexical/react 0.52.0
**Citation:** [spec-writer_2: `app/node_modules/@lexical/react/src/shared/LexicalMenu.tsx:571-591` — the `KEY_ENTER_COMMAND` listener returns false for a null `options`, a null `selectedIndex`, a missing `options[selectedIndex]` or `event.shiftKey`, otherwise calls `selectOptionAndCleanUp` and returns true; :593-602 — the effect registering it lists `options` and `selectedIndex` among its dependencies]

Each re-registration adds the listener behind the others already at its priority, so another `COMMAND_PRIORITY_LOW` listener cannot be relied on to run after it.

## `COMMAND_PRIORITY_BEFORE_EDITOR` runs after every `COMMAND_PRIORITY_LOW` listener and before the `COMMAND_PRIORITY_EDITOR` ones, the default rich-text Enter handler included

**Verified at:** lexical 0.52.0, @lexical/rich-text 0.52.0
**Citation:** [spec-writer_3: `app/node_modules/lexical/src/LexicalEditor.ts:669,689-693,1426-1433` — `COMMAND_PRIORITY_BEFORE_EDITOR = -8`, `normalizePriority` is `priority & 7` so it maps to bucket 0, and a listener whose priority differs from its bucket is added to the front of that bucket; `app/node_modules/lexical/src/LexicalUpdates.ts:1034` — `triggerCommandListeners` walks the buckets from 4 down to 0 and stops at the first listener returning true; `app/node_modules/@lexical/rich-text/src/index.ts:1788-1840` — the default `KEY_ENTER_COMMAND` handler is registered with `COMMAND_PRIORITY_EDITOR`]

A listener at `COMMAND_PRIORITY_BEFORE_EDITOR` therefore sees an Enter that the typeahead menu (at its default `COMMAND_PRIORITY_LOW`) did not take, regardless of the order the two were registered in.

## Escape on the typeahead menu closes it without calling `onQueryChange`, so a consumer's `options` stay populated until the next editor update

**Verified at:** @lexical/react 0.52.0
**Citation:** [spec-writer_4: `app/node_modules/@lexical/react/src/shared/LexicalMenu.tsx:536-552` — the `KEY_ESCAPE_COMMAND` listener calls `close()` unless `rendersNothing`, which is false whenever a `menuRenderFn` is given; `app/node_modules/@lexical/react/src/LexicalTypeaheadMenuPlugin.tsx:175-190` — `closeTypeahead` calls `onClose` and `setResolution(null)`; `grep -n onQueryChange` over that file — found at :125 (the prop's declaration), :147 (its doc comment), :155 (the destructuring), :236 (the one call, inside the editor update listener) and :271 (a dependency array)]

A flag derived from the consumer's `options.length` alone therefore stays true after Escape; the `onOpen` and `onClose` props report the menu's own open state.

## A `keydown` dispatched with `fireEvent.keyDown` on the editor's `contenteditable` element reaches `KEY_ENTER_COMMAND` listeners under jsdom

**Verified at:** lexical 0.52.0, @testing-library/react (installed), jsdom (installed), vitest ^5.0.2
**Citation:** [spec-writer_5: ran `npx vitest run src/components/TextEditor/plugins/__tests__/scratch.test.tsx --reporter=verbose --disableConsoleIntercept` in `app/` — a test rendered `LexicalComposer` with `RichTextPlugin` and a probe registering `KEY_ENTER_COMMAND` at `COMMAND_PRIORITY_HIGH`, set the text "hello" through `editor.update`, then called `dispatchCommand` once and `fireEvent.keyDown` on `[contenteditable="true"]` three times (`key: 'Enter', keyCode: 13`, the same with `shiftKey: true`, and `key: 'Enter'` alone); the listener ran four times, each reading the text "hello" through `editor.getEditorState().read`, with `shiftKey` true only on the third; scratch deleted]

Unlike typing with user-event (the entry above), a test can drive Enter and Shift+Enter into the editor this way and read the resulting editor state; whether a default action followed was not observed.

## `LexicalEvents.ts` dispatches `KEY_ENTER_COMMAND` with a `null` event when a composition ends on a line break, so an Enter listener must accept `KeyboardEvent | null`

**Verified at:** lexical 0.52.0, @lexical/react 0.52.0
**Citation:** [spec-writer_32: `app/node_modules/lexical/src/LexicalEvents.ts:1564` — `dispatchCommand(editor, KEY_ENTER_COMMAND, null)` after the comment "If the last character is a line break, we also need to insert a line break"; `app/node_modules/@lexical/react/src/shared/LexicalMenu.tsx:571-577` — the library's own Enter listener is typed `(event: KeyboardEvent | null)` and guards `event !== null` before `preventDefault`]

A listener that dereferences `event` unguarded throws on that dispatch.

## `LexicalMenu`'s `KEY_ESCAPE_COMMAND` listener calls `stopImmediatePropagation()`, and Lexical registers its `keydown` listener on the editor's root element, so an Escape that closes the typeahead menu does not bubble to a `document` listener

**Verified at:** lexical 0.53.0, @lexical/react 0.53.0
**Citation:** [implementer_1: `app/node_modules/@lexical/react/src/shared/LexicalMenu.tsx:536-548` — unless `rendersNothing`, the listener calls `event.preventDefault()` and `event.stopImmediatePropagation()`, then `close()`; `app/node_modules/lexical/src/LexicalEvents.ts:2522,2553` — the `keydown: onKeyDown` entry, and `registerEventListener(rootElement, eventName, eventHandler)`]

An Escape pressed in an editor with no open menu was not traced to the `document`.

## `LexicalTypeaheadMenuPlugin` lists `onQueryChange` in the dependencies of the effect that registers its editor-update listener

**Verified at:** @lexical/react 0.52.0
**Citation:** [implement_11: `app/node_modules/@lexical/react/src/LexicalTypeaheadMenuPlugin.tsx:262-275` — the effect that registers the update listener calling `onQueryChange` has `onQueryChange` in its dependency array]

An `onQueryChange` whose identity changes on every render re-runs that effect, so `useCallback` on it has a named consumer.

## `LexicalMenu` lists `onSelectOption` in the dependencies of its `selectOptionAndCleanUp` callback

**Verified at:** @lexical/react 0.52.0
**Citation:** [implement_12: `app/node_modules/@lexical/react/src/shared/LexicalMenu.tsx:369` — `onSelectOption` is in the `selectOptionAndCleanUp` `useCallback` dependencies]

An `onSelectOption` whose identity changes on every render therefore changes `selectOptionAndCleanUp` on every render.

## `LexicalMenu`'s key-handler effect lists `selectOptionAndCleanUp` in its dependencies

**Verified at:** @lexical/react 0.52.0
**Citation:** [implement_13: `app/node_modules/@lexical/react/src/shared/LexicalMenu.tsx:593-602` — `selectOptionAndCleanUp` is in the dependencies of the effect registering the key listeners]

A `selectOptionAndCleanUp` that changes identity re-runs that effect, so `useCallback` on `onSelectOption` has a named consumer.

## `LexicalMenu` calls `menuRenderFn` while rendering and lists it in no dependency array

**Verified at:** @lexical/react 0.52.0
**Citation:** [implement_14: `app/node_modules/@lexical/react/src/shared/LexicalMenu.tsx:614-619` — `menuRenderFnProp(anchorElementRef, listItemProps, …)` is returned from the render body; `grep -n menuRenderFn app/node_modules/@lexical/react/src/LexicalTypeaheadMenuPlugin.tsx app/node_modules/@lexical/react/src/shared/LexicalMenu.tsx` — found at :134,:159,:297 and :315,:327,:438,:442,:614,:615 only, none inside a dependency array]

A `menuRenderFn` that changes identity on every render re-runs no effect, so `useCallback` on it has no consumer.

## `LexicalEditor.read(mode, callback)` flushes pending updates only for `'force-commit'`, reads the pending state for `'pending'`, and reads the committed state for every other mode text

**Verified at:** lexical 0.52.0
**Citation:** [implement_1: `app/node_modules/lexical/src/LexicalEditor.ts:1892-1905` — `if (mode === 'force-commit') { $commitPendingUpdates(this); }`, then `mode === 'pending' ? this._pendingEditorState || this._editorState : this.getEditorState()`], [implement_1: ran `npx vitest run src/components/TextEditor/plugins/BlockDragHandlePlugin` with `helper/collectBlockRows.ts` calling `editor.read('', …)` in place of `editor.read('latest', …)` — observed every test pass, the component test that drops a block inside a command listener included]

The one-argument form `read(callback)` is `'force-commit'`, so it flushes a queued update; `'latest'` and a mode text no branch names behave the same.

## `ListItemNode.setIndent` nests an item in a sub-list held by a wrapper list item that `exportJSON` saves after the item before it, and an item's `indent` is its nesting depth

**Verified at:** @lexical/list 0.53.0
**Citation:** [implement_11: ran a scratch `npx vitest run` test that appended items a to e to a bullet, a numbered and a check list, called `setIndent(1)` on b, `setIndent(2)` on c and `setIndent(1)` on d, and wrote `editor.getEditorState().toJSON()` — observed in each list `indent` 0, 1, 2, 1, 0, each nested sub-list the only child of a wrapper list item after the item before it, the wrapper's `indent` the depth of the list it stands in, and `checked: false` on every item and wrapper of the check list and none elsewhere], [implement_14: ran a scratch `npx vitest run` test building the same indented lists and reading `value` from `editor.getEditorState().toJSON()` — observed in each list a 1, the wrapper after it 2, b 1, the wrapper after b 2, c 1, d 2, e 2]

A wrapper in a check list carries `checked: false`. An item's `value` is its position among the real items of its list, and a wrapper that follows it holds the number the next real item takes (a is 1, its wrapper 2, e 2).

## `HISTORY_PUSH_TAG` (`'history-push'`) is exported from `lexical`, and `@lexical/history` skips both of its merge branches for an update that carries it

**Verified at:** lexical 0.52.0, @lexical/history 0.52.0
**Citation:** [implement_1: `app/node_modules/lexical/dist/LexicalUpdateTags.d.ts:15-19` declares `HISTORY_PUSH_TAG = "history-push"`, and `app/node_modules/lexical/dist/index.d.ts:52` exports it], [implement_1: `app/node_modules/lexical/dist/LexicalEditor.d.ts:56` declares the `tag?: UpdateTag | UpdateTag[]` option of `editor.update`, and `app/node_modules/lexical/dist/LexicalUtils.d.ts:271-273` declares `$addUpdateTag`], [implement_1: `app/node_modules/.pnpm/@lexical+history@0.52.0_typescript@6.0.3/node_modules/@lexical/history/dist/LexicalHistory.dev.js:168-169,187-189` — `shouldPushHistory = tags.has(HISTORY_PUSH_TAG)` makes `shouldMergeHistory` false and fails the `shouldPushHistory === false` condition of the merge-within-delay branch]

A structural edit that must be its own undo step carries the tag, through `editor.update(fn, { tag: HISTORY_PUSH_TAG })` or `$addUpdateTag(HISTORY_PUSH_TAG)` inside the update, and is then never merged into the typing before it.

## `DraggableBlockPlugin_EXPERIMENTAL` registers `DRAGOVER_COMMAND` at low and `DROP_COMMAND` at high priority and carries its drag in the data format `application/x-lexical-drag-block`

**Verified at:** @lexical/react 0.52.0
**Citation:** [implement_1: `app/node_modules/@lexical/react/dist/LexicalDraggableBlockPlugin.dev.js:209` — `DRAG_DATA_FORMAT = 'application/x-lexical-drag-block'`; `:510-514` — `editor.registerCommand(DRAGOVER_COMMAND, …, COMMAND_PRIORITY_LOW)` and `editor.registerCommand(DROP_COMMAND, …, COMMAND_PRIORITY_HIGH)`; `:430,455` — both handlers return false while `isDraggingBlockRef.current` is false]

Each of the plugin's two handlers returns false while no drag that the plugin started is in progress.

## A drop event dispatched in a jsdom test changes `editor.getEditorState()` only after an awaited `act`, not after a synchronous one

**Verified at:** lexical 0.52.0
**Citation:** [implement_1: ran `npx vitest run` on `app/src/components/TextEditor/plugins/BlockDragHandlePlugin/__tests__/BlockDragHandlePlugin.test.tsx` with the drop event dispatched inside a synchronous `act(() => …)` — observed `editor.getEditorState().toJSON()` still holding the order before the drop; the same test with its `dispatchOnRoot` helper, which dispatches the event inside `act` and returns `Promise.resolve()` from it, awaited, passed]

The drop event is one a command listener handles by moving a block in an update; the test reads the state only after `await dispatchOnRoot(root, event)`.

## A shadow-root element with `canBeEmpty()` false stays in the tree with no children when `insertBefore` moves its last child elsewhere

**Verified at:** lexical 0.52.0
**Citation:** [implement_1: `app/node_modules/.pnpm/lexical@0.52.0_typescript@6.0.3/node_modules/lexical/dist/Lexical.dev.js:9059` — `$removeNode` removes an emptied parent only under `!$isRootOrShadowRoot(parent) && !parent.canBeEmpty() && parent.isEmpty()`], [implement_1: `app/src/components/TextEditor/nodes/ToggleBodyNode.ts` declares `isShadowRoot(): true` and `canBeEmpty(): false` for the toggle body], [implement_1: ran a scratch `npx vitest run` test that put one paragraph in a `ToggleBodyNode` inside a `ToggleNode`, called `insertBefore` with that paragraph on the first root block, and wrote `editor.getEditorState().toJSON()` — observed the `toggle` with its `toggle-body` present and `children` of length 0]

The element remains attached to its parent and the move raises no error.

## `ListItemNode.setIndent(indent)` raises or lowers the item's nesting one level at a time through `$handleIndent` and `$handleOutdent` until `getIndent()` equals the target, and does not clamp the target

**Verified at:** @lexical/list 0.52.0
**Citation:** [implement_1: `app/node_modules/@lexical/list/dist/LexicalList.dev.js:1198-1222` — `setIndent` floors the argument, throws on a negative value, then loops `while (currentIndent !== target)` calling `$handleIndent(this)` or `$handleOutdent(this)`, with a comment that the target is deliberately not clamped; `app/node_modules/@lexical/list/dist/LexicalListItemNode.d.ts:77-78` declares `getIndent()` and `setIndent(indent)`]

A target deeper than the item's neighbours allow is reached one nesting level at a time, so the list gets a wrapper for each level.

## The `ListNode` node transform renumbers its items' `value` and clears `checked` on the items of a list that is not a check list

**Verified at:** @lexical/list 0.53.0
**Citation:** [implement_22: `app/node_modules/@lexical/list/dist/LexicalList.dev.js:924-934` — the `$transform` of the `list` node calls `updateChildrenListItemValue(node)`; `:418-434` — that function sets each item's `value` from the list's start, counting an item only when its first child is not a list, and calls `setChecked(undefined)` on an item that holds a checked state in a list whose type is not `check`]

A nesting wrapper takes the number the next real item takes, since only items without a list as first child advance the counter.

## `remove()` on the last item of a nested list leaves its nesting wrapper in the list as a list item with no children

**Verified at:** @lexical/list 0.52.0
**Citation:** [implement_1: ran a scratch `npx vitest run` test that built a `ListNode` of items `a` and `b` with `a1` nested under `a`, called `a1.remove()` inside `editor.update` in an editor registering `ListNode`, `ListItemNode`, `ToggleNode` and `ToggleBodyNode`, and wrote `editor.getEditorState().toJSON()` — observed the list holding the item `a`, a `listitem` with `children` of length 0, and the item `b`]

Lexical removes the emptied nested list, and nothing in that removal removes the wrapper that held it.

## `$insertGeneratedNodes` dispatches `SELECTION_INSERT_CLIPBOARD_NODES_COMMAND` before `selection.insertNodes`, and a listener returning `true` skips the default insertion; the lexical-JSON and HTML importers call it, the plain-text importer does not

**Verified at:** @lexical/clipboard 0.52.0, lexical 0.52.0
**Citation:** [implement_1: `app/node_modules/.pnpm/@lexical+clipboard@0.52.0_typescript@6.0.3/node_modules/@lexical/clipboard/src/clipboard.ts:463-478` — `$insertGeneratedNodes` calls `selection.insertNodes(nodes)` only when `dispatchCommand(SELECTION_INSERT_CLIPBOARD_NODES_COMMAND, …)` returned false; `.../src/ClipboardImportExtension.ts:197,223` — `$defaultLexicalEditorImporter` and `$defaultHtmlImporter` call it; `:262` — `$defaultPlainTextImporter` drives `tokenizeRawText` with a paragraph split per line break and never calls it]

A plain-text clipboard with line breaks therefore never reaches a listener of the command and is split by the editor's own paragraph split.

## `INTERNAL_$isBlock` is false for a shadow-root element, so `RangeSelection.insertNodes` never merges a pasted shadow-root node into the target block, and it inserts the pasted blocks as siblings of the target block

**Verified at:** lexical 0.52.0
**Citation:** [implement_1: `app/node_modules/.pnpm/lexical@0.52.0_typescript@6.0.3/node_modules/lexical/src/LexicalUtils.ts:2921-2929` — `INTERNAL_$isBlock` returns false for `$isRootOrShadowRoot(node)`; `.../src/LexicalSelection.ts:1372-1378` — `isMergeable` requires `INTERNAL_$isBlock(node)`; `:1396-1405` — `insertRangeAfter(firstBlock, firstToInsert)` inserts the remaining blocks after the block holding the caret]

A pasted toggle is inserted whole as a block of its own and its header text is never merged into the target paragraph.

## An inline node appended to a shadow-root element such as `ToggleNode` is wrapped into a paragraph when the update commits

**Verified at:** lexical 0.52.0
**Citation:** [implement_1: ran a scratch `npx vitest run` test that appended a `LineBreakNode` to a `ToggleNode` in an editor registering `ToggleNode` and `ToggleBodyNode` and read the root's children — observed the toggle holding one `paragraph` child]

So the first child of a toggle is always a block element, whichever node an edit appended.

## `HeadingNode.insertNewAfter` creates a paragraph only when the caret is a text point at the end of the last descendant, creates a heading otherwise, and replaces a non-empty heading with a paragraph when the caret offset is 0

**Verified at:** @lexical/rich-text 0.52.0
**Citation:** [implement_1: `app/node_modules/.pnpm/@lexical+rich-text@0.52.0_typescript@6.0.3/node_modules/@lexical/rich-text/src/index.ts:462-493` — `isAtEnd` needs `selection.anchor.key === lastDesc.getKey()` and an offset equal to its text size, the new block is a paragraph when `isAtEnd` and a heading of the same tag otherwise, and `anchorOffet === 0 && !this.isEmpty()` runs `this.replace(paragraph, true)`; ran `npx vitest run` on `app/src/components/TextEditor/helper/__tests__/splitHeaderAtSelection.test.ts` — observed the heading header replaced by a paragraph when the caret was at offset 0 before the fix]

An Enter or a split at the end of a heading whose caret is an element point, after a trailing soft line break or a mention, therefore yields a heading.

## `RangeSelection.insertParagraph` removes the text of a non-collapsed selection before it splits the block

**Verified at:** lexical 0.52.0
**Citation:** [implement_1: `app/node_modules/.pnpm/lexical@0.52.0_typescript@6.0.3/node_modules/lexical/src/LexicalSelection.ts:1470-1479` — `insertParagraph` calls `this.removeText()` first when the selection is not collapsed]

A caller that needs the removal to precede a decision on the caret position still calls `removeText()` itself.

## The default `KEY_BACKSPACE_COMMAND` handler leaves a character in the middle of a text node in place, and deletes a soft line break when the caret follows it

**Verified at:** @lexical/rich-text 0.52.0
**Citation:** [implement_1: ran `npx vitest run` on `app/src/components/TextEditor/plugins/ToggleKeyboardPlugin/__tests__/ToggleKeyboardPlugin.test.tsx` with `KEY_BACKSPACE_COMMAND` dispatched with a keydown event — observed the header `Hello` unchanged with the caret at offset 3, and the header `abc`, a soft line break, `def` becoming `abcdef` with the caret at offset 0 of `def`]

Deleting a character inside a text node is left to the browser's own input event, so a test of that case compares the outcome with and without the plugin.

## Lexical 0.52 reads `scroll-padding` only on the document element when it scrolls the caret into view, and scrolls every other ancestor to its border-box rect

**Verified at:** lexical 0.52.0 (`app/node_modules/lexical/package.json:12`)
**Citation:** [implement_27: `app/node_modules/lexical/src/LexicalUtils.ts:1866-1926` — read: the `scroll-padding-top` and `scroll-padding-bottom` of `doc.documentElement` are added to the body's target rect, and each other ancestor's own `getBoundingClientRect()` is the target of its `scrollTop` change]

A scroll container below the body that sets `scroll-padding` does not keep the caret clear of that padding when Lexical scrolls it into view.

## Lexical 0.53 scrolls the caret into view only for an editable editor, an update with neither `skip-dom-selection` nor `skip-scroll-into-view`, changed nodes or a dirty selection, a collapsed selection and the root as the active element

**Verified at:** lexical 0.53.0
**Citation:** [implement_4: `app/node_modules/lexical/src/LexicalUpdates.ts:782-815`, `app/node_modules/lexical/src/LexicalSelection.ts:4164-4190` and `app/node_modules/lexical/src/LexicalSelection.ts:4244-4256` — read]

`$updateDOMSelection` is called only from the inner `if (needsUpdate || pendingSelection === null || pendingSelection.dirty)` of a block that needs `editor._editable` and no `SKIP_DOM_SELECTION_TAG`; its scroll branch then also needs `SKIP_SCROLL_INTO_VIEW_TAG` absent, a collapsed selection and the root as the active element. It returns before that branch when the DOM selection already holds the next selection's points and the anchor is not an element, so Lexical itself does not scroll then.

## `LexicalMenu` passes `null` as the query node to `onSelectOption` when the selection is not a collapsed caret in a simple text node, or the text before the caret in that node is shorter than the match's `replaceableString`

**Verified at:** @lexical/react 0.52.0
**Citation:** [fix_1: `app/node_modules/@lexical/react/src/shared/LexicalMenu.tsx:141-175` — `$splitNodeContainingQuery` returns `null` for a non-range or non-collapsed selection (:144), a non-text anchor (:148), an anchor node that is not simple text (:152) and a negative start offset (:163-164); :353-367 — `selectOptionAndCleanUp` passes its result to `onSelectOption` as `textNodeContainingQuery`]

With `null` there is no query node to replace, so a handler that attaches its node only through that node leaves it unattached.

## `LexicalTypeaheadMenuPlugin` stores a new match inside `startTransition` and closes the menu through React state, so until React re-renders, the menu's key handlers act on the match it last rendered

**Verified at:** @lexical/react 0.52.0
**Citation:** [fix_2: `app/node_modules/@lexical/react/src/LexicalTypeaheadMenuPlugin.tsx:250-255` — the update listener calls `openTypeahead` inside `startTransition`; :176-181 — `closeTypeahead` calls `setResolution(null)`; `app/node_modules/@lexical/react/src/shared/LexicalMenu.tsx:353-370` — `selectOptionAndCleanUp` reads `resolution.match` from the rendered props]; [fix_3: ran `npx vitest run` on `app/src/components/TextEditor/plugins/MentionTypeaheadPlugin/__tests__/MentionTypeaheadPlugin.test.tsx` with the query text removed and `KEY_ENTER_COMMAND` dispatched in one `act` — observed `Expected node 9 to have a parent.` thrown from `MentionTypeaheadPlugin.tsx` as of commit `6abcd482`, whose `onSelectOption` attaches the mention only by replacing the query node]

An update that moves the caret off the query and an Enter that follows it before the next render therefore reach `onSelectOption` with a `null` query node.

## `$insertNodes` inserts into the current selection, falling back to the previous selection and then to the end of the root

**Verified at:** lexical 0.52.0
**Citation:** [fix_4: `app/node_modules/lexical/dist/Lexical.dev.js:15591-15598` — `$insertNodes` takes `$getSelection() || $getPreviousSelection()`, uses `$getRoot().selectEnd()` when both are `null`, and calls `selection.insertNodes(nodes)`]; [fix_5: ran `npx vitest run` on `app/src/components/TextEditor/plugins/MentionTypeaheadPlugin/__tests__/MentionTypeaheadPlugin.test.tsx` — observed a `MentionNode` passed to `$insertNodes` with a collapsed caret in an empty paragraph end up as that paragraph's child, with `selectNext` on it succeeding]

What `selection.insertNodes` does with the nodes for other selections, such as a non-collapsed range or a node selection, was not checked.

## Lexical 0.53 marks `SerializedLexicalNode.version` `@deprecated`, and `LexicalNode.exportJSON()` still writes it as `1`

**Verified at:** lexical 0.53.0 — 2026-11-19
**Citation:** [dependabot-triage_5: `app/node_modules/lexical/dist/LexicalNode.d.ts:25-34` — the `@deprecated` tag on `version`, stating that parsing ignores it and that `exportJSON()` still writes it as `1` for older readers] [dependabot-triage_6: ran a Vitest test that serialized a `MentionNode` built with `...super.exportJSON()` — observed `type: 'mention'` and `version: 1` in its JSON] [dependabot-triage_9: ran `npx eslint . ../scripts` in CI on the Lexical 0.53 bump (Actions run 44511743391, job `checks / static`) — observed `@typescript-eslint/no-deprecated` reporting `version` at `app/src/components/TextEditor/nodes/MentionNode.tsx:114:7`, where `exportJSON` wrote `version: 1` in its object literal]

A custom node that writes `version: 1` in its own object literal trips `@typescript-eslint/no-deprecated`; spreading `super.exportJSON()` supplies `type` and `version` without naming the deprecated field.

## `@lexical/react` 0.53's `ContentEditable` gives a read-only editor no `role="textbox"` unless it has an accessible name

**Verified at:** @lexical/react 0.53.0 — 2026-11-19
**Citation:** [dependabot-triage_7: `app/node_modules/@lexical/react/dist/LexicalContentEditable.dev.js:121-122` — the role resolves to `textbox` only when the editor is editable or has an `aria-label`, `aria-labelledby` or `title`, unless a `role` prop is passed] [dependabot-triage_8: https://github.com/facebook/lexical/releases/tag/v0.53.0 — "A read-only `ContentEditable` no longer renders an unnamed `role="textbox"`" (#9270)]

A test that found such an editor through the `textbox` role finds none at this version.

## `LexicalNode.getParentOrThrow()` is declared as returning `ElementNode`, with no type parameter

**Verified at:** lexical 0.53.0

**Citation:** [sub-feature-implementer_2: `app/node_modules/lexical/dist/LexicalNode.d.ts:933` — `getParentOrThrow(): ElementNode;`]

A caller that needs the parent as a subclass such as `ListNode` narrows it with a guard such as `$isListNode`.

## A function a root listener returns runs before the listener's next call, and unregistering a root listener calls the listener with a null root

**Verified at:** lexical 0.53.0
**Citation:** [implement_5: `app/node_modules/lexical/dist/Lexical.dev.js:18956-18976`, `:19198-19201` and `:21015-21023` — read]

`editor.registerRootListener(listener)` calls `listener` at registration. The unregister function it returns calls `listener` with a null root, which first runs what the previous call of `listener` returned, and then runs what this last call returned. A root listener that returns the removal of its own event listeners therefore needs no other cleanup.

## Lexical's paste takes `application/x-lexical-editor` data only when its namespace equals the pasting editor's, and by default goes on to the `text/html` importer otherwise

**Verified at:** @lexical/clipboard 0.53.0
**Citation:** [implement_6: `app/node_modules/.pnpm/@lexical+clipboard@0.53.0_typescript@6.0.3/node_modules/@lexical/clipboard/dist/LexicalClipboard.dev.js:256-277` and `:292-304` — read]

`$defaultLexicalEditorImporter` calls `$next()` for another namespace, and the default weights put `text/html` right after the Lexical type. A paste between editors with different namespaces therefore builds its nodes from the clipboard's HTML.

## Lexical leaves a copy to the browser when its own selection is empty or collapsed, or when the DOM selection's anchor or focus lies outside the editor

**Verified at:** @lexical/clipboard 0.53.0
**Citation:** [implement_7: `app/node_modules/.pnpm/@lexical+clipboard@0.53.0_typescript@6.0.3/node_modules/@lexical/clipboard/dist/LexicalClipboard.dev.js:1166-1190` — read]

`$copyToClipboardEvent` returns `false` before it calls `preventDefault()` in those cases, so that function writes nothing to the clipboard and does not cancel the browser's default copy.

## Lexical's HTML import discards the converted children of a DOM element whose conversion yields a node that is not an `ElementNode`

**Verified at:** @lexical/html 0.53.0
**Citation:** [implement_8: `app/node_modules/.pnpm/@lexical+html@0.53.0_typescript@6.0.3/node_modules/@lexical/html/dist/LexicalHtml.dev.js:3305-3376` — read] [implement_9: ran a paste event carrying the HTML of a rendered mention, its badge element inside, into an editor of the seeded web app — observed one `mention` node and no text node holding the badge's name]

`$createNodesFromDOM` converts an element's children first and appends the result only to an `ElementNode`. A `DecoratorNode` read back from the element it rendered, with the decorator's own DOM inside, therefore yields that one node.

## Lexical's check list takes a mouse or pen press only within the item's `::before` width inward from a list item's left edge, or from its right edge for a `dir="rtl"` item

**Verified at:** @lexical/list 0.53.0
**Citation:** [implement_12: `app/node_modules/@lexical/list/dist/LexicalList.dev.js:2007-2060` and `:2096-2115` — read]

The `click`, `pointerup`, `mousedown`, `pointerdown` and `touchstart` listeners that `registerCheckList` puts on the root all test the press through `handleCheckItemEvent`, which reads the width from `getComputedStyle(item, '::before')`. A width of 0 leaves that window empty for a mouse or pen, so none of them toggles the item or prevents the press's default.

## Lexical's check list takes a touch press from 32 px before a list item's left edge to the item's `::before` width plus 32 px after it, and toggles on the touch `pointerup`, only in an editable editor

**Verified at:** @lexical/list 0.53.0
**Citation:** [implement_13: `app/node_modules/@lexical/list/dist/LexicalList.dev.js:1904-1913` and `:2096-2137` — read]

For a `dir="rtl"` item the window is mirrored at the right edge; the 32 px apply to a `touches` event and to a pointer event of type `touch`.

## Lexical's check list toggles nothing on a `click` or a touch `pointerup` that comes within 500 ms of the touch `pointerup` it last handled on the same element

**Verified at:** @lexical/list 0.53.0
**Citation:** [implement_21: `app/node_modules/@lexical/list/dist/LexicalList.dev.js:1876-1913` — read] [implement_26: `grep -n "__lexicalCheckListLastHandled\|recordHandled" app/node_modules/@lexical/list/dist/LexicalList.dev.js` — found one writer, `recordHandled` at `:1891-1895`, and its one call at `:1911`]

Only the touch `pointerup` records that time, on the event's target element, so quick mouse clicks, and a tap on another item, are not held back.

## A comment in Lexical's source says iOS reports the click that follows a tap with `pointerType` `'mouse'`

**Verified at:** lexical 0.53.0
**Citation:** [implement_14: `app/node_modules/lexical/dist/Lexical.dev.js:21421-21426` — read]

It was not observed on a device.

## Lexical's check list toggles nothing for a press whose target element's parent is not a check list, or whose target is a list item whose first child is a nested list

**Verified at:** @lexical/list 0.53.0
**Citation:** [implement_15: `app/node_modules/@lexical/list/dist/LexicalList.dev.js:2063-2079` — read]

`handleCheckItemEvent` returns in both cases before it reads the press position. An event whose target is an element inside an item, such as a text's `span`, therefore toggles nothing.

## Lexical skips the whole DOM selection update, focusing the root included, for an update tagged `skip-dom-selection`

**Verified at:** lexical 0.53.0
**Citation:** [implement_16: `app/node_modules/lexical/dist/Lexical.dev.js:20432-20449`, `:26105-26130` and `:28477` — read] [implement_17: ran a click that toggles a check item of an editable editor, with the update tagged, while a text input held focus after the editor had held the caret — observed focus staying in the input]

Without the tag, an update that dirties a node of an editable editor runs `$updateDOMSelection`, which for a range selection can focus the root or write the stored selection into the DOM. `SKIP_DOM_SELECTION_TAG`, exported from `lexical`, is that tag.

## Lexical's check list focuses the editor root on the `click` or `pointerup` after a press it does not take, if a check list item holds the focus

**Verified at:** @lexical/list 0.53.0
**Citation:** [implement_20: `app/node_modules/@lexical/list/dist/LexicalList.dev.js:1914-1930`, `:2007-2014`, `:2047-2059`, `:2146-2157` and `:2167-2175` — read]

On `mousedown`, `pointerdown` and `touchstart` it records as a press on content every press it does not take: one outside the window that the two entries beginning "Lexical's check list takes" give for that kind of press, and one that the entry beginning "Lexical's check list toggles nothing for a press" names. `returnFocusToRoot` then focuses the root, without scrolling, only when the active element is a check list item.

## `ListItemNode.getChecked()` returns `undefined` for an item whose parent is not a check list, whatever the item stores

**Verified at:** @lexical/list 0.53.0
**Citation:** [implement_23: `app/node_modules/@lexical/list/dist/LexicalList.dev.js:1620-1628` — read]

In a check list it returns the stored state as a boolean, so an item built with no state reads `false`.

## `JSON.stringify` of an `EditorState` writes the same JSON as `JSON.stringify` of what its `toJSON()` returns

**Verified at:** lexical 0.53.0
**Citation:** [implement_24: `app/node_modules/lexical/dist/Lexical.dev.js:18274-18305` — read]

`JSON.stringify` calls `EditorState.toJSON` as its hook with a property name as the argument, which `toJSON` treats as it treats a call with no argument.

## `EditorState.isEmpty()` is true only for a state whose node map holds at most one node and that has no selection

**Verified at:** lexical 0.53.0
**Citation:** [implement_25: `app/node_modules/lexical/dist/Lexical.dev.js:18253-18259` — read]

It tests `_nodeMap.size <= 1 && _selection === null`, so a node map without even a root counts as empty, and a state whose root holds an empty paragraph does not.

## `@lexical/react` 0.53's `ContentEditable` defaults `spellCheck` to `true` on its div, names `autoCapitalize` as a prop, and spreads every other prop (`autoCorrect` included) onto the div

**Verified at:** @lexical/react 0.53.0 — 2026-12-02
**Citation:** [architect_16: `app/node_modules/@lexical/react/dist/LexicalContentEditable.dev.js:71-79,119,136-146,222-228` — `autoCapitalize` destructured, `spellCheck = true` defaulted, the remaining props (`...rest`) collected into `elementProps` and spread onto the rendered `div` after them; `autoCorrect` is not named anywhere in the file (`grep autoCorrect` — not found), so it reaches the div only through the spread]

An editor that sets none of the three still renders `spellcheck="true"`; a caller's `spellCheck={false}` overrides it. `autoCorrect` set on `ContentEditable` lands on the div.

## `LexicalNode.getPreviousSiblings()` returns the earlier siblings in document order, the immediately previous one last

**Verified at:** lexical 0.53.0
**Citation:** [implement_4: `app/node_modules/lexical/src/LexicalNode.ts:1487-1492` — read]

It collects backwards from `getPreviousSibling()` and reverses the result, so `findLast` over it gives the closest earlier sibling that matches.

## In an editor that does not enforce declared node structure, a `ListNode`'s transform merges its next sibling list into it when both have the same list type, whatever their start numbers

**Verified at:** @lexical/list 0.53.0
**Citation:** [implement_12: `app/node_modules/@lexical/list/src/formatList.ts:438-446` and `app/node_modules/@lexical/list/src/LexicalListNode.ts:53-65,123-153` — read]

Only `listType` is compared (`mergeAdjacent: {by: ['listType']}`), and nested lists in separate wrapper items are no siblings of each other. Where `NodeStructureExtension` enforces structure, the transform leaves the merge to that `mergeAdjacent` declaration, which also joins the nested lists at the seam.

## `@lexical/list` registers its three list insert commands at `COMMAND_PRIORITY_LOW`

**Verified at:** @lexical/list 0.53.0
**Citation:** [implement_13: `app/node_modules/@lexical/list/src/registerList.ts:60-91` and `app/node_modules/@lexical/list/src/checkList.ts:157-165` — read]

A handler registered at `COMMAND_PRIORITY_NORMAL` runs before the library's and keeps the command from it by returning `true`.
