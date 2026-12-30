# Frontend

## Structure

```text
src/
├── assets/
├── components/ # UI — see `.claude/rules/src-components.md`
├── hooks/ # reusable React hooks
│   ├── simpleHook.ts # flat file when no helpers needed
│   └── complexHook/ # `index.ts` + `helper/` when helpers are needed
├── providers/ # app-level UI infrastructure providers — see `.claude/rules/src-providers.md`
├── data-access-layer/ # domain data hooks (TanStack Query) — see `.claude/rules/src-data-access-layer.md`
│   └── index.ts
├── routes/ # Tanstack router — route files own data resolution via a `loader` — see `.claude/rules/src-routes.md`
├── screens/ # see `.claude/rules/src-screens.md`
│   └── index.ts
├── styles/ # global/reset CSS + variables/ (design tokens) — see `.claude/rules/src-css.md`
├── types/ # see Types Directory below
├── util/ # see Util vs. Helper Placement below
├── App/ # application root module — `index.ts` exports `App`; `components/AppContent/` holds the layout shell
└── main.tsx
```

Conventions for `src/` are split by artifact kind across `.claude/rules/`, each file loading when Claude works with a matching file (reads, writes or edits it): `src-css.md` (a stylesheet), `src-components.md` (a file that renders JSX, a `<Name>Plugin.ts` plugin file under `plugins/`, or a component-owned `helper/`), `src-screens.md` (a file under `screens/`), `src-routes.md` (a file under `routes/`), `src-providers.md` (a file under `providers/`), `src-data-access-layer.md` (a file under `data-access-layer/`), `src-unit-tests.md` (a `__tests__/` file), `src-react-hooks.md` (a file that may call a React hook). Read one directly when you are about to create or prescribe the first artifact of a kind you have not yet opened — nothing has loaded its rule yet.

## File Organization

### Barrel Files

In `src/`, two layer roots keep an `index.ts`, because each leaves files out of it: `data-access-layer/` and `screens/` (`screens/index.ts` re-exports the screen modules but not `screens.constants.ts` or `components/`) — import them as `@/data-access-layer` and `@/screens`. `App/` is the application root, a module directory rather than a layer of modules: it has an `index.ts` by the test below (it hides `components/`), and `routes/__root.tsx` imports it as `@/App`. `components/`, `hooks/`, `providers/`, `types/` and `util/` have none — import what is below them: `@/components/<Module>`, `@/hooks/<Module>` and `@/providers/<Module>` each resolve to the module's `index.ts`, or as `@/<root>/<Module>/<Module>` when the module is a single file with no `index.ts`; `hooks/`, `types/` and `util/` also hold flat files (`@/hooks/<file>`, `@/types/<file>`, `@/util/<file>`). A specifier uses the `@/` alias when its target lies in a different direct child of `src/` than the importer, and a relative path when both lie in the same one; a file directly in `src/` (such as `main.tsx`) lies in no direct child, so it uses `@/` for a target inside one and a relative path for a sibling file in `src/`, and the generated `routeTree.gen.ts` is outside this rule. Below the layer roots that hold TypeScript modules (`components/`, `data-access-layer/`, `hooks/`, `providers/`, `screens/`, `util/`), every folder that is not a function-grouping folder (the names are listed in `app/CLAUDE.md` — Directory Structure (all TypeScript layers); in `src/` for example `ComponentName/components/`, `ComponentName/helper/`, a feature's `nodes/`/`plugins/`, `screens/components/`) is a module directory. In `src/`, "hides something" is decided by this test, not case by case: a module directory has an `index.ts` exactly when it contains anything besides one main source file, its stylesheet and `__tests__/`. `routes/` (managed by TanStack Router file conventions), `styles/` (CSS only) and `assets/` have no `index.ts`, and neither does any folder below them.

- `@db` has no `index.ts` at the db root: import `@db/<domainName>` (each table's own `index.ts`).
- In **module directory barrels**, `export *` is permitted when the file has a single, obvious public concern (one component + its types) with no internals to leak. Use explicit named exports when a file exports multiple distinct things or has implementation details that should stay private. The trigger: if you would have to think about whether a new export should be public, use explicit exports.
  - ❌ BAD: `export * from './baseEntityKeys'` in `data-access-layer/base-entities/index.ts` — accidentally leaks internal query key factories; if `baseEntityKeys` is public API, name it explicitly

### Coding Style

- TypeScript only. No JavaScript files in `src/`. See [app/CLAUDE.md](../CLAUDE.md) — TypeScript Coding Style.

### Util vs. Helper Placement

A function belongs in `/src/util/` only when **both** conditions are met:

1. It is consumed by more than one component or module
2. It is generic — no coupling to a specific domain concept, named without domain nouns (a term of the Domain Glossary in `app/CLAUDE.md` is one, so a name holding "Image" or "Encounter" is not generic)

A function that fails either condition stays local to its consumer in that module directory's `helper/` — `ComponentName/helper/`, or `data-access-layer/<module>/helper/` for a DAL hook. When a helper is later needed by more than one consumer, apply in order:

1. **Sibling components within the same parent module** — promote to the parent module's `helper/`. Never import across sibling boundaries (`../SiblingComponent/helper/...` is always wrong).
2. **Several data-access-layer modules, and nothing outside the layer** — promote to the layer root, `data-access-layer/<name>.ts` (as `mergeUpdate.ts` and `createAutosaveQueue.ts` are), generic or not. Not `/src/util/`: that directory belongs to the Frontend layer, which sits above the data-access layer (`app/docs/CLAUDE.md` — Layered breakdown), so a data-access-layer file importing from it would import upward.
3. **Unrelated components, or the helper is generic** — promote to `/src/util/` only when both util conditions are met and no data-access-layer file consumes it, for the reason in rung 2. A non-generic value that only unrelated Frontend components share is not promoted: the component whose prop shape it fits derives it from the raw values its callers hold.

4. **Consumers in more than one layer** — a generic helper imported by `db/` and `src/` alike lives in the app-root `util/` (`@util`), as `getDateTimeString` does.

5. **Not generic, and consumed by both a data-access-layer file and a Frontend file** — lives in `app/domain/`, the vocabulary layer both import from, in the module of the area it belongs to (imported through `@domain` or `@domain/<subdomain>`, `app/domain/CLAUDE.md` — Imports). Never in `/src/util/` (a data-access-layer file would import upward) or at the data-access-layer root (the layer's barrel is its only sanctioned import path from outside).

**The same ladder governs a shared non-function value — a constant, config table, or static data module — once its consumers span more than one module directory.** Promote it by the rungs above from rung 2 on, naming the file for its domain content per Constants' Trigger 2 rather than `*.constants.ts` if the content isn't literally a constant.

- ✅ `buildGridTemplate` needed by both `SortingTableHeader` and `SortableListItem` → `SortableList/helper/buildGridTemplate.ts`
- ❌ `SortingTableHeader` importing from `../SortableListItem/helper/buildGridTemplate`

- ✅ `cn` in `/src/util/` — generic name, no domain coupling, consumed by many components
- ❌ `formatTableLabel` in `/src/util/` — domain-specific name ("Table"), single consumer → belongs in `SortableList/helper/`

### Constants

Extraction out of the component file is triggered by either of two independent conditions — consumer count, or content kind. Neither requires the other.

**Trigger 1 — shared by 2+ consumers:** When a constant is shared by two or more TypeScript files within the same module directory, extract it to `ComponentName.constants.ts` at the **smallest directory containing all consumers**. A constant used only within a single file stays inlined — no constants file for single consumers. Only TypeScript files count as consumers — a CSS file hardcoding a numerically identical value is not a consumer; a test file is one. When the consumers are a helper in a `helper/` folder and its test, the file sits in the folder that holds that `helper/`, not in `helper/`, named for the component the helper supports. When consumers span more than one module directory, this trigger does not apply — see Util vs. Helper Placement above.

- ✅ `DEFAULT_COLUMN_WIDTH` shared by `SortingTableHeader` and `SortableListItem` (both under `SortableList/`) → `SortableList/SortableList.constants.ts`
- ❌ A constant used only in `SortingTableHeader` → stays inlined in `SortingTableHeader.tsx`
- ❌ `FramingOverlay.tsx` uses `200`, `FramingOverlay.css` hardcodes `200px` — CSS can't import from TS, so this stays inlined in the `.tsx` file

**Trigger 2 — self-contained supporting definition:** When a type, class, or static config data is a self-contained concern outside the component's render/state logic, extract it to its own file regardless of consumer count. Mirrors the same concern-based test already applied to `helper/` (functions) and `components/` (JSX). Name the file descriptively for its domain content — never `ComponentName.constants.ts`, since the content isn't literally a constant.

- ✅ `textFormattingConfig.ts` (sibling of `TextFormattingRow.tsx`, single consumer) — holds `TextFormatBtnConfig`/`HeadingBtnConfig`/`ListBtnConfig` types and static button-config arrays; extracted because the config is a distinct concern, not because of consumer count
- ❌ Naming the file `TextFormattingRow.constants.ts` — the content is typed config data, not a constant

### Testing Policy

- **Components**: a React component — a file whose exported function returns JSX — has its behaviour tested through its helpers, its hooks and the data layer, and through the Required bullet below for an outcome only its own event handling decides. Components change shape often, and those tests cover their logic at lower cost.
- **Required — an acceptance criterion only the component decides**: a component has one test for each acceptance criterion of its feature that its own event handling alone decides, such as whether a handler calls `preventDefault()`. An acceptance criterion is an outcome the user must be able to observe, as the story, brief or request the session works from states it. The obligation applies when such a criterion is added or the event handling that decides it changes. The test asserts what the user sees, or what gets saved, after an interaction dispatched as a DOM event — never markup structure, class names, which child components render, or a snapshot — so a change of shape that keeps the behaviour keeps the test passing. A criterion whose outcome depends on layout, which jsdom (the test environment) does not compute, or that only one browser engine can break, gets no test. File placement, rendering, dispatch and assertions: `.claude/rules/src-unit-tests.md` — Component tests.
- **Required — a Lexical plugin that returns `null`**: a plugin whose exported function returns `null` and registers editor commands or listeners, or changes the editor from an effect (a `plugins/<Name>Plugin/<Name>Plugin.ts` file) is a component for the Required bullet above: one test for each acceptance criterion of its feature that its commands, listeners or effect alone decide, in `<Name>Plugin/__tests__/<Name>Plugin.test.tsx`, driven through a mounted editor (`app/src/components/TextEditor/plugins/__tests__/support/mountEditor.tsx`). Test support that the tests of more than one plugin use — an editor mount, an `EditorHandle`, a node fixture, a builder — lives in `app/src/components/TextEditor/plugins/__tests__/support/`, the one support folder every plugin's tests may import: `plugins/` has no `index.ts`, while each plugin folder that has one is a boundary `local/no-import-past-index` keeps the other plugins' tests out of. Support that one plugin's tests alone use stays in that plugin's own `helper/__tests__/support/`. When a second plugin's test needs a fixture that sits in a plugin's own support folder, move it to the shared folder and re-point its importers in the same change; never copy it (shared Writing Tests, "Shared test infrastructure is code") and never import it past the boundary.

- **Required — a Lexical node class**: a class under `app/src/components/TextEditor/nodes/` whose `createDOM`, `updateDOM` or `importDOM` conversion decides what a copy or paste yields has a test in `nodes/__tests__/<Name>Node.test.ts`, driven through a headless editor, as `MentionNode.test.ts` does.

Test wiring is in `.claude/rules/src-unit-tests.md` — Component tests, which loads when a `__tests__/` path under `src/` is read, and in `app/db/CLAUDE.md` — Testing and `app/services/CLAUDE.md` — Testing.

### Styles

A component or screen has its own `.css` file only when it owns styles of its own — static classes, tokens, or layout rules on elements it renders directly. A component that only composes existing styled primitives with no classes of its own (a thin wrapper, a pure composition component) has no `.css` file — do not create an empty placeholder speculatively. When a sub-component is extracted and owns styles, that CSS moves into the sub-component's directory — it does not stay in the parent's `.css` file — and all class names must be re-namespaced to the sub-component's own block name (its component name, kebab-cased); class names derived from a prior parent's name are a violation.

What goes inside a `.css` file — the scope of `styles/`, class naming, the design token obligation with its `/* one-off */` annotation, the ban on unilateral additions to `styles/variables/`, and what a consumer owes a shared global class — is in `.claude/rules/src-css.md`, which loads when a `.css` file under `src/` is read. Custom properties are declared from the component side: `.claude/rules/src-components.md` — Component-scoped custom properties.

The browser pane (`pnpm run web:seed`) draws with Chromium and the macOS app with the system WKWebView. The outcomes in which these two runtimes differ and that need a WKWebView run before a feature lands are those that rest on media playback or pointer capture, and this is the whole list: an acceptance criterion or added DOM call resting on either is checked in WKWebView, which for these overrides root `CLAUDE.md` — Running the application, the paragraph beginning "`pnpm run web` and `pnpm run web:seed` reach the database", where a session verifies UI acceptance criteria in the browser pane. The routes are a hand-written Swift probe that loads the seeded web mode in a `swiftc`-built `WKWebView` (mouse input as `NSEvent`s, hover moves through `_simulateMouseMove:`, without which a hover defect can go unseen) and the Tauri app (`pnpm run dev`, a hand test or computer use); no script in this repository runs WKWebView. A leak or look seen only in the app is likewise not searched for in the pane alone: `heap` on the app's live WebContent process, a WKWebView probe or the Tauri app itself reproduces it, and the entries of `.claude/knowledge/css.md` and `.claude/knowledge/webkit.md` that name WKWebView record what differs.

### Types Directory

`types/` owns React-infrastructure types and cross-cutting utility types that are not domain concepts: prop aliases, HTML element type aliases, and generic utility types reused across unrelated modules.

**What belongs in `types/`:**

- The `HtmlProps` alias and similar React/HTML element type helpers
- `FCProps<T>` and similar generic prop wrappers
- Any type that is infrastructure (framework-level) rather than domain-level
- Ambient `*.d.ts` augmentation files (e.g. `historyState.d.ts`) — `tsc` loads them through the compiled file set, so they are never imported

**What does NOT belong in `types/`:**

- Domain error types — those belong in `domain/domainName/errors.ts`
- Domain entity types — those belong in `@domain/<domainName>/types.ts`
- Types derived from db schemas — import directly from `@db/domainName`
- Types with a single consumer — a type used in exactly one component or module must be declared in that file, not extracted to a separate `.types.ts` or any other file. `types/` is for types reused across multiple unrelated modules. When the consuming file needs to share the type with a sub-component, re-export it from the owning file. A type shared by several helpers of one module is declared in a module those helpers already import and that imports none of them, so no import cycle forms among the helpers.
  - ❌ `SessionScreen.types.ts` alongside `SessionScreen.tsx` — same directory does not satisfy this rule; the type must be in `SessionScreen.tsx` itself
  - ✅ `HtmlProps` in `types/` — imported across dozens of unrelated components

## State Management & Error Handling

### TanStack Query pattern

All async data lives in TanStack Query. Data access hooks wrap `useQuery`/`useMutation` and expose a clean API. Screens and components consume the API — they own no async logic themselves.

- `screens/` — UI only, no error handling
- Error Boundary at app level catches all unhandled async errors

The hooks' own conventions — layer responsibilities, query-key encapsulation, and the non-negotiable rules for `useQuery`, `useMutation` and cache invalidation — are in `.claude/rules/src-data-access-layer.md`, which loads when a file under `src/data-access-layer/` is read. Hook-hygiene rules that fire for any file calling a React hook, regardless of data source, are in `.claude/rules/src-react-hooks.md`.

### Event listener callback errors

A promise chain started inside a Tauri `listen()` callback has its own catch-and-surface rule: `.claude/rules/src-react-hooks.md` — Event listener callback errors.
