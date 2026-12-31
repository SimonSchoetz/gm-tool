# React

## `recursivelyTraverseDeletionEffects` deletes sibling subtrees left-to-right in render order — a later sibling's DOM removal always commits after an earlier sibling's ref cleanup and host-node removal

**Verified at:** react-dom 19.3.0

**Citation:** [spec-writer_1: app/node_modules/react-dom/cjs/react-dom-client.development.js:15403-15415 — `recursivelyTraverseDeletionEffects` iterates `parent.child`, then walks `.sibling` in a `for` loop, calling `commitDeletionEffectsOnFiber` on each in that order; :15479-15528 — for a host component (`case 5`, falling through to `case 6`) `commitDeletionEffectsOnFiber` calls `safelyDetachRef` (ref cleanup) before recursing into the fiber's own children, and calls `removeChild`/`removeChildFromContainer` for the fiber after that recursion completes]

For the children of a fiber being deleted, React's commit-phase deletion traversal processes them in the same left-to-right order they were rendered (JSX child order) — the first sibling's ref cleanup and DOM `removeChild` calls complete before the traversal moves to the next sibling. This means a component whose unmount must run — and specifically must finish removing its own DOM nodes — before a sibling's unmount side effects fire (e.g. a portal target that a later sibling's ref-cleanup callback mutates or clears) must be rendered earlier in the same JSX tree, not later. See `.claude/knowledge/lexical.md` — "`LexicalEditor.setRootElement(nextRootElement)` wipes the previous root element's DOM children..." for the concrete case this was verified against.

## `JSX.IntrinsicElements['input']` already carries `ref` through `RefAttributes`, so a type built on it needs no `forwardRef` to accept one

**Verified at:** react 19.3.0, @types/react 19.3.0

**Citation:** [spec-writer_1: app/node_modules/@types/react/index.d.ts:4318 — `input: React.DetailedHTMLProps<React.InputHTMLAttributes<HTMLInputElement>, HTMLInputElement>;`; :2352 — `type DetailedHTMLProps<E extends HTMLAttributes<T>, T> = ClassAttributes<T> & E;`; :307 — `interface ClassAttributes<T> extends RefAttributes<T> {}`; :293-302 — `interface RefAttributes<T> extends Attributes { ref?: Ref<T> | undefined; }`; app/node_modules/react/package.json — `"version": "19.3.0"`]

The DOM element prop types already declare `ref`: every `JSX.IntrinsicElements[T]` resolves through `DetailedHTMLProps` → `ClassAttributes` → `RefAttributes`, which declares `ref?: Ref<T> | undefined`.

## `React.ChangeEvent<HTMLInputElement>.target.selectionStart` is typed `number | null`

**Verified at:** typescript lib.dom.d.ts, loaded via `"lib": ["ESNext", "DOM", "DOM.Iterable"]` in app/tsconfig.json:5

**Citation:** [spec-writer_29: app/node_modules/typescript/lib/lib.dom.d.ts, `interface HTMLInputElement` — `selectionEnd: number | null;` and `selectionStart: number | null;`; `setSelectionRange(start: number | null, end: number | null, direction?: SelectionDirection): void;`; `setRangeText(replacement: string, start: number, end: number, selectionMode?: SelectionMode): void;`]

`selectionStart`/`selectionEnd` are nullable on `HTMLInputElement` — they read `null` for input types that do not support text selection. Any caret arithmetic reading them must narrow before use; under `tseslint.configs.strictTypeChecked` an unnarrowed read is a type error, not a warning. `setSelectionRange` accepts nullable arguments, takes an optional `SelectionDirection`, and returns `void`. `setRangeText` also exists and combines range replacement with selection placement, but it mutates the DOM node's value directly and is therefore unsuitable for a React controlled input, whose next render overwrites the DOM value from state.

## React may throw away a `useMemo` cached value; that should be fine if `useMemo` is relied on solely as a performance optimization, and otherwise a state variable or a ref may be more appropriate

**Verified at:** <https://react.dev/reference/react/useMemo>, fetched 2026-09-21
**Citation:** [head-of-instructions_36: https://react.dev/reference/react/useMemo — fetched 2026-09-21 — read, Usage > Skipping expensive recalculations: "You should only rely on `useMemo` as a performance optimization"; Caveats: "React will not throw away the cached value unless there is a specific reason to do that", "This should be fine if you rely on `useMemo` solely as a performance optimization. Otherwise, a state variable or a ref may be more appropriate."]

React keeps a memoized value unless it has a specific reason to throw the cache away: in development when the component's file is edited, in development and production when the component suspends during its initial mount, and possibly for more reasons in future. The page says relying on `useMemo` solely as a performance optimization should be fine, and that otherwise a state variable or a ref may be more appropriate.

## React calls a `useState` initializer function twice in development Strict Mode and ignores the result of one call, and says the initializer should be pure

**Verified at:** <https://react.dev/reference/react/useState>, fetched 2026-09-21
**Citation:** [head-of-instructions_37: https://react.dev/reference/react/useState — fetched 2026-09-21 — read, Usage > Avoiding recreating the initial state: "If you pass a function to `useState`, React will only call it during initialization", "React saves the initial state once and ignores it on the next renders"; Parameters (`useState(initialState)`): "It should be pure, should take no arguments, and should return a value of any type"; Caveats (`useState(initialState)`): "In Strict Mode, React will call your initializer function twice in order to help you find accidental impurities", "The result from one of the calls will be ignored"]

If a function is passed to `useState`, React calls it only during initialization; the initial state is saved once and ignored on later renders. In Strict Mode it calls the initializer function twice in development, to help find accidental impurities, and ignores the result of one call; the page says the initializer should be pure.

## In `@types/react`, `Ref<T>` is `RefCallback<T> | RefObject<T | null> | null`, so `null` is itself a valid `Ref<T>`

**Verified at:** @types/react 19.3.0
**Citation:** [spec-writer_1: app/node_modules/@types/react/index.d.ts:194 — `type Ref<T> = RefCallback<T> | RefObject<T | null> | null`]

A prop typed `Ref<HTMLButtonElement>` accepts a literal `null` as well as a `RefObject<HTMLButtonElement | null>`.

## In `@types/react`, `createContext` has a single signature, and it requires a default value

**Verified at:** @types/react 19.3.0
**Citation:** [spec-writer_1: grep -c "function createContext" app/node_modules/@types/react/index.d.ts — 1 found] [spec-writer_2: app/node_modules/@types/react/index.d.ts:716-720 — `function createContext<T>(defaultValue: T): Context<T>`]

Calling `createContext<T>()` with no argument does not type-check.

## In `@types/react`, `Context<T>` extends `Provider<T>` and also declares a `Provider: Provider<T>` property

**Verified at:** @types/react 19.3.0
**Citation:** [spec-writer_1: app/node_modules/@types/react/index.d.ts:678-679 — `interface Context<T> extends Provider<T> { Provider: Provider<T>; ...`]

`Provider<T>` is the type of both the context object and its `Provider` property.

## react-dom writes a controlled number input's DOM `value` only when it differs loosely from the bound value

**Verified at:** react-dom 19.3.0
**Citation:** [spec-writer_5: app/node_modules/react-dom/cjs/react-dom-client.development.js:1850-1853 — in `updateInput`, for `"number" === type`: `if ((0 === value && "" === element.value) || element.value != value) element.value = "" + getToStringValue(value);`]

A controlled `<input type='number'>` bound to `''` while it shows unconvertible text (its DOM `value` is then `''`) is left alone on re-render, so the typed text stays visible. The same check means that setting the bound value to `''` cannot clear such text from the field: React writes nothing because the DOM `value` already reads `''`.

## React sets `contentEditable={true}` through `setAttribute`, so the element carries the attribute `contenteditable="true"`, and removes the attribute for a `null` value

**Verified at:** react-dom 19.3.0
**Citation:** [spec-writer_5: `app/node_modules/react-dom/cjs/react-dom-client.development.js:21886-21899` — the `contentEditable` case calls `domElement.setAttribute(key, value)` unless `value` is `null`, a function or a symbol, and `removeAttribute(key)` otherwise]; [spec-writer_6: `app/node_modules/@lexical/react/dist/LexicalContentEditable.dev.js:122` — `contentEditable: isEditable` among the props `ContentEditable` renders]

A selector `[contenteditable="true"]` therefore matches an editable Lexical root, and an editor rendered with `readOnly` carries `contenteditable="false"`.

## An Effect Event from `useEffectEvent` can be called from a `useEffect` cleanup at unmount, and `eslint-plugin-react-hooks` accepts it without listing it as a dependency

**Verified at:** react 19.3.0, eslint-plugin-react-hooks 7.1.1

**Citation:** [fix_1: ran `npx vitest run src/components/TextEditor` in `app/` — observed `MentionBadge`'s `[]`-dependency effect cleanup calling an Effect Event that calls `hidePopup(entityId)` closed the hover popup when the badge unmounted; ran `npx eslint src/components/TextEditor/components/MentionBadge` in `app/` — observed no finding]

An Effect Event called from an effect's cleanup runs when the component unmounts, and the effect need not list it in its dependency array. This lets an empty-dependency effect's unmount cleanup call a function that is re-created on every render, such as a context value that is not memoized, without the cleanup re-running on each of those renders.

## react-dom writes a changed `className` as the element's whole `class` attribute

**Verified at:** react-dom 19.3.1
**Citation:** [implement_3: `app/node_modules/react-dom/cjs/react-dom-client.development.js:21636-21637` — the `className` case calls `setValueForKnownAttribute(domElement, "class", value)`] [implement_15: `app/node_modules/react-dom/cjs/react-dom-client.development.js:1686-1699` — `setValueForKnownAttribute` calls `node.setAttribute(name, value)` for a string value]

A class added to a React-rendered element outside React, such as by `classList.add` in a ref callback, is therefore gone after the next render that changes that element's `className`.

## React runs a `ref` callback's returned cleanup and calls the new callback whenever a different function is passed as `ref`

**Verified at:** <https://react.dev/reference/react-dom/components/common>, fetched 2026-12-04
**Citation:** [refine-claude_1: <https://react.dev/reference/react-dom/components/common> — fetched 2026-12-04 — read, `ref` callback function: a different callback makes React run the previous one's cleanup, then call the new one with the DOM node]

A callback created anew on every render is therefore cleaned up and called again on every re-render; returning a cleanup needs React 19.

## React DOM 19.3.1 calls `focus()` again after a commit's mutations on the element focused before them, when another element is then active and the document still contains it

**Verified at:** react-dom 19.3.1, Chrome 159.0.8154.113, ran 2026-12-30
**Citation:** [architect_5: `app/node_modules/react-dom/cjs/react-dom-client.development.js:14898,19683-19780` and `react-dom-client.production.js:9826,13005-13098,17913`] [architect_6: ran headless Chrome on a production build that focused a keyed `tabindex` `div` and reordered its list from `abcd` to `bcda`, with a `MutationObserver` on the list — observed the focused node removed from the list and `document.activeElement` still that node afterwards]

In headless Chrome 159 a focused keyed element that such a reorder removed and re-inserted was still the active element afterwards. React also turns its event dispatch off from before the mutations until after this `focus()` call, which was read in the builds: its `onFocus` and `onBlur` handlers do not run for focus changes the reorder or the call causes.

## A React `onMouseDown` on a popup runs for a press in a `document.body` portal rendered below it in the React tree before a bubble-phase `mousedown` listener on `document` runs

**Verified at:** react-dom 19.3.1, vitest 5.1.2 (jsdom), ran 2026-12-30
**Citation:** [architect_4: ran `npx vitest run` on two nested `createPortal` calls into `document.body`, the outer `div` with an `onMouseDown` that stores `event.nativeEvent`, and a `document` `mousedown` listener added without capture — observed, for a press on a button in the inner portal, the listener receiving the stored event while the outer `div`'s `contains(event.target)` was false]

A dismiss-on-outside-press listener can treat such a press as inside by storing `event.nativeEvent` in the popup's `onMouseDown` and ignoring, in the `document` listener, an event identical to the stored one.

## React 19.3.1 writes a controlled checkbox's bound `checked` back after its change event, so a bound value updated asynchronously reads unticked until the re-render

**Verified at:** react-dom 19.3.1, 2026-12-30
**Citation:** [architect_1: ran `node checkbox-revert.cjs` (jsdom, a `useQuery`-bound checkbox, 30 ms write) — observed `checked` false until the refetch without a cache write, and false for one `setTimeout(0)` and true after it with `setQueryData` in the handler; `react-dom-client.development.js` `restoreStateOfTarget` calls `updateInput` with `props.checked`]

Writing the query cache in the change handler makes the box read ticked from the next macrotask.
