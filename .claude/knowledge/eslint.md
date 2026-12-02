# ESLint

## `react-hooks/refs` does not fire on `ref.current` reads inside a `useLayoutEffect` callback

**Verified at:** eslint-plugin-react-hooks 7.1.1, `reactHooks.configs.flat.recommended` as configured in app/eslint.config.js

**Citation:** [spec-writer_30: ran `npx eslint src/scratch-typographic-probe.ts` from `app/` against a disposable hook that declares `useRef<HTMLInputElement | null>(null)` plus a second `useRef<number | null>(null)`, reads both `.current` values at the top of a dependency-array-less `useLayoutEffect`, writes one of them, and calls `input.setSelectionRange(...)` — observed exit code 0, no diagnostics; `npx tsc --noEmit` over the same file reported nothing under `strict`, `noUnusedLocals`, `noUnusedParameters`, `erasableSyntaxOnly`, and `exactOptionalPropertyTypes`]

`react-hooks/refs` targets ref access during render only — reading and writing `ref.current` inside an effect callback (including `useLayoutEffect`) is not flagged. A `useLayoutEffect` that only performs imperative DOM work (caret placement via `setSelectionRange`, focus, scroll) triggers neither this rule nor `react-hooks/set-state-in-effect` and needs no suppression. A `useLayoutEffect` with no dependency array — intentionally running after every render — is likewise not flagged by `react-hooks/exhaustive-deps`.

## `react-hooks/set-state-in-effect` fires on a `setState` of `editor.getRootElement()` written directly at a `useEffect` callback's top level, but not on one nested inside a listener/subscription callback registered within that effect

**Verified at:** eslint-plugin-react-hooks 7.1.1, `reactHooks.configs.flat.recommended` as configured in app/eslint.config.js

**Citation:** [spec-writer_16: ran `npx eslint` from `app/` against a disposable component calling `setAnchorElem(editor.getRootElement())` directly at a `useEffect`'s top level — observed exit code 1, `react-hooks/set-state-in-effect` error "Avoid calling setState() directly within an effect"; ran the same tool against the same component rewritten to `useEffect(() => editor.registerRootListener((root) => { setAnchorElem(root); }), [editor])` — observed exit code 0, no diagnostics; `npx tsc --noEmit` reported nothing for either version]

A value with no synchronous source is captured by subscribing to the external system and calling `setState` inside the callback. For Lexical's editor root element that is `editor.registerRootListener`, which the doc comment of `getRootElement()` names.

## `react-hooks/set-state-in-effect` does not report a synchronous `setState` of a width read from a ref's element inside a `useLayoutEffect` or a `useEffect`, while it reports one of a constant in a `useLayoutEffect`

**Verified at:** eslint-plugin-react-hooks 7.1.1, `reactHooks.configs.flat.recommended` as configured in app/eslint.config.js — 2026-12-02
**Citation:** [implement_16: ran `npx eslint` in `app/` on a disposable hook calling `setWidth(element.getBoundingClientRect().width)` in a `useLayoutEffect`, `element` read from `ref.current` — observed no `react-hooks/set-state-in-effect` report; ran it on a hook calling `setWidth(1)` there — observed that error], [implement_17: ran the same on the geometry hook with `useEffect` in place of `useLayoutEffect` — observed no `react-hooks/set-state-in-effect` report]

Only these three shapes were checked, and the rule's source was not read.

## Flat config local/inline plugin rules require ESM `export default`, not CommonJS `module.exports`, in a `"type": "module"` project

**Verified at:** eslint 10.15.0 — 2026-11-27
**Citation:** [implement_4: ran `app/node_modules/.bin/eslint probe.js` in a `mktemp -d` directory whose `package.json` declares `"type": "module"` and whose `eslint.config.js` imports a rule file using `module.exports = {...}` — observed `SyntaxError: The requested module './eslint-rules/cjs-rule.js' does not provide an export named 'default'`; with the rule file rewritten to `export default {...}` the same run exited 0]

A local ESLint rule file registered via flat config's `plugins: { local: { rules: { 'rule-name': ruleModule } } }` must use `export default { meta, create }` when the file is loaded under `"type": "module"`. With `module.exports = {...}`, the config's default import of the file fails with a missing-default-export `SyntaxError`.

## `context.sourceCode.getAllComments()` returns `ast.comments`; comment nodes have `.type` (`'Line'` \| `'Block'`, or `'Shebang'` for a hashbang line), `.value`, `.loc`

**Verified at:** eslint 10.15.0 — 2026-11-27
**Citation:** [implement_5: `app/node_modules/eslint/lib/languages/js/source-code/source-code.js:412-418,503-505` — a file with a hashbang gets `ast.comments[0].type = "Shebang"`, and `getAllComments() { return this.ast.comments; }`; `app/node_modules/.pnpm/@types+estree@1.0.9/node_modules/@types/estree/index.d.ts:60-63` — `Comment.type: "Line" | "Block"` and `value: string`] [implement_6: `app/node_modules/eslint/lib/rules/capitalized-comments.js:170-183,216,282,318-322` — reads `comment.loc`, `comment.value` and `comment.type`, and its `Program` handler scans `sourceCode.getAllComments()`, filtering out `"Shebang"`]

A rule that scans every comment of a file reads them from `sourceCode.getAllComments()`, as `capitalized-comments` does in its `Program` handler.

## `context.sourceCode.getTokenBefore(comment, { includeComments: true })` returned, for `//` comments, the comment or punctuator right before one, and `null` before a comment that opens the file

**Verified at:** eslint 10.15.0 — 2026-11-27
**Citation:** [implement_15: ran `app/node_modules/.bin/eslint -f json probe.js` in a `mktemp -d` directory whose disposable config's rule calls `getTokenBefore(comment, { includeComments: true })` in a `Program:exit` handler on every comment `getAllComments()` returns, on a file holding the lines `// a`, `// b` and `const x = 1; // c` — observed `null` before comment `a`, the `Line` comment `a` before `b`, and the `;` punctuator before `c`]

For the second of two `//` comments on adjacent lines it returned the first, so a rule can tell that no code token sits between them.

## Core `multiline-comment-style` rule does not detect manually-wrapped single-sentence comments — it only enforces block-vs-line comment style consistency, and is deprecated

**Verified at:** eslint 10.6.0
**Citation:** [type declaration read: `node_modules/eslint/lib/types/rules.d.ts` — `"multiline-comment-style": Linter.RuleEntry<["starred-block" | "bare-block" | "separate-lines"]>`, marked `@deprecated since 8.53.0`, superseded by `@stylistic/eslint-plugin` (not installed in this repo)]

No ESLint core or already-installed plugin rule (`@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`) detects a single sentence manually split across consecutive `//` line comments — `multiline-comment-style`'s three options only govern which comment *form* to use (JSDoc-style block, bare block, or separate `//` lines), not whether a line comment's content is grammatically complete on its own line. A rule targeting this pattern must be custom-written.

## An inline arrow `component` in a TanStack `createFileRoute` options object passes this project's lint config, including `reactRefresh.configs.vite()`

**Verified at:** eslint-plugin-react-refresh 0.5.8, as configured in app/eslint.config.js — 2026-11-27
**Citation:** [implement_7: ran `npx eslint 'src/routes/adventure.$adventureId.npcs.tsx'` from `app/`, a route file whose only export is `Route` and whose `component` is an inline arrow rendering a screen with a static prop — observed exit code 0, no diagnostics; ran `npx eslint --print-config` on the same file — observed `react-refresh/only-export-components` at severity 2]

A route file whose only export is `Route` may declare its `component` as an unexported inline arrow that renders a screen with a static prop (e.g. `component: () => <Screen entityType='npcs' />`); `react-refresh/only-export-components` does not flag it, so a per-route static prop needs no separately exported wrapper component.

## `react-hooks/exhaustive-deps` requires the mutation object itself, not its `.mutate`, in the dependencies of a `useMemo` whose callback calls `updateMutation.mutate(...)`

**Verified at:** eslint-plugin-react-hooks 7.1.1, `reactHooks.configs.flat.recommended` as configured in app/eslint.config.js, run 2026-09-19

**Citation:** [spec-writer_55: ran `npx eslint` on a scratch copy of a data-access hook whose `useMemo` callback calls `updateMutation.mutate({ id, data })` inside a nested callback — observed "React Hook useMemo has a missing dependency: 'updateMutation'" with `[]`, and no finding with `[updateMutation]`]

The memo is therefore keyed on `updateMutation`, which `useMutation` rebuilds on every render (`.claude/knowledge/tanstack-query.md`), so it recomputes each time.

## `@typescript-eslint/no-invalid-void-type` rejects `void` as the type argument of `Promise.withResolvers<void>()`

**Verified at:** typescript-eslint 8.70.0, `tseslint.configs.strictTypeChecked` as configured in app/eslint.config.js, run 2026-09-21
**Citation:** [implement_1: ran `npx eslint .` from `app/` with `const firstUpsertDone = Promise.withResolvers<void>();` in `services/__tests__/syncService.test.ts` — observed `error  void is only valid as a return type or generic type argument  @typescript-eslint/no-invalid-void-type` on that type argument; with `Promise.withResolvers<null>()` and `resolve(null)` the run reported no problems]

Although the message names generic type arguments as allowed, this config flags `void` in the type argument of a `Promise.withResolvers` call. A deferred used only as a signal, whose value is never read, therefore takes a non-`void` type argument such as `null` and is resolved with that value.

## `eslint-plugin-import-x` 4.17.1 declares ESLint 10 in its peer range and exports the plugin both as the default export and as the named export `importX`

**Verified at:** eslint-plugin-import-x 4.17.1
**Citation:** [architect_2: ran `npm view eslint-plugin-import-x version peerDependencies` — observed `4.17.1`, peers `eslint: '^8.57.0 || ^9.0.0 || ^10.0.0'`, `@typescript-eslint/utils: '^8.56.0'`, `eslint-import-resolver-node: '*'`] [spec-writer_1: https://unpkg.com/eslint-plugin-import-x@4.17.1/lib/index.d.ts]

The declarations contain `export default plugin` and `export { …, plugin as importX, … }`, and also export `createNodeResolver`. The plugin object carries `meta`, `rules`, `configs` and `flatConfigs`.

## `import-x/no-cycle` ignores TypeScript type-only imports and is documented as computationally expensive, with `maxDepth` and `ignoreExternal` to limit its cost

**Verified at:** <https://github.com/un-ts/eslint-plugin-import-x/blob/master/docs/rules/no-cycle.md>, 2026-09-30 (default-branch docs; the latest release that day was 4.17.1)
**Citation:** [architect_3: https://github.com/un-ts/eslint-plugin-import-x/blob/master/docs/rules/no-cycle.md] [architect_2: ran `npm view eslint-plugin-import-x version` — observed `4.17.1`]

The docs state that the rule "ensures that there is no resolvable path back to this module via its dependencies", that it ignores type-only imports in Flow and TypeScript, and that it is "comparatively computationally expensive". `maxDepth` limits the depth checked, and `ignoreExternal: true` stops it from expanding into external modules.

## `eslint-import-resolver-typescript` 4.4.5 provides `createTypeScriptImportResolver` for the `import-x/resolver-next` setting, and its README lists using tsconfig `paths` among its features

**Verified at:** <https://github.com/import-js/eslint-import-resolver-typescript/blob/master/README.md>, 2026-09-30 (default-branch README; the latest release that day was 4.4.5)
**Citation:** [spec-writer_2: https://github.com/import-js/eslint-import-resolver-typescript/blob/master/README.md] [spec-writer_3: ran `npm view eslint-import-resolver-typescript version` — observed `4.4.5`]

The README's import-x example passes it as `settings: { 'import-x/resolver-next': [createTypeScriptImportResolver({ … })] }` and lists "Use `paths` defined in `tsconfig.json`" among its features. Without a `project` option it uses "`<root>/tsconfig.json` or `<root>/jsconfig.json` by default"; `project` accepts a folder path, a glob, or an array of either. Whether `paths` aliases resolve under a tsconfig with a `references` entry was observed in this repository and is recorded in the entry headed "With `createTypeScriptImportResolver`, a tsconfig whose `references` entry names a second config failed to resolve each tested `paths` alias, …".

## A `no-restricted-imports` glob that flags a relative reach into another module's `components/` folder also flags a module's own imports of the same textual shape

**Verified at:** eslint 10.10.0
**Citation:** [spec-writer_4: ran `npx eslint --rule '{"no-restricted-imports":["error",{"patterns":[{"group":["@/components/*/*","**/components/*/*"]}]}]}'` from `app/` on disposable probe files — observed errors on `'../components/GlassPanel/GlassPanel'` and `'@/components/GlassPanel/GlassPanel'` in `src/screens/`, and on the same-module import `'../components/AvatarCell/AvatarCell'` inside `src/components/SortableList/components/SortableListItem/helper/`] [architect_4: https://eslint.org/docs/latest/rules/no-restricted-imports]

The probe files were deleted after the run. A `**/`-prefixed `group` glob does flag relative specifiers, but in the probe it flagged the owning module's own import exactly as it flagged a cross-module one. The docs also state that a negation pattern cannot re-include a subdirectory of a parent directory that is already excluded.

## An ESLint 10 rule `context` exposes `filename`, `physicalFilename`, `cwd`, `sourceCode` and `options`, and `sourceCode.parserServices` defaults to `{}`

**Verified at:** eslint 10.10.0 (@eslint/core 1.2.1)
**Citation:** [spec-writer_5: `app/node_modules/.pnpm/eslint@10.10.0_jiti@2.7.0_supports-color@7.2.0/node_modules/@eslint/core/dist/cjs/types.d.cts:246` `cwd: string`, `:250` `filename: string`, `:254` `physicalFilename: string`, `:258` `sourceCode`, `:274` `options`; the `@eslint/core` version is `1.2.1` in that directory's `package.json`] [spec-writer_6: `app/node_modules/eslint/lib/languages/js/source-code/source-code.js:356` — `this.parserServices = parserServices || {};`]

`context.filename` is typed `string`. When a parser supplies no services, `parserServices` is the empty object, so `parserServices.program` is absent; under typescript-eslint without type information, `program` is present but `null` (see the next entry).

## With type information, typescript-eslint parser services carry `program: ts.Program`; without it, `program` is `null`

**Verified at:** @typescript-eslint/typescript-estree 8.70.0
**Citation:** [spec-writer_7: `app/node_modules/.pnpm/@typescript-eslint+typescript-estree@8.70.0_supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/typescript-estree/dist/parser-options.d.ts:205-216`]

Both are the declared interfaces `ParserServicesWithTypeInformation` and `ParserServicesWithoutTypeInformation`; these are type-level facts, not observed behavior.

## `unrs-resolver`'s postinstall, a native dependency of `eslint-import-resolver-typescript`, does nothing when the platform binding is installed; it only falls back to an `npm install` of the binding when that optional dependency is missing

**Verified at:** eslint-import-resolver-typescript 4.4.5, unrs-resolver 1.12.2, napi-postinstall 0.3.4
**Citation:** [claude_2: `app/node_modules/.pnpm/unrs-resolver@1.12.2/node_modules/unrs-resolver/postinstall.js` — `require("napi-postinstall")`, then calls its `checkAndPreparePackage`; `app/node_modules/.pnpm/napi-postinstall@0.3.4/node_modules/napi-postinstall/lib/index.js:175-230` — for each native target it `require.resolve`s the `@unrs/resolver-binding-<target>` package and `break`s on success, and only on failure calls `installUsingNPM`] [implement_5: `app/node_modules/.pnpm/eslint-import-resolver-typescript@4.4.5_eslint-plugin-import-x@4.17.1_@typescript-eslin_0b9adefa2acb2051aa1ace9a126a731d/node_modules/eslint-import-resolver-typescript/package.json:63` — `"unrs-resolver": "^1.7.11"`; `app/node_modules/.pnpm/unrs-resolver@1.12.2/node_modules/unrs-resolver/package.json:65` — the `@unrs/resolver-binding-<target>` packages under `optionalDependencies`] [implement_6: ran `ls app/node_modules/.pnpm` after `pnpm add` on macOS arm64 — observed only `@unrs+resolver-binding-darwin-arm64@1.12.2` among the bindings; with `unrs-resolver: false` under `allowBuilds` in `app/pnpm-workspace.yaml`, ran `pnpm install` from `app/` — observed exit code 0, then `npx eslint .` resolved every import through the resolver with no `import-x/no-unresolved` report]

The platform binding is installed as an optional dependency, so denying the script through pnpm's `allowBuilds` setting (`.claude/knowledge/pnpm.md`) removes only that network fallback.

## `createTypeScriptImportResolver` passes `references: 'auto'` to `unrs-resolver` for every tsconfig, and its declared option types admit no other value

**Verified at:** eslint-import-resolver-typescript 4.4.5, unrs-resolver 1.12.2
**Citation:** [implement_1: `app/node_modules/.pnpm/eslint-import-resolver-typescript@4.4.5_eslint-plugin-import-x@4.17.1_@typescript-eslin_0b9adefa2acb2051aa1ace9a126a731d/node_modules/eslint-import-resolver-typescript/lib/index.js:81-89` — before building each `ResolverFactory` it sets `tsconfig: { references: 'auto', ...options.tsconfig, configFile: tsconfigPath }`; `app/node_modules/.pnpm/eslint-import-resolver-typescript@4.4.5_eslint-plugin-import-x@4.17.1_@typescript-eslin_0b9adefa2acb2051aa1ace9a126a731d/node_modules/eslint-import-resolver-typescript/lib/normalize-options.js:70` — `{ references: references ?? 'auto', configFile }`, where `references` is read from the `tsconfig` option; `app/node_modules/.pnpm/eslint-import-resolver-typescript@4.4.5_eslint-plugin-import-x@4.17.1_@typescript-eslin_0b9adefa2acb2051aa1ace9a126a731d/node_modules/eslint-import-resolver-typescript/lib/types.d.ts:2` — the resolver's options type extends `unrs-resolver`'s `NapiResolveOptions`; `app/node_modules/.pnpm/unrs-resolver@1.12.2/node_modules/unrs-resolver/index.d.ts:89` — `NapiResolveOptions.tsconfig?: 'auto' | TsconfigOptions`; `app/node_modules/.pnpm/unrs-resolver@1.12.2/node_modules/unrs-resolver/index.d.ts:297-311` — `TsconfigOptions.references?: 'auto'`]

In the object `index.js` builds, `references` can be overridden only by the spread of `options.tsconfig`, and `tsconfig.references` admits only `'auto'` or unset, which becomes `'auto'`.

## With `createTypeScriptImportResolver`, a tsconfig whose `references` entry names a second config failed to resolve each tested `paths` alias, while an `extends`-only copy of it resolved them

**Verified at:** eslint-import-resolver-typescript 4.4.5, unrs-resolver 1.12.2, eslint-plugin-import-x 4.17.1, eslint 10.10.0
**Citation:** [implement_2: ran `npx eslint --rule '{"import-x/no-unresolved":"warn"}' src/components/TextEditor/components/MentionBadge/MentionBadge.tsx` from `app/`, with `project` set to `app/tsconfig.json` (which declares `@/*`, `@domain` and other `paths` and has `"references": [{ "path": "./tsconfig.node.json" }]`) — observed `Unable to resolve path to module` on `@/providers`, `@/types`, `@/util`, `@domain` and `@/data-access-layer`; with `project` set to a file in `app/` beside `tsconfig.json`, holding only `{ "extends": "./tsconfig.json" }`, which inherits `paths` but not `references`, the same run reported no problems]

Why `references` suppresses `paths` was not established, only that it did with this layout. Pointing the resolver's `project` at an `extends`-only tsconfig is the workaround the observation supports.

## `eslint-plugin-import-x` ignores a dependency whose extension is neither in `import-x/extensions` (default `.js`, `.mjs`, `.cjs`) nor in any `import-x/parsers` list

**Verified at:** eslint-plugin-import-x 4.17.1
**Citation:** [implement_3: `app/node_modules/.pnpm/eslint-plugin-import-x@4.17.1_@typescript-eslint+utils@8.70.0_eslint@10.10.0_jiti@2.7.0_e509997355fcdabbf0346b63c207d135/node_modules/eslint-plugin-import-x/lib/utils/ignore.js:14-27` — `getFileExtensions` builds the valid set from `settings['import-x/extensions'] || ['.js', '.mjs', '.cjs']` and adds every extension listed under `settings['import-x/parsers']`; `:28-31` — `ignore()` returns `true` when `hasValidExtension` fails; `app/node_modules/.pnpm/eslint-plugin-import-x@4.17.1_@typescript-eslint+utils@8.70.0_eslint@10.10.0_jiti@2.7.0_e509997355fcdabbf0346b63c207d135/node_modules/eslint-plugin-import-x/lib/config/flat/typescript.js` — the `typescript` preset's `settings` set `'import-x/extensions'` to `.ts`, `.tsx`, `.cts`, `.mts`, `.js`, `.jsx`, `.cjs`, `.mjs` and `'import-x/parsers'` to `{ '@typescript-eslint/parser': ['.ts', '.tsx', '.cts', '.mts'] }`; `app/node_modules/.pnpm/eslint-plugin-import-x@4.17.1_@typescript-eslint+utils@8.70.0_eslint@10.10.0_jiti@2.7.0_e509997355fcdabbf0346b63c207d135/node_modules/eslint-plugin-import-x/lib/index.js:137` — that file is exposed as `flatConfigs.typescript`]

A config that registers the plugin without the `flatConfigs.typescript` preset and sets neither setting has only `.js`, `.mjs` and `.cjs` as valid dependency extensions.

## `import-x/no-cycle` reported no cycle through `.ts` or `.tsx` files until `import-x/extensions` and `import-x/parsers` listed those extensions

**Verified at:** eslint-plugin-import-x 4.17.1
**Citation:** [implement_4: ran `npx eslint .` from `app/` with `import-x/no-cycle` enabled, on this repository's `app/` source at commit 245a4168, which has import cycles through `.ts` and `.tsx` barrel files, with `createTypeScriptImportResolver` as `import-x/resolver-next` and its `project` pointed at a file beside `app/tsconfig.json` holding only `{ "extends": "./tsconfig.json" }`, so every `paths` alias resolved — observed no `import-x/no-cycle` warning with neither setting, and a warning on each cycle member with `'import-x/extensions': ['.ts', '.tsx', '.js']` and `'import-x/parsers': { '@typescript-eslint/parser': ['.ts', '.tsx'] }`]

Only "neither setting" and "both settings" were run; either setting alone was not tested.

## typescript-eslint 8.71.0 throws `typescript-eslint does not support TS 7.0.` from a `versionMajor >= 7` guard that runs as the module loads, and the same error message appears in its parser and eslint-plugin packages

**Verified at:** typescript-eslint 8.71.0, @typescript-eslint/parser 8.71.0, @typescript-eslint/eslint-plugin 8.71.0 — 2026-10-01
**Citation:** [dependency-update_9: app/node_modules/typescript-eslint/dist/index.js:42-52 — reads `const [versionMajor, _versionMinor] = ts.versionMajorMinor` followed by `if (versionMajor >= 7) { … throw new Error('typescript-eslint does not support TS 7.0.'); }` at module top level; ran `grep -c "does not support TS 7"` over the installed `@typescript-eslint/parser` and `@typescript-eslint/eslint-plugin` `dist/index.js` — observed 2 matches in each, which locates the message in both but was not read far enough to confirm the surrounding condition is identical]

The comparison is `>= 7`, so it covers TypeScript 7.1 and later as well as 7.0. It runs when the module is imported rather than per linted file, so loading a config that imports typescript-eslint is enough to trigger it.

## typescript-eslint declared `typescript: ">=4.8.4 <6.1.0"` at its latest 8.71.0 and at its 8.71.1-alpha.2 canary, with no 9.x published

**Verified at:** typescript-eslint registry state — 2026-10-01
**Citation:** [dependency-update_10: ran `pnpm view typescript-eslint@8.71.0 peerDependencies --json` from `app/` — observed `{"eslint":"^8.57.0 || ^9.0.0 || ^10.0.0","typescript":">=4.8.4 <6.1.0"}`] [research-typescript-7_3: ran `pnpm view typescript-eslint dist-tags` — observed `{canary: 8.71.1-alpha.2, rc-v8: 8.0.0-alpha.62, latest: 8.71.0}`] [research-typescript-7_4: ran `pnpm view typescript-eslint@8.71.1-alpha.2 peerDependencies` — observed the same `typescript` range] [research-typescript-7_5: ran `pnpm view typescript-eslint versions --json` reduced to leading major versions 8 and 9 — observed only 8, with the 8 match serving as the positive control]

This records registry state on that date, not a permanent property. Re-run `pnpm view typescript-eslint peerDependencies` before concluding that TypeScript 7 is still unsupported.

## `@typescript-eslint/typescript-estree` checks the loaded compiler's `ts.version` against `SUPPORTED_TYPESCRIPT_VERSIONS = '>=4.8.4 <6.1.0'`, and its unsupported-version path throws on `behavior === 'error'`, returns silently on `'ignore'`, and otherwise logs a warning

**Verified at:** @typescript-eslint/typescript-estree 8.71.0 — 2026-10-01
**Citation:** [dependency-update_11: app/node_modules/.pnpm/@typescript-eslint+typescript-estree@8.71.0_supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/typescript-estree/dist/parseSettings/warnAboutTSVersion.js:47,53-55,74-82 — reads `exports.SUPPORTED_TYPESCRIPT_VERSIONS = '>=4.8.4 <6.1.0'`, `const ACTIVE_TYPESCRIPT_VERSION = ts.version;` with `semver.satisfies(ACTIVE_TYPESCRIPT_VERSION, …)`, and `handleUnsupportedTSVersion(parseSettings, behavior, passedLoggerFn)` returning early when the version satisfies the range or `behavior === 'ignore'`, throwing a built message when `behavior === 'error'`, and otherwise falling through to a logged warning; same package `dist/parser-options.d.ts:74` — reads `onUnsupportedTypeScriptVersion?: 'error' | 'ignore' | 'warn';`]

The check reads the compiler actually loaded, so it reports on the compiler in use rather than on any declared range. `onUnsupportedTypeScriptVersion` is optional in the declared type, and which value the parser passes when a config omits it was not traced here. This package is a transitive dependency with no top-level `node_modules/@typescript-eslint/typescript-estree` path, and the `.pnpm` directory name above embeds the TypeScript version it was installed against, so that path changes when TypeScript moves.

## typescript-eslint 8.71.0's `strictTypeChecked` export is the plugin's `flat/strict-type-checked` config, which sets `@typescript-eslint/no-unnecessary-condition` and `@typescript-eslint/no-misused-promises` to `error`

**Verified at:** typescript-eslint 8.71.0 (`@typescript-eslint/eslint-plugin` 8.71.0)
**Citation:** [spec-writer_1: app/node_modules/typescript-eslint/dist/index.js:133 — `strictTypeChecked: raw_plugin_1.default.flatConfigs['flat/strict-type-checked']`] [spec-writer_2: app/node_modules/.pnpm/@typescript-eslint+eslint-plugin@8.71.0_@typescript-eslint+parser@8.71.0_eslint@10.11.0_694f5ce9f86d10130f7c448aabb61df1/node_modules/@typescript-eslint/eslint-plugin/dist/configs/flat/strict-type-checked.js:50,61 — `'@typescript-eslint/no-misused-promises': 'error'`, `'@typescript-eslint/no-unnecessary-condition': 'error'`]

A configuration that includes `tseslint.configs.strictTypeChecked` and no later override of these two rules has both set to `error`.

## `react-hooks/refs` reports every read of a props object once one of its properties is rendered as a JSX `ref` attribute, with the property named `ref` or `anchor`, and passes when the ref arrives as its own prop

**Verified at:** eslint-plugin-react-hooks 7.1.1
**Citation:** [implement_1: ran npx eslint src/components/ReorderableNavList on a `newItem: { label; onClick; ref }` prop rendered as `ref={newItem.ref}` — observed four react-hooks/refs errors on `newItem &&`, `newItem.ref`, `newItem.label` and `newItem.onClick`; the same file with the field renamed `anchor` — observed the same four errors; the same file with `newItem: { label; onClick }` plus a separate prop `newItemRef` rendered `ref={newItemRef}` — observed exit 0] [implement_2: app/node_modules/eslint-plugin-react-hooks/cjs/eslint-plugin-react-hooks.development.js:43904-43912 — a JSX attribute named `ref` forces its value to the `BuiltInUseRefId` object type when `enableTreatRefLikeIdentifiersAsRefs` is set]

The type inference keys on the JSX attribute name, not on the property name, so renaming the field does not help. Why the parent object's other properties are reported as well was not traced, so the observed rule is: pass a ref to a component as its own top-level prop, never as a field of an object prop.

## `no-restricted-syntax` under ESLint 10.15.0 accepts esquery selectors with a complex selector list inside `:not()`, `.field` child selectors and `:function`, such as `Identifier[name='undefined']:not(BinaryExpression > Identifier, SwitchCase > Identifier.test)`, `VariableDeclarator > Identifier.id > TSTypeAnnotation > TSUnionType > TSUndefinedKeyword` and `:function > TSTypeAnnotation.returnType TSUndefinedKeyword`

**Verified at:** eslint 10.15.0, typescript-eslint 8.73.0 — 2026-11-27
**Citation:** [implement_1: ran `app/node_modules/.bin/eslint --no-config-lookup -c probe.config.mjs -f json b.ts` from a `mktemp -d` directory, with a disposable flat config setting exactly those three selectors under `tseslint.parser`, against a disposable file — observed one report each on `const a = undefined`, `let b: string | undefined`, an arrow function's `: string | undefined` return type, an async arrow function's `: Promise<string | undefined>` return type, a function declaration's and a function expression's `: string | undefined` return type, `x ?? undefined`, `[undefined]`, `{ k: undefined }`, `return undefined` and `fn(undefined, x)`, and none on `a !== undefined`, `case undefined:`, a parameter typed `string | undefined` or a type literal member `m?: string | undefined`]

`:function` matched function declarations, arrow functions and function expressions in that run.

## The `parser` that `typescript-eslint` exports takes its `parseForESLint` from `@typescript-eslint/parser`, which declares `parseForESLint(code, parserOptions?)` as returning `{ ast, scopeManager, services, visitorKeys }`

**Verified at:** typescript-eslint 8.71.0, @typescript-eslint/eslint-plugin 8.71.0, @typescript-eslint/parser 8.71.0 — 2026-10-19
**Citation:** [claude_2: `app/node_modules/typescript-eslint/dist/index.js:55` — `require("@typescript-eslint/eslint-plugin/use-at-your-own-risk/raw-plugin")`, and `:60` — `exports.parser = raw_plugin_1.default.parser`; `app/node_modules/.pnpm/@typescript-eslint+eslint-plugin@8.71.0_@typescript-eslint+parser@8.71.0_eslint@10.11.0_694f5ce9f86d10130f7c448aabb61df1/node_modules/@typescript-eslint/eslint-plugin/dist/raw-plugin.js:38` — `require("@typescript-eslint/parser")`, and `:66-68` — the exported `parser` object's `parseForESLint: parserBase.parseForESLint`] [claude_3: `app/node_modules/.pnpm/@typescript-eslint+parser@8.71.0_eslint@10.11.0_jiti@2.7.0_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/parser/dist/parser.d.ts:14-18` — `interface ParseForESLintResult` with `ast`, `scopeManager`, `services`, `visitorKeys`, and `:21` — `parseForESLint(code: string | ts.SourceFile, parserOptions?: ParserOptions | null): ParseForESLintResult`; `app/node_modules/typescript-eslint/dist/index.d.ts:5` — `export declare const parser: CompatibleParser;`, and `app/node_modules/typescript-eslint/dist/compatibility-types.d.ts:1-6` — `CompatibleParser` declares only `parseForESLint(text: string): { ast: unknown; scopeManager: unknown }`]

The `CompatibleParser` type under which `typescript-eslint` declares the export hides the options parameter and the `services` and `visitorKeys` members.

## typescript-eslint 8.71.0's `strictTypeChecked` sets `@typescript-eslint/only-throw-error` and `@typescript-eslint/prefer-promise-reject-errors` to `error` with their defaults, under which a thrown `unknown` passes and a rejection with an `unknown` is reported

**Verified at:** typescript-eslint 8.71.0, read 2026-10-20
**Citation:** [spec-writer_4: app/node_modules/.pnpm/@typescript-eslint+eslint-plugin@8.71.0_@typescript-eslint+parser@8.71.0_eslint@10.11.0_694f5ce9f86d10130f7c448aabb61df1/node_modules/@typescript-eslint/eslint-plugin/dist/configs/flat/strict-type-checked.js:87,91-92 — `'@typescript-eslint/only-throw-error': 'error'`, `'prefer-promise-reject-errors': 'off'`, `'@typescript-eslint/prefer-promise-reject-errors': 'error'`] [spec-writer_5: the same package's dist/rules/only-throw-error.js:84-86 — defaults `allowRethrowing: true`, `allowThrowingAny: true`, `allowThrowingUnknown: true`; dist/rules/prefer-promise-reject-errors.js:47-48 — defaults `allowThrowingAny: false`, `allowThrowingUnknown: false`]

Under this project's config a `throw` of a value typed `string` is reported in any function, a `throw` of a value typed `unknown` is not, and `Promise.reject(value)` or `reject(value)` inside a `new Promise` executor is reported unless `value` is an `Error`, whatever its declared type.

## typescript-eslint 8.73.0's `no-restricted-imports` accepts `allowTypeImports` on `paths` and `patterns` entries and visits `ImportDeclaration`, `ExportNamedDeclaration[source]`, `ExportAllDeclaration` and `TSImportEqualsDeclaration` but not `ImportExpression`; ESLint 10.15.0's core rule visits the same four

**Verified at:** typescript-eslint 8.73.0, eslint 10.15.0, read 2026-11-27
**Citation:** [implement_8: `app/node_modules/.pnpm/@typescript-eslint+eslint-plugin@8.73.0_*/node_modules/@typescript-eslint/eslint-plugin/dist/rules/no-restricted-imports.js:23-24,40,66,217-233` — `allowTypeImports` on `paths` and `patterns`; visits `ImportDeclaration`, `ExportNamedDeclaration[source]`, `ExportAllDeclaration`, `TSImportEqualsDeclaration`, no `ImportExpression` in the file] [implement_9: `app/node_modules/eslint/lib/rules/no-restricted-imports.js:857-888` — visits `ImportDeclaration`, `ExportNamedDeclaration` with a source, `ExportAllDeclaration` and `TSImportEqualsDeclaration`, no `ImportExpression` in the file]

A dynamic `import()` of a restricted module passes both rules, and a `vi.mock('<module>', …)` call is not an import declaration either.

## `eslint-plugin-import-x` 4.17.1's `no-restricted-paths` resolves a zone's `except` entries against that zone's `from` path, each of which must stay inside `from`

**Verified at:** eslint-plugin-import-x 4.17.1, read 2026-10-20
**Citation:** [code-reviewer_4: `app/node_modules/.pnpm/eslint-plugin-import-x@4.17.1_*/node_modules/eslint-plugin-import-x/lib/rules/no-restricted-paths.js:142` — `absoluteExceptionPaths = zoneExcept.map(exceptionPath => path.resolve(absoluteFrom, exceptionPath))`] [implement_9: the same file :139-146 — `isPathRestricted` tests `containsPath(absoluteImportPath, absoluteFrom)`, every exception must satisfy `isValidExceptionPath(absoluteFrom, …)`, and an import inside an exception path is not reported]

A zone `{ from: './dev-data-server', except: ['./protocol.ts'] }` exempts `dev-data-server/protocol.ts`, written relative to the zone's folder rather than to `basePath`.

## `react-hooks/set-state-in-render` does not fire on a `setState` call guarded by a comparison in a hook's render body, and fires on an unconditional one, under this project's `eslint.config.js`

**Verified at:** eslint-plugin-react-hooks 7.1.1, eslint 10.11.0, ran 2026-10-29
**Citation:** [spec-writer_1: ran `npx eslint src/screens/encounter/hooks/scratchSelection.ts` from `app/` on a hook with two render-phase `if (… !== …) { setX(…) }` blocks and an Escape `keydown` effect — observed only `local/no-unused-exports` on its two exports; `tsc --noEmit` exit 0] [spec-writer_2: ran `npx eslint src/screens/encounter/hooks/scratchControl.ts` on a hook calling `setValue(1)` unconditionally in its body — observed `react-hooks/set-state-in-render` "Found setState() in render"]

A render-phase `if (prevInput !== input) { setPrevInput(input); setDerived(…) }` or `if (selectedId !== null && !shownIds.includes(selectedId)) setSelectedId(null)` passes the lint row, so the store-the-previous-value reset needs no suppression.

## `react-hooks/refs` does not fire on a hook that receives a ref object as a parameter and reads `ref.current` inside a `keydown` listener registered in `useEffect`, nor on the component that passes a `useRef` result to it

**Verified at:** eslint-plugin-react-hooks 7.1.1, eslint 10.11.0, ran 2026-10-30
**Citation:** [spec-writer_3: ran `npx eslint src/screens/encounter/hooks/scratchProbeHook.ts src/screens/encounter/scratchProbeScreen.tsx` from `app/` on a hook taking `React.RefObject<HTMLElement | null>` whose effect listener reads `ref.current`, with the ref in the dependency array, and a component calling it with `useRef<HTMLDivElement | null>(null)` also attached as the `ref` of a `div` — observed only `local/no-unused-exports` on the two exports]

The ref reaches the hook as its own argument, as the entry on a props object rendered as a `ref` attribute describes for a ref that arrives as its own prop.

## `react-hooks/static-components` fires on a value returned by a function call rendered as a JSX tag in the same component, and not on a property lookup into a module-level table

**Verified at:** `eslint-plugin-react-hooks` 7.1.1 (installed in `app/`), `hooks.configs.recommended.rules` on `.tsx` files in a disposable mktemp directory, run 2026-11-02
**Citation:** [architect_1: ran `app/node_modules/.bin/eslint --config <probe config> control.tsx call.tsx lookup.tsx final.tsx` from that directory — `control.tsx` (an inline `const Inner = () => <div />`) and `call.tsx` (`const Icon = getIcon(entityType); return <Icon />`) reported `react-hooks/static-components` "Cannot create components during render"; `lookup.tsx` and `final.tsx` (`const Icon = ICONS[entityType ?? 'person']; return <Icon className={className} />`, `ICONS` a module-level object) reported nothing] [implement_15: ran `npx eslint .` from `app/` with `reactHooks.configs.flat.recommended` as `app/eslint.config.js` applies it — observed exit code 0 for `app/src/components/EntityPlaceholderIcon/EntityPlaceholderIcon.tsx`, which renders `const Icon = ENTITY_PLACEHOLDER_ICONS[entityType ?? 'person']; return <Icon className={className} />`]

A component chosen per prop value is written as a lookup into a module-level table, never as a helper that returns the component. The probe used the plugin's `recommended` rule set, not this project's `eslint.config.js`; project-config parity is covered by the lint run over `EntityPlaceholderIcon.tsx`.

## ESLint 10.11.0 reports an unused disable directive as a warning by default, and as an error, failing the run, under `linterOptions.reportUnusedDisableDirectives: 'error'`

**Verified at:** eslint 10.11.0

**Citation:** [feat-leftover-lint_1: `node_modules/eslint/lib/config/default-config.js:62` — `reportUnusedDisableDirectives: 1`] [feat-leftover-lint_2: ran `npx eslint util/zzProbe.ts` from `app/` on a disposable file whose `// eslint-disable-next-line local/no-unused-exports` suppressed nothing, with `reportUnusedDisableDirectives: 'error'` set — observed `error  Unused eslint-disable directive (no problems were reported from 'local/no-unused-exports')` and exit code 1]

Without the option, a disable comment that suppresses nothing yields only a warning, which `npx eslint` without `--max-warnings` lets exit 0. Set to `'error'`, the same comment fails the run.

## ESLint 10.11.0 prints "File ignored because no matching configuration was supplied" as a warning, with exit code 0, for a file no config object matches, and `--no-warn-ignored` removes it

**Verified at:** eslint 10.11.0, installed in `app/`, run 2026-11-10
**Citation:** [implement_1: ran `npx eslint src/styles/global.css` from `app/` — observed `0:0  warning  File ignored because no matching configuration was supplied`, `✖ 1 problem (0 errors, 1 warning)` and exit code 0; ran `npx eslint --no-warn-ignored src/styles/global.css` — observed no output and exit code 0]

A hook that passes staged paths to ESLint without an extension filter needs the flag to stay quiet on a `.css` or `.md` file.

## ESLint 10.11.0 run with no path argument lints the working directory

**Verified at:** eslint 10.11.0, installed in `app/`, run 2026-11-10
**Citation:** [implement_4: ran `app/node_modules/.bin/eslint` with no arguments in a disposable directory holding an `eslint.config.js` that enables `no-debugger` for `**/*.js` and a `probe.js` containing `debugger;` — observed `1:1  error  Unexpected 'debugger' statement  no-debugger` for that file and exit code 1]

A hook that builds a path list for ESLint must skip the run when the list is empty, or ESLint checks the whole directory instead of nothing.

## `@typescript-eslint/no-unsafe-class-instance-assignment` reported a `SqliteDatabase`-shaped value passed to a `Database` parameter, a cast `sd as Database` of such a value and an object literal returned as `Database`, and accepted a four-member `Pick<Database, …>` parameter given the same values

**Verified at:** typescript-eslint 8.73.0, `@tauri-apps/plugin-sql` 2.6.0

**Citation:** [architect_3: ran `npx eslint` on a scratch `b.ts` over `@tauri-apps/plugin-sql@2.6.0` with typescript-eslint 8.73.0 — observed the rule on a `SqliteDatabase`-shaped value passed to a `Database` parameter, on `sd as Database` and on an object literal returned as `Database`; no report for a `Pick<Database, 'path' | 'execute' | 'select' | 'close'>` parameter given the same values]

Only a `Pick`-typed parameter was run, not a `Pick`-typed cast, return or variable.

## `@typescript-eslint/eslint-plugin` 8.73.0's `flat/strict-type-checked` config sets `@typescript-eslint/no-unsafe-class-instance-assignment` to `error`

**Verified at:** @typescript-eslint/eslint-plugin 8.73.0 — 2026-11-26
**Citation:** [sub-feature-implementer_4: `@typescript-eslint/eslint-plugin@8.73.0` `dist/configs/flat/strict-type-checked.js:71` — `'@typescript-eslint/no-unsafe-class-instance-assignment': 'error'`]

The 8.73.0 package's `dist/configs/flat/strict-type-checked.js` lists the rule at `error`.

## `@typescript-eslint/no-unnecessary-type-assertion` reported `sd as unknown as Database` and `x as unknown as Database & { calls: number }`, where `sd` and `x` were structurally assignable to plugin-sql's `Database`

**Verified at:** typescript-eslint 8.73.0, `@tauri-apps/plugin-sql` 2.6.0

**Citation:** [architect_3: ran `npx eslint` on a scratch `b.ts` over `@tauri-apps/plugin-sql@2.6.0` with typescript-eslint 8.73.0 — observed `no-unnecessary-type-assertion` on `sd as unknown as Database` and on `x as unknown as Database & { calls: number }`, where `sd` and `x` are structurally assignable]

So for these two values, a double cast did not leave lint silent.

## Neither `no-unsafe-class-instance-assignment` nor `no-unnecessary-type-assertion` reported `{} as unknown as RenderTexture` for pixi.js's `RenderTexture`

**Verified at:** typescript-eslint 8.73.0, pixi.js 8.23.0

**Citation:** [sub-feature-implementer_3: ran `npx eslint --concurrency=auto . ../scripts` from `app/` on a scratch copy of this repository with typescript-eslint 8.73.0 — observed neither rule on `{} as unknown as RenderTexture`]

The run observed this expression only; why neither rule reported it was not tested.

## `@typescript-eslint/typescript-estree` asks for `minimatch` `^10.2.2` at 8.70.0 and `^11.0.1` at 8.73.0

**Verified at:** @typescript-eslint/typescript-estree 8.70.0 and 8.73.0 — 2026-11-26
**Citation:** [sub-feature-implementer_4: read the `package.json` of both installed copies under `app/node_modules/.pnpm/` — observed those `minimatch` ranges]

An override or advisory that turns on this range has to be checked against each installed copy, since two copies can be installed side by side with different ranges.

## `no-restricted-syntax` under ESLint 10.15.0 accepts comma-separated selector lists, `:not([superClass])`, `:not([typeArguments])`, `[arguments.length=0]` and regex attribute values, matching class declarations and expressions without `extends`, an untyped zero-argument `vi.fn()` and the `React.`-qualified `FC`, `HTMLProps` and `HTMLAttributes` type names

**Verified at:** eslint 10.15.0, typescript-eslint 8.73.0 — 2026-11-27
**Citation:** [implement_2: ran `app/node_modules/.bin/eslint --no-config-lookup -c probe.config.mjs -f json a.tsx` from a `mktemp -d` directory, with a disposable flat config under `tseslint.parser` setting the selectors `ClassDeclaration:not([superClass]), ClassExpression:not([superClass])`, `ClassDeclaration[superClass.name='Error'], ClassExpression[superClass.name='Error'], ClassDeclaration[id.name=/Error$/], ClassExpression[id.name=/Error$/]`, `CallExpression[callee.object.name='vi'][callee.property.name='fn'][arguments.length=0]:not([typeArguments])` and `TSQualifiedName[left.name='React'][right.name=/^(FC|HTMLProps)$|HTMLAttributes$/], TSTypeReference > Identifier.typeName[name=/^(FC|HTMLProps)$|HTMLAttributes$/]` — observed one report on each of `class A {}`, `const B = class {}`, `class X extends Error {}`, `class FooError extends Base {}`, `const C = class extends Error {}`, `const E = class InnerError extends Base {}`, `vi.fn()` and the type references `React.FC`, `React.HTMLProps`, `React.DivHTMLAttributes`, `DivHTMLAttributes`, `FC` and `HTMLProps`, and none on `class Ok extends Base {}`, `const D = class Named extends Base {}`, `vi.fn<() => void>()`, `vi.fn(() => 1)`, `HtmlProps`, `FCProps`, `React.ComponentProps` or a type alias `SessionLoadError`]

`CallExpression[callee.object.name='vi'][callee.property.name='fn'][arguments.length=0]:not([typeArguments])` reports `vi.fn()` and neither `vi.fn<() => void>()` nor `vi.fn(() => 1)`.

## `no-restricted-syntax` under ESLint 10.15.0 reports `type="text"` through `JSXAttribute[value.value='text']` and `type={'text'}` through `JSXAttribute > JSXExpressionContainer > Literal[value='text']`, and neither selector reports the other spelling

**Verified at:** eslint 10.15.0, typescript-eslint 8.73.0 — 2026-11-27
**Citation:** [implement_3: ran `app/node_modules/.bin/eslint --no-config-lookup -c probe.config.mjs -f json c.tsx` from a `mktemp -d` directory twice, the disposable config under `tseslint.parser` with JSX enabled setting `no-restricted-syntax` to `JSXAttribute[value.value='text']` alone and then to `JSXAttribute > JSXExpressionContainer > Literal[value='text']` alone, on a file holding `<input type="text" />` on line 1 and `<input type={'text'} />` on line 2 — observed line 1 only in the first run and line 2 only in the second]

A rule that bans both of these spellings lists both selectors.

## ESLint 10.15.0's core `no-restricted-imports` accepts `allowTypeImports` on `paths` and `patterns` entries, and with it reported value imports and passed `import type` and `import { type X }` of restricted alias and relative specifiers

**Verified at:** eslint 10.15.0 — 2026-11-28
**Citation:** [core-restricted-imports_1: `app/node_modules/eslint/lib/rules/no-restricted-imports.js:68-72,137-141,372-402` — `allowTypeImports` in the `paths` and `patterns` item schemas; type-only checks read `importKind` and `exportKind` on declarations and specifiers] [core-restricted-imports_2: ran `npx vitest run --project node-tooling eslint-rules/__tests__/scoped-rules-canary.test.js` from `app/` at the commit that moved `app/eslint.config.js`'s import restrictions to the core rule — observed one report on each value import of a restricted `@platform`, `@db/*`, `@services/*`, `@/…` or `../../<layer>` specifier and of `@tauri-apps/api/core` in the layer files, and none on `import type { Row } from '@db/session'`, `import { type Service } from '../../services/sessionService'` or `import type { InvokeArgs } from '@tauri-apps/api/core'`]

That run covered only import declarations: value re-exports, an import mixing type and value specifiers and `import x = require()` were not observed under the core rule.

## typescript-eslint 8.73.0's `no-restricted-imports` with `allowTypeImports: true` reported value imports and value re-exports of restricted alias and relative specifiers, and passed an `import type`, an `import { type X }`, an `export type { X }` and an `export { type X }` of restricted specifiers

**Verified at:** typescript-eslint 8.73.0, eslint 10.15.0 — 2026-11-27
**Citation:** [implement_10: ran `app/node_modules/.bin/eslint --no-config-lookup -c probe.config.mjs -f json b.ts` from a `mktemp -d` directory, the disposable config setting `@typescript-eslint/no-restricted-imports` to a `patterns` entry `{ group: ['@/components', '@/components/*', '@/util', '@/util/*', '@db/*', '@domain', '../**/db', '../**/db/**', '../**/src', '../**/src/**'], allowTypeImports: true }` and a `paths` entry `{ name: 'react', allowTypeImports: true }` — observed one report each on value imports of `@/components`, `@/components/Foo/Foo`, `@/util`, `@db/session`, `@domain`, `../../db/session`, `../../../src/components/Foo`, `../db` and `react`, on `export { m } from '@db/x'`, `export * from '../../db/y'`, `import equals = require('@db/equals')` and `import { type K, l } from '@db/mixed'`, and none on `import type` of `@/components/Foo` or `../../db/session`, `import { type X }` of `@/components/Foo`, `../db` or `react`, `export type { w } from '../../db/w'`, `export { type y } from '@db/y'`, imports of `@/types/fcProps.type`, `@/__tests__/support/x`, `./db/x`, `../util/x` or `lexical/src/foo`, or a dynamic `await import('@db/dynamic')`]

An import that mixes a type specifier with a value specifier is reported as a value import.

## Through typescript-eslint 8.73.0's `no-restricted-imports`, the `group` entry `../**/db` also reported `../../db/session`, and the entry `@/components` also reported `@/components/Foo/Foo`

**Verified at:** typescript-eslint 8.73.0, eslint 10.15.0 — 2026-11-27
**Citation:** [implement_11: ran `app/node_modules/.bin/eslint --no-config-lookup -c probe.config.mjs -f json b.ts` from a `mktemp -d` directory four times, the disposable config setting `@typescript-eslint/no-restricted-imports` to one `patterns` entry whose `group` held one string per run, on a file importing `../../db/session`, `../db`, `@/components` and `@/components/Foo/Foo` — observed `../**/db` reporting both relative imports and `../**/db/**` only `../../db/session`; `@/components` reporting both alias imports and `@/components/*` only `@/components/Foo/Foo`]

Run one entry at a time, `../**/db/**` reported only the deeper of the two relative imports, and `@/components/*` only the deeper of the two alias imports.

## Through typescript-eslint 8.73.0's `no-restricted-imports`, the `group` entry `../**/util` reported an import of `../util/own` that resolves to a `util/` folder next to the importing file's own folder

**Verified at:** typescript-eslint 8.73.0, eslint 10.15.0 — 2026-11-27
**Citation:** [implement_12: ran `app/node_modules/.bin/eslint --no-config-lookup -c probe.config.mjs -f json feature/inner/uses.ts` from a `mktemp -d` directory, the disposable config setting `@typescript-eslint/no-restricted-imports` to a `patterns` entry with `group: ['../**/util']`, where `uses.ts` imports `../util/own` and the target is `feature/util/own.ts` — observed a report on the import]

Nothing in that run told the `feature/util/` folder apart from a layer root named `util/`.

## typescript-eslint 8.73.0 marks `@typescript-eslint/no-restricted-imports` deprecated since 8.64.0 and names ESLint's core `no-restricted-imports` as its replacement

**Verified at:** @typescript-eslint/eslint-plugin 8.73.0 — 2026-11-27
**Citation:** [implement_13: `app/node_modules/.pnpm/@typescript-eslint+eslint-plugin@8.73.0_*/node_modules/@typescript-eslint/eslint-plugin/dist/rules/no-restricted-imports.js:138-148` — `meta.deprecated` holds `deprecatedSince: '8.64.0'` and a `replacedBy` entry naming `no-restricted-imports` at `https://eslint.org/docs/latest/rules/no-restricted-imports`]

The deprecated rule's `replacedBy` entry links `https://eslint.org/docs/latest/rules/no-restricted-imports`.

## The `no-restricted-syntax` selectors `TSQualifiedName[left.name='React']` and `TSTypeReference > Identifier.typeName`, each filtered by type name, did not report the type an `interface … extends` clause names directly

**Verified at:** eslint 10.15.0, typescript-eslint 8.73.0 — 2026-11-27
**Citation:** [implement_16: ran `app/node_modules/.bin/eslint --no-config-lookup -c probe.config.mjs -f json d.ts` from a `mktemp -d` directory, the disposable config under `tseslint.parser` setting the one selector `TSQualifiedName[left.name='React'][right.name=/^(FC|HTMLProps)$|HTMLAttributes$/], TSTypeReference > Identifier.typeName[name=/^(FC|HTMLProps)$|HTMLAttributes$/]`, on a file holding `type A = React.HTMLAttributes<El>;`, `type B = React.HTMLAttributes<El> & { a: string };`, `type C = HTMLAttributes<El>;`, `interface P extends React.HTMLAttributes<El> {}` and `interface Q extends HTMLAttributes<El> {}` — observed one report on each of the three type aliases and none on either interface]

The same run reported all three type aliases, the unqualified `type C = HTMLAttributes<El>` among them.

## typescript-eslint 8.73.0's project service did not find `syntax.tsx` beside a `syntax.ts` in a folder `tsconfig.json` includes, so ESLint failed to parse it

**Verified at:** typescript-eslint 8.73.0, typescript 6.0.3, eslint 10.15.0 — 2026-11-27
**Citation:** [implement_17: ran `npx eslint -f json domain/__tsx_probe__` from `app/` on a disposable folder, under `tsconfig.json`'s `domain` include and this project's `eslint.config.js`, holding `syntax.ts`, `syntax.tsx` and `lone.tsx` — observed a fatal `Parsing error: … syntax.tsx was not found by the project service` for `syntax.tsx`, while `syntax.ts` and `lone.tsx` were linted]

A disposable lint fixture therefore gives a `.tsx` file a base name no `.ts` file beside it has.

## ESLint 10.15.0's `ruleFilter` option of the `ESLint` constructor skips the filtered-out rules as each file is linted, while a config that gives a rule an option its schema rejects still fails the lint with a config error

**Verified at:** eslint 10.15.0 — 2026-11-28
**Citation:** [lint-config-mutations_1: `app/node_modules/eslint/lib/linter/linter.js:570` — `if (ruleFilter && !ruleFilter({ ruleId, severity }))` inside the loop that runs a file's configured rules] [lint-config-mutations_2: ran `node scripts/lint-config-mutations.ts` on text edits of `app/eslint.config.js` with a `ruleFilter` keeping only `no-restricted-syntax`, `no-restricted-imports`, `@typescript-eslint/no-restricted-imports`, `import-x/no-restricted-paths`, `local/no-unnormalized-lookup-result` and `local/no-inline-jsx-values` — observed the edit whose `@typescript-eslint/no-restricted-imports` options fail the rule's schema still rejected with `Key "rules": Key "@typescript-eslint/no-restricted-imports"`, and every other edit failing the same number of `app/eslint-rules/__tests__/scoped-rules-canary.test.js` cases as a Vitest run of that test without the filter] [lint-config-mutations_3: ran `ESLint#lintText` with `TIMING=6` and no filter on the canary's `src/data-access-layer/index.ts` text — observed `local/no-constant-argument` 82% and `local/no-unused-exports` 15% of rule time]

The filter changes which rules run, not which config a file resolves to, so a check that reads only some rules' reports can leave out the costly rules it does not read: under this project's config the two type-aware local rules above took most of an unfiltered lint's rule time.

## `react-hooks/immutability` reports an arrow passed to a hook that reads a `const` declared later in the same component

**Verified at:** eslint-plugin-react-hooks 7.1.1, `reactHooks.configs.flat.recommended` as configured in app/eslint.config.js — 2026-12-02
**Citation:** [implement_18: ran `npx eslint` in `app/` on a component passing `() => clampedPosition` to a hook called above the `const clampedPosition` declaration — observed `react-hooks/immutability` "Cannot access variable before it is declared"]

The report appears although the receiving hook calls the arrow only from a pointer-down handler.
