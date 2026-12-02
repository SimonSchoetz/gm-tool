# HTML

## The `ul` element's content model permits only `li` and script-supporting elements

**Verified at:** HTML Living Standard, fetched 2026-08-06
**Citation:** [refine-claude_5: https://html.spec.whatwg.org/multipage/grouping-content.html#the-ul-element — Content model: "Zero or more `li` elements and script-supporting elements."]

A `button` (or any component rendering one) is not a permitted direct child of `ul` — it is legal only inside an `li` that is itself the `ul`'s child. `li`'s own parent must be `ol`, `ul`, or `menu`. Script-supporting elements means `script` and `template` only. This is invisible to tsc, ESLint, and Prettier: a spec'd or implemented `ul` → `button` nesting produces no toolchain error and must be checked against the content model directly.

## A number input whose text is not a valid floating-point number has the value `''` and suffers from bad input; `1.` and a lone `-` are such text

**Verified at:** HTML Living Standard, fetched 2026-10-19
**Citation:** [spec-writer_3: https://html.spec.whatwg.org/multipage/input.html — Number state: "If the value of the element is not a valid floating-point number, then set it to the empty string instead."; "User agents must not allow the user to set the value to a non-empty string that is not a valid floating-point number."; while the UI holds input the user agent cannot convert, "the control is suffering from bad input"; "The default step is 1"] [spec-writer_4: https://html.spec.whatwg.org/multipage/common-microsyntaxes.html — a valid floating-point number is an optional `-`, then digits and/or a `.` followed by one or more digits, then an optional exponent]

While the user types a partial number such as `-` (before the digits of a negative) or `1.` (before the decimals), `<input type='number'>` reports `value` as `''` and `validity.badInput` as `true`, so `value === ''` alone cannot tell a cleared field from unconvertible text. This is the standard's requirement; whether a given engine (WebKit in the Tauri webview) conforms was not observed.

## `selectionStart`, `selectionEnd`, `selectionDirection`, `setRangeText()` and `setSelectionRange()` do not apply to a number input

**Verified at:** HTML Living Standard, fetched 2026-10-19
**Citation:** [spec-writer_7: https://html.spec.whatwg.org/multipage/input.html — Number state bookkeeping details: "The following IDL attributes and methods do not apply to the element:" listing `selectionStart`, `selectionEnd` and `selectionDirection` and the `setRangeText()` and `setSelectionRange()` methods] [architect_25: https://html.spec.whatwg.org/multipage/input.html#number-state-(type=number)]

Code that reads the caret of an `<input type='number'>` gets no position from it, and calling `setSelectionRange()` on one is outside what the standard lets the element do. `select()`, `stepUp()`, `stepDown()`, `value` and `valueAsNumber` do apply.

## A `label` element may hold phrasing content plus its one labeled control, and without `for` its first labelable descendant is that control

**Verified at:** HTML Living Standard, fetched 2026-10-19
**Citation:** [spec-writer_8: https://html.spec.whatwg.org/multipage/forms.html#the-label-element — Content model: "Phrasing content, but with no descendant labelable elements unless it is the element's labeled control, and no descendant label elements."; "If the for attribute is not specified, but the label element has a labelable element descendant, then the first such descendant in tree order is the label element's labeled control."]

`<label><span>HP</span><input /></label>` is valid markup that makes the input the label's control, so a click on the label text focuses the input with no `for`/`id` pair. A second labelable element, or a nested `label`, inside it is not permitted.

## The `hidden` attribute hides an element through a user-agent default rule, which the standard says style sheets can override

**Verified at:** HTML Living Standard, fetched 2026-10-29
**Citation:** [spec-writer_5: https://html.spec.whatwg.org/multipage/rendering.html — 15.3.1 Hidden elements: `[hidden]:not([hidden=until-found i]):not(embed) { display: none; }`; 15.2: these rules are "expected to be used as part of the user-agent level style sheet defaults for all documents"; 15.1: the `hidden` attribute "normally means the element is not being rendered, though this might be overridden by the style sheets"]

A `display` value that an author rule sets on an element carrying `hidden` can override that default, so a panel whose class sets `display` needs its own `[hidden] { display: none }` rule beside it to stay hidden.

## In Chrome, a `Range.cloneContents()` from text before a `span` to a point inside the text under it clones the `span` with its `data-*` attributes and only the selected characters

**Verified at:** Chrome 156.0.8078.100 in the Claude browser pane, 2026-11-28
**Citation:** [implement_10: ran `cloneContents()` on a `Range` from the text before a mention's `span` to offset 3 inside its badge's name in the seeded web app — observed a clone of the mention span carrying its `data-lexical-mention-*` attributes with the text `See` of `Seed NPC`]

What a real copy command writes to the clipboard for such a selection was not observed.

## The `autocorrect` attribute applies to `input` (not `password`, `email` or `url`), `textarea` and `contenteditable` elements, and the form controls inside a `form` take its default from it

**Verified at:** MDN, fetched 2026-12-02
**Citation:** [architect_13: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/autocorrect — "`<input>` elements, except for `password`, `email`, and `url`", `<textarea>` and "any element that has the `contenteditable` attribute"; "When nested in a `<form>`, the following elements inherit their default value of `autocorrect` from the form if it has been set: `<button>`, `<fieldset>`, `<input>`, `<output>`, `<select>`, and `<textarea>`"; the default outside a form is `on`]

The page names no inheritance from a container other than `form`, and no form inheritance for a `contenteditable` element. Set the attribute on each field or editable element.

## The `autocapitalize` attribute does not affect typing on a physical keyboard

**Verified at:** MDN, fetched 2026-12-02
**Citation:** [architect_5: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/autocapitalize — "doesn't affect behavior when typing on a physical keyboard"; it affects virtual keyboards and voice input]

A desktop test with a physical keyboard does not show the attribute's effect.

## In Chromium on macOS, in a Lexical editor holding one line, a click in the `contenteditable`'s padding below the line puts the caret at the text's end, and one in its padding above it at the text's start

**Verified at:** the Claude desktop app's browser pane on macOS (Chromium), 2026-12-02
**Citation:** [implement_8: ran real clicks in a Lexical editor holding one line, with 8 px block padding, in the seeded web app, reading `getSelection()` after each — observed offset 11 of `Hello world` for the padding and empty space below the line and offset 0 for the padding above it]

What Windows or WebKit do for the same clicks was not observed.
