# CSS

## A text decoration is not propagated to the contents of an inline block

**Verified at:** CSS Text Decoration Module Level 3 (W3C TR), fetched 2026-11-03
**Citation:** [implement_18: https://www.w3.org/TR/css-text-decor-3/ — section 2, "Line Decoration: Underline, Overline, and Strike-Through": decorations are not propagated "nor to the contents of atomic inline-level descendants such as inline blocks and inline tables"] [implement_19: ran `getComputedStyle(span).textDecorationLine` in the browser pane on a `span` with `display: inline-block; text-decoration: inherit` inside a `del` — observed `line-through`]

An inline-block child of a `del` or `u` is not struck through or underlined by it. Setting `text-decoration: inherit` on that inline-block gave it the computed `line-through`; the check read the computed value, not painted pixels.

## The baseline of an inline-block whose `overflow` is not `visible` is its bottom margin edge

**Verified at:** CSS 2.2 (W3C), fetched 2026-11-03
**Citation:** [implement_20: https://www.w3.org/TR/CSS22/visudet.html — section 10.8, "Line height calculations: the 'line-height' and 'vertical-align' properties": "The baseline of an 'inline-block' is the baseline of its last line box in the normal flow, unless it has either no in-flow line boxes or if its 'overflow' property has a computed value other than 'visible', in which case the baseline is the bottom margin edge."]

Unless `vertical-align` is set, the bottom margin edge of such an inline-block sits on the text baseline of its line.

## When one of `overflow-x` and `overflow-y` is neither `visible` nor `clip`, a `visible` value on the other axis computes to `auto`

**Verified at:** CSS Overflow Module Level 3 (W3C TR), fetched 2026-11-03
**Citation:** [implement_21: https://www.w3.org/TR/css-overflow-3/ — section 3.1, "Managing Overflow: the overflow-x, overflow-y, and overflow properties": "The visible/clip values of overflow compute to auto/hidden (respectively) if one of overflow-x or overflow-y is neither visible nor clip."] [implement_22: ran `getComputedStyle(list).overflowX` in the browser pane on the Add tab's entity list (class `encounter-add-entities-list`, styled `overflow-y: auto` only) — observed `auto`]

An element styled `overflow-y: auto` alone has a computed `overflow-x` of `auto`.

## A descendant's border box counts in a scroll container's scrollable overflow after its transform

**Verified at:** CSS Overflow Module Level 3 (W3C TR), fetched 2026-11-03
**Citation:** [implement_23: https://www.w3.org/TR/css-overflow-3/ — section 2.2, "Scrollable Overflow": descendant border boxes are included "accounting for transforms by projecting each box onto the plane of the element that establishes its 3D rendering context."] [implement_24: ran a hover on the plus icon of the first row of the Add tab's entity list (`scale: 1.1` on hover, list `overflow-x: auto`), then read `list.scrollWidth` and `list.clientWidth` in the browser pane — observed 157 and 156]

The scaled icon at the list's right edge made `scrollWidth` exceed `clientWidth` by one pixel.

## A right padding on the scroll container removed the overflow of a hover-scaled icon at its right edge

**Verified at:** observation in the app's dev build (`pnpm run web:seed`, Vite 8.3.1), 2026-11-03
**Citation:** [implement_25: ran the same hover and reads as the entry above after setting `padding: 0 0.25rem 0 0` on the entity list — observed `scrollWidth` 156 and `clientWidth` 156]

One reading, on one list with a 24 px icon; it is no general rule about how much padding removes such an overflow.

## Safari supports `animation-timeline`, including its `scroll()` value, from version 26

**Verified at:** MDN browser-compat-data `main`, fetched 2026-11-14
**Citation:** [claude_1: https://raw.githubusercontent.com/mdn/browser-compat-data/main/css/properties/animation-timeline.json — `safari` `version_added` `26` for `animation-timeline` and for its `scroll` value]

This is MDN's compatibility data, not an observation in the app's webview. How the Tauri app's webview relates to the system WebKit is in `tauri.md`.

## In Chromium 156, a custom property registered with `@property` and `inherits: false` on an element is not read by that element's `::-webkit-scrollbar-track` rule

**Verified at:** Chromium 156.0.8078.75 (the Claude desktop app's browser pane, user agent `Claude/5.11492.5 Chrome/156.0.8078.75`)
**Citation:** [implement_26: ran `getComputedStyle(element, '::-webkit-scrollbar-track').marginTop` in the browser pane on an element with `--scroll-edge-fade-track-inset: 0`, the property registered with `syntax: '*'` and `inherits: false`, and a track rule `margin-block: var(--scroll-edge-fade-track-inset-top)` falling back to the element's inset — observed `16px`; after the registration was removed, the same call observed `0px`]

The track rule took the fallback, so the pseudo-element did not see the element's own value of a non-inheriting registered property. An unregistered custom property, which inherits, reached the pseudo-element.

## In Chromium 156, a flex item stretched to a capped row-direction scroll container's height lets its content overflow it, and the container's end padding is then not kept after that content

**Verified at:** Chromium 156.0.8078.75 (the Claude desktop app's browser pane), 2026-11-14; CSS Overflow Module Level 3 (W3C Working Draft, 7 October 2025), fetched 2026-11-14
**Citation:** [claude_2: ran a reproduction in the browser pane — a `display: flex` box with `max-height: 100px`, `overflow-y: auto`, `padding-block: 16px`, `box-sizing: border-box`, holding one item that holds a 300px-tall block, scrolled to its end — observed with the default `align-items`: item height 68, `scrollHeight` 316, 0px between the block's bottom and the box's bottom; with `align-items: flex-start`: item height 300, `scrollHeight` 332, 16px] [claude_3: https://www.w3.org/TR/css-overflow-3/ — section 2.2, "Scrollable Overflow": the scrollable overflow includes "The margin areas of grid item and flex item boxes", and its note says the added padding leaves padding "between the edge of its in-flow (or floated) content" and the box's border edge when scrolled to its end]

The stretched item ends at the box's content edge, and the bottom padding follows the item, not the content overflowing it, so at the end of the scroll the content touches the box's bottom edge. With `align-items: flex-start` the item takes its content's height and the padding follows the content; the spec defines the padding by the item's box, and that the item's own overflow gets none is the observation. How the Tauri app's webview relates to this Chromium build and to the system WebKit is in `tauri.md`.

## `align-items: flex-start` stops a flex item filling a row-direction container's height, unless it fills by `min-height: 100%` in a container of definite `height`

**Verified at:** Chromium 156.0.8078.75 (the Claude desktop app's browser pane), 2026-11-14; CSS Flexible Box Layout Module Level 1 (W3C Candidate Recommendation Draft, 14 October 2025), fetched 2026-11-14
**Citation:** [claude_4: https://www.w3.org/TR/css-flexbox-1/ — section 8.3, "Cross-axis Alignment: the align-items and align-self properties": with `stretch` the used cross size makes the item's margin box "as close to the same size as the line as possible"; with `flex-start` "The cross-start margin edge of the flex item is placed flush with the cross-start edge of the line."] [claude_5: ran a reproduction in the browser pane — a `display: flex` box (row direction), `padding-block: 16px`, `box-sizing: border-box`, `overflow-y: auto` — observed with `height: 100px` and one item holding one line of text: item height 68 under `stretch`, 24 under `flex-start`, 68 under `flex-start` with `min-height: 100%` on the item; with `max-height: 100px` and that item, carrying `min-height: 100%`, beside a 300px-tall sibling that holds the box at its cap: item height 68 under `stretch`, 24 under `flex-start`]

An item that fills the box only by stretching, such as a click area, shrinks to its content under `flex-start`. A percentage `min-height` keeps it filling a box of definite `height`, but not a box capped by `max-height` alone, even while the box sits at its cap. How the Tauri app's webview relates to this Chromium build and to the system WebKit is in `tauri.md`.

## In Chromium 156, `display: -webkit-box` with `-webkit-box-orient: vertical`, `-webkit-line-clamp: 2` and `overflow: hidden` shows a flex item's text on at most two lines and ends the second in an ellipsis

**Verified at:** Chromium 156.0.8078.100 (the Claude desktop app's browser pane), 2026-11-23
**Citation:** [implement_1: ran the queue entry's name element in the browser pane — a flex item with `flex: 1`, `min-width: 0`, `overflow-wrap: anywhere`, 24px line height, 99px wide — observed `clientHeight` 48 for texts whose `scrollHeight` was 72, 168 and 192, an ellipsis at the end of the second line, and the scroll container's `scrollWidth` equal to its `clientWidth` (190) for a 60-character name with no break opportunity]

With `overflow-wrap: anywhere`, a word with no break opportunity wraps at any character instead of overflowing the item, and the clamp then cuts it like any other text. How the Tauri app's webview relates to this Chromium build and to the system WebKit is in `tauri.md`.

## In WebKit on macOS 27.2, a scroll-driven animation with `animation-duration: 0s` holds its last keyframe at every scroll position

**Verified at:** system WebKit of macOS 27.2.1 (Safari 27.2), 2026-11-26
**Citation:** [claude_4: ran a `WKWebView` on an element with `animation-name` of a `@keyframes` setting a registered `<length>` custom property `to { … : 32px }` from its initial `0px`, `animation-timing-function: linear`, `animation-fill-mode: both`, `animation-timeline: scroll(self)`, `animation-range: 0 32px`, plus `animation-duration: 0s`, and read the property at `scrollTop` 0, 5, 16, 32, 100 and the end — observed `32px` at every one; with `animation-duration` left at its default, the same reads followed the scroll from `0px`]

The value no longer follows the scroll timeline, so an animation from a start value to an end value shows its end value even at the scroll start. How the Tauri app's webview relates to the system WebKit is in `tauri.md`.

## In WebKit on macOS 27.2 and Chromium, `align-content: safe center` packs and centres a wrapping flex box's lines and starts them at the top edge when they overflow

**Verified at:** system WebKit of macOS 27.2.1 and the Claude desktop app's browser pane (Chromium), 2026-11-27
**Citation:** [fix_1: ran a `WKWebView` on a wrapping flex list with `align-content: safe center`, a 24px gap and two lines of 100px items — observed line tops 288 and 412 at a box height of 800, and 0 and 124 with `scrollHeight` 224 at a box height of 150] [fix_2: ran the Adventures grid in the browser pane — observed lines 24px apart and centred in a tall viewport, and the first line inside the box at `scrollTop` 0 in a short one]

With the default `align-content`, the lines of a wrapping flex box stretch over its whole height, so items aligned to their line's centre drift apart as the box grows.

## In Chrome, an absolutely positioned `content-box` `::before` declared `width: 0` has a computed width of `0px` while its padding and border draw it

**Verified at:** Chrome 156.0.8078.100 in the Claude browser pane, 2026-11-28
**Citation:** [implement_18: ran `getComputedStyle(item, '::before')` on a list item in the seeded web app whose `::before` has `position: absolute`, `width: 0`, `height: 0`, a padding and a 2px border — observed `width` `0px` and `box-sizing` `content-box`, the box drawn 16px square]

WebKit and WebView2 were not observed.

## In Chrome, a real click on a list item's `::before` box drawn left of the item reaches listeners with the item as the event target

**Verified at:** Chrome 156.0.8078.100 in the Claude browser pane, 2026-11-28
**Citation:** [implement_19: ran real mouse clicks on the `::before` box of a list item, positioned left of the item, in the seeded web app — a click listener that acts only on an `li` target with `clientX` left of the item's edge ran for each]

Such a listener can tell a click on that box from a click on the item by the pointer position alone.

## In Chromium, a child that takes back a scroll box's block padding with negative margins and adds the same padding itself leaves the box's scroll height as it was

**Verified at:** the Claude desktop app's browser pane on macOS (Chromium), 2026-12-02
**Citation:** [implement_9: ran `scrollHeight` and `getBoundingClientRect` reads on a content section body with 8 px block padding holding a long text, its editor given `margin-block: -8px`, `min-height: calc(100% + 16px)` and 8 px padding — observed scroll height 836 before and after, and the last block ending 12 px (8 px padding plus its 4 px margin) above the box's bottom at the end of the scroll]

The observation covers the scroll height and the last block’s position, not clicks in the padding strips.

## The CSS Syntax and CSS Variables specifications trim leading and trailing whitespace from a custom property's value

**Verified at:** <https://www.w3.org/TR/css-syntax-3/> and <https://www.w3.org/TR/css-variables-1/> — 2026-12-03
**Citation:** [code-reviewer_2: `https://www.w3.org/TR/css-syntax-3/` — "consume a declaration" discards leading and trailing whitespace] [code-reviewer_3: `https://www.w3.org/TR/css-variables-1/` — "the leading whitespace on the value is automatically trimmed by the CSS parser"]

This is the specified parsing; what a particular WebKit or Chromium build returns from `getPropertyValue` was not observed.

## Safari supports `anchor-name`, `position-anchor`, `position-area` and `position-try-fallbacks: flip-block` from version 26

**Verified at:** MDN browser-compat-data `main`, fetched 2026-12-03
**Citation:** [lead_1: `https://raw.githubusercontent.com/mdn/browser-compat-data/main/css/properties/` — `safari` `version_added` `26` in `anchor-name.json`, `position-anchor.json`, `position-area.json` and, for `flip-block`, `position-try-fallbacks.json`]

This is MDN's compatibility data, not an observation in the app's webview.

## In WKWebView on macOS 27.2 and Chrome 158, an anchored 200 by 150 px box with `position-area: top`, `justify-self: anchor-center` and `position-try-fallbacks: flip-block` flips below its anchor near the window's top and stays inside its side insets

**Verified at:** WKWebView on macOS 27.2.1 and Chrome 158, 2026-12-03
**Citation:** [lead_2: ran a page with a `position: fixed` 200px by 150px box, `left` and `right` 12px, and a 2px wide fixed anchor, in a `swiftc`-built WKWebView and in headless Chrome — observed the same `getBoundingClientRect` values in both for an anchor mid-window, at the top, at each side and in a corner] [lead_3: ran the same page with a 500px tall box and the anchor mid-window, in a 600px high WKWebView and a 513px high Chrome window — observed the box at top 4px, bottom 504px in both]

A box too tall for both sides was moved over its anchor, so that it stayed inside the window.

## CSS `alpha()` takes `alpha(from <color> / <alpha>)` and is supported from Safari 27 and Chrome 152

**Verified at:** MDN browser-compat-data `main`, WKWebView on macOS 27.2.1 and Chrome 158, 2026-12-03
**Citation:** [lead_3: `https://raw.githubusercontent.com/mdn/browser-compat-data/main/css/types/color.json` — `alpha` `version_added` `27` for `safari`, `152` for `chrome`] [lead_4: ran `CSS.supports` and `getComputedStyle` in a `swiftc`-built WKWebView and headless Chrome — observed half-transparent colour from `alpha(from var(--c) / .5)`, and `alpha(red, .5)` unsupported] [lead_5: ran `transform` of lightningcss 1.33.0 with `minify: true` on `.a{color:alpha(from var(--c) / .5)}` — observed the declaration unchanged]

Lightning CSS 1.33.0 kept `alpha(from var(--c) / .5)` unchanged when minifying.

## In WKWebView on macOS 27.2.1 and Chrome 158, fixed 100 by 40 boxes with `position-area: top`, `left` and `bottom span-left` each sit at the same coordinates in both engines for a fixed 50 by 20 anchor at (400, 300)

**Verified at:** WKWebView on macOS 27.2.1 and Chrome 158.0.8127.108, 2026-12-03
**Citation:** [architect_1: ran a page with a `position: fixed` 50 by 20 anchor at left 400px, top 300px with `anchor-name`, and three `position: fixed` 100 by 40 boxes with `position-anchor` on it and no `left` or `right`, in an 800 by 600 `swiftc`-built WKWebView and in headless Chrome — observed the same `getBoundingClientRect` left, top, right, bottom in both: `position-area: top` with `justify-self: anchor-center` and `margin-bottom: 4px` at 375, 256, 475, 296; `position-area: left` with `align-self: anchor-center` and `margin-right: 4px` at 296, 290, 396, 330; `position-area: bottom span-left` at 350, 320, 450, 360]

The `top` box is centred on the anchor and ends 4 px above it, the `left` box is centred on the anchor's vertical middle and ends 4 px before its left edge, and the `bottom span-left` box starts at the anchor's bottom edge and ends on its right edge. This was observed for one anchor position away from every window edge.

## In WKWebView on macOS 27.2.1 and Chrome 158, a 12 px inset on a fixed box with `position-area: left` or `bottom span-left` moved it 12 px away from its anchor and did not move a centred `top` box

**Verified at:** WKWebView on macOS 27.2.1 and Chrome 158.0.8127.108, 2026-12-03
**Citation:** [architect_2: ran a `position: fixed` 50 by 20 anchor at (400, 300) with three `position: fixed` 100 by 40 anchored boxes once without insets and once with `left: 12px; right: 12px` (the `bottom span-left` box with `right: 12px`) in a `swiftc`-built WKWebView and headless Chrome — observed the same `getBoundingClientRect` in both: `left` box 296, 290, 396, 330 without and 284, 290, 384, 330 with; `bottom span-left` box 350, 320, 450, 360 without and 338, 320, 438, 360 with; `top` box 375, 256, 475, 296 both ways]

This run observed only the shifts at one anchor position.

## In Chrome 156, `max-width: 100%` on a `position-area: top` box with 12 px side insets let a wider box fill the whole viewport width

**Verified at:** Chrome 156.0.8078.100, 2026-12-03
**Citation:** [implement_1: ran `getBoundingClientRect` in the browser pane on a `position: fixed; position-area: top; width: max-content` box with `left: 12px; right: 12px` holding a 2000 px child in a 1200 px viewport — observed left 0 and right 1200 with `max-width: 100%`, and 12 and 1188 with `max-width: calc(100% - 24px)`]

Keeping such a box inside its insets took a `max-width` that subtracts both of them.

## In WKWebView on macOS 27.2.1 and Chrome 158, a slider with `left: anchor(left)` and `width: anchor-size(width)` took the box of the label carrying `anchor-name` in each of two panels with `anchor-scope`

**Verified at:** WKWebView on macOS 27.2.1 and Chrome 158.0.8127.108, 2026-12-03
**Citation:** [architect_3: ran two 400 px wide, 40 px high panels built by script, each with `position: relative; anchor-scope: --on`, a 60 px and a 140 px wide label, and a child slider `position: absolute; position-anchor: --on; left: anchor(left); width: anchor-size(width)`, with `anchor-name: --on` on the 60 px label in panel A and on the 140 px label in panel B, in a `swiftc`-built WKWebView and headless Chrome — observed in both: slider left and width 0 and 60 px in A and 60 and 140 px in B, the boxes of their labels]

The labels had unequal widths, which show that `width`, not only `left`, follows the anchor.

## In WKWebView on macOS 27.2.1 and Chrome 158, adding `transition: left .4s, width .4s` to an anchored slider created no transition, and moving `anchor-name` to another label created a `left` and a `width` transition on that panel's slider only

**Verified at:** WKWebView on macOS 27.2.1 and Chrome 158.0.8127.108, 2026-12-03
**Citation:** [architect_4: ran two 400 px wide panels, each with `position: relative; anchor-scope: --on`, a 60 px and a 140 px wide label and an absolutely positioned slider with `left: anchor(left); width: anchor-size(width)`, and then added `transition: left .4s, width .4s` to both sliders, in a `swiftc`-built WKWebView and headless Chrome — observed in both: `document.getAnimations()` held 0 animations after the transition was added, then a `left` and a `width` transition on panel A's slider and none on B's after `anchor-name` moved from A's 60 px label to its 140 px label; after 900 ms the WKWebView slider was at 60, 140 px, while in Chrome `--virtual-time-budget` the slider was still at 0, 60 px, so the end of the transition was not observed there]

Completion of the transition was observed only in WKWebView.

## In Chrome 156, `calc()` with `abs()`, `hypot()`, `min()` and `max()` over unitless custom properties set on an ancestor gave, at one pointer position on one image, the same computed transform, gradient, opacity and text shadow as computing the values in JavaScript

**Verified at:** Chrome 156.0.8078.100, 2026-12-03
**Citation:** [implement_2: ran `getComputedStyle` in the browser pane on a 200 by 350 tilting image under the same real pointer position before and after moving the arithmetic from JavaScript into the stylesheets — observed identical `transform`, `background-image`, glare `opacity` and `text-shadow` strings]

The pointer position was written as unitless numbers and every length or angle was made by multiplying by `1%`, `2deg` or `2px`, so no division of one length by another was needed. WKWebView was not probed.

## In Chrome 156, a shrink-to-fit grid dialog whose image has percentage `max-width` and `max-height` takes the width of the image's natural size, not of the shrunk image

**Verified at:** Chrome 156.0.8078.100, 2026-12-03
**Citation:** [implement_3: ran `getBoundingClientRect` in the browser pane on a dialog with `display: grid; grid-template-rows: auto minmax(0, 1fr)`, viewport-based `max-width` and `max-height` and an image with `max-width: 100%; max-height: 100%`, in a 1200 by 800 viewport — observed a 1000 by 4000 image drawn 177.5 by 710 inside a 1002 px wide dialog, and a 3000 by 3000 image drawn 710 by 710 inside a 1168 px wide dialog]

The dialog still kept to its own `max-width`, so the larger image gave 1168 px.

## In WKWebView on macOS 27.2.1 and Chrome 158, `alpha(from var(--c) / calc(var(--i) / 2))` with `--c: rgb(57, 156, 187)` and `--i: .6` computes the same colour as `alpha(from var(--c) / .3)`

**Verified at:** WKWebView on macOS 27.2.1 and Chrome 158.0.8127.108, 2026-12-03
**Citation:** [architect_5: ran `getComputedStyle(el).color` on `:root { --c: rgb(57, 156, 187); --i: .6 }` elements with `alpha(from var(--c) / calc(var(--i) / 2))`, `alpha(from var(--c) / .3)`, `rgb(57 156 187 / .3)`, `alpha(from var(--c) / calc(var(--i) * .5))` and `alpha(from var(--c) / calc(.6 / 2))` in a `swiftc`-built WKWebView and headless Chrome — observed WKWebView `rgba(57, 156, 187, 0.3)` for all five; Chrome `color(srgb 0.223529 0.611765 0.733333 / 0.3)` for the four `alpha()` forms and `rgba(57, 156, 187, 0.3)` for the `rgb()` form]

The two other `calc()` forms tested gave the same colour. Chrome serialises an `alpha()` colour as `color(srgb …)` and an `rgb()` colour as `rgba(…)`, so a comparison of computed strings differs from WKWebView and between the forms. Expressions other than these three were not tried.

## In Chrome 156, a box anchored to a name two elements share took the second of the two in document order

**Verified at:** Chrome 156.0.8078.100, 2026-12-03
**Citation:** [implement_6: ran two `position: fixed` 10 px boxes at left 100px and 500px, both with `anchor-name: --same`, and a `position: fixed` 40 px box with `position-anchor: --same; position-area: top; justify-self: anchor-center` in the browser pane — observed the third box's left at 485, centred on the second]

The second element was also the one further right, so order and position were not told apart.

## In WKWebView on macOS 27.2.1, `document.elementFromPoint` does not return a button while a view transition runs, also with `pointer-events: none` on `::view-transition`

**Verified at:** WKWebView on macOS 27.2.1, 2026-12-03
**Citation:** [lead_1: ran `document.startViewTransition` with a 1s animation in a visible `swiftc`-built WKWebView window and read `document.elementFromPoint` over a fixed button — observed the `html` element during the transition, with and without `pointer-events: none`, and the button before and after]

The whole page took part in the transition; naming only one element for it was not tried.

## In WKWebView on macOS 27.2.1, `transition: opacity, transform .5s linear` gives `opacity` a duration of 0s

**Verified at:** WKWebView on macOS 27.2.1, 2026-12-03
**Citation:** [lead_2: ran `getComputedStyle(a).transitionDuration` on an element with that `transition` in a `swiftc`-built WKWebView — observed `0s, 0.5s`]

The duration in the list applied to `transform` only.

## In WKWebView on macOS 27.2.1, an SVG data-URL `border-image` with `0 fill / 0 / 16px` on a `border-radius: 12px` box draws from 16 px outside the border box and replaces the element's border, also with `border: none`

**Verified at:** WKWebView on macOS 27.2.1, 2026-12-04
**Citation:** [architect_9: ran a page in a `swiftc`-built 900 by 700 WKWebView with a `position: absolute; box-sizing: border-box` 100 by 60 px `div` at (100, 100), `border-radius: 12px` and `border-image: url("data:image/svg+xml,…") 0 fill / 0 / 16px`, the SVG 132 by 92 px and transparent except for a 6 by 6 px blue square at its top left, a 100 by 1 px green bar at (16, 16) and a 6 by 6 px magenta square at (16, 16); read pixels of a `WKWebView.takeSnapshot` at 900 px width, once with `border: 2px solid rgb(255,0,0)`, once with `border: none` and once with the red border and no image as a control — observed in both image runs: green at (150, 100), blue at pixels (84, 84) and (85, 85) and black at (83, 83), magenta at (100, 100) and (102, 102), black at the bottom edge (150, 159) and right edge (199, 130); the control showed red at the same bottom and right pixels and black at (102, 102)]

The red border's pixels were black where the SVG is transparent, so the image replaces the border instead of lying over it. The magenta square showed 2 px inside the box corner where the control was black, so the image is not clipped to `border-radius`; the blue square's pixels start 16 px outside the box and are absent 17 px outside it.

## In WKWebView on macOS 27.2.1, a viewport-fixed radial gradient with `background-clip: border-area` paints a box's top border edge and nothing above it

**Verified at:** WKWebView on macOS 27.2.1, 2026-12-04
**Citation:** [architect_3: ran, in a `swiftc`-built WKWebView, 160 by 50 px hosts with `border: 2px solid transparent` and `border-radius: 12px` (a `div` with `backdrop-filter: blur(8px)` and `overflow: hidden`, a bare `<input>`, a plain `div`), each with a radial-gradient light with `background-attachment: fixed`, `background-clip: border-area` and `background-origin: border-box`, snapshot pixels read with the cursor 10 px above each top edge — observed 221 and 218 at the top-edge middle, 0 at 2, 6 and 12 px above it and 25 px inside, and the same 221 after the host scrolled in an `overflow: auto` container]

The other sides and the corners were not read.

## In WKWebView on macOS 27.2.1, swapping a decoded SVG `border-image-source` every frame left the pixels 3 px outside 20 boxes unpainted until they had a transparent 16 px outline or box-shadow

**Verified at:** WKWebView on macOS 27.2.1, 2026-12-04
**Citation:** [lead_1: ran 20 boxes of 160 by 50 px with `border-image-slice: 0 fill`, `border-image-width: 0`, `border-image-outset: 16px`, `overflow: hidden` and `backdrop-filter`, swapping each to a new decoded SVG data URL per frame, and read 800 pixel columns from `WKWebView.takeSnapshot` — observed the halo 3 px outside the box missing in 800 of 800 without an outline, and in 0 of 800 with `outline: 16px solid transparent` and with `box-shadow: 0 0 0 16px transparent`]

Only the pixels 3 px outside each box were read.

## In WKWebView on macOS 27.2.1, with a transparent 16 px box-shadow, a per-frame SVG `border-image-source` that was not decoded first was missing from 219 of 800 snapshot readings, and from none when `Image.decode()` ran first

**Verified at:** WKWebView on macOS 27.2.1, 2026-12-04
**Citation:** [lead_2: ran 20 boxes of 160 by 50 px with a `border-image` of `0 fill / 0 / 16px` and a transparent 16 px box-shadow, each swapped per frame, once setting the data URL directly and once after `await image.decode()` — observed 219 of 800 and 0 of 800 readings without the ring; a blob URL decoded first and revoked 100 ms after the next swap also gave 0 of 800]

The reading is from snapshots, not from the display.

## In WKWebView on macOS 27.2.1, the WebContent process read 84 to 119 MB while 33216 blob images were swapped in, against 173 to 378 MB over 86382 images with data URLs

**Verified at:** WKWebView on macOS 27.2.1, 2026-12-04
**Citation:** [lead_3: ran `ps -o rss=` on the WebContent process every 30 s — observed 84, 95, 103, 119 and 118 MB over 33216 images; with data URLs, which cannot be revoked, 173 to 378 MB over 86382 images in 240 s]

One run each.

## In Chrome 156, a 16 px `border-image` outset and a 16 px transparent outline on a box filling a scroll container add no scrollable overflow

**Verified at:** Chrome 156.0.8078.100, 2026-12-04
**Citation:** [implement_1: ran a 300 by 200 px `overflow: auto` container in the browser pane with a child filling it, read `scrollWidth`, `clientWidth`, `scrollHeight` and `clientHeight`, then gave the child `border-image: url(<blob SVG>) 0 fill / 0 / 16px` and `outline: 16px solid transparent` and read them again — observed 300, 300, 200 and 200 both times]

Both the width and the height of the scroll area were read.

## In Chrome 156, a later `border` shorthand of equal specificity resets a rule's `border-image-slice`, `border-image-width` and `border-image-outset`

**Verified at:** Chrome 156.0.8078.100, 2026-12-04
**Citation:** [implement_2: ran `getComputedStyle` in the browser pane on an element matching `[data-border-fx] { border-image-slice: 0 fill; border-image-width: 0; border-image-outset: 16px }` and a later one-class rule with `border: 1px solid …` — observed `border-image-slice: 100%`, `border-image-width: 1`, `border-image-outset: 0`; with the first rule written `:root [data-border-fx]` observed `0 fill` and `16px`]

Prefixing the first rule with `:root` is the only change between the two readings.

## In WKWebView on macOS 27.2.1, `color-mix(in srgb, var(--color-fg) calc(var(--l) * 100%), var(--color-primary))` computes the linear mix for a `--l` of 0, 0.25, 0.5 and 1

**Verified at:** WKWebView on macOS 27.2.1, 2026-12-04
**Citation:** [architect_10: ran `getComputedStyle(el).color` on an element with the custom property `--l` set inline, `--color-fg: rgb(255,255,255)` and `--color-primary: rgb(0,0,255)` on `:root`, in a `swiftc`-built WKWebView — observed `color(srgb 0 0 1)`, `color(srgb 0.25 0.25 1)`, `color(srgb 0.5 0.5 1)` and `color(srgb 1 1 1)` for `--l` 0, 0.25, 0.5 and 1; `color-mix(in srgb, rgb(255,255,255) calc(var(--l) * 100%), rgb(0,0,255))` at 0.5 gave `color(srgb 0.5 0.5 1)`; `--l: 1.5` gave `color(srgb 1 1 1)`]

Only the `srgb` space, these two colours and this engine were run, and a literal colour pair gave the same value as the `var()` pair at 0.5.

## In WKWebView on macOS 27.2.1, a decoded SVG's blob URL set as `border-image-source` stays painted after the `Image` that decoded it is dropped

**Verified at:** WKWebView on macOS 27.2.1, 2026-12-04
**Citation:** [architect_1: ran 8 boxes with a decoded SVG blob URL as `border-image-source`, the previous URL revoked 100 ms after each swap, then 9 s of heap churn, six forced repaints and `takeSnapshot` readings of 17 rows per box — observed 0 of 48 readings without the ring both with each `Image` kept and with it dropped, in two repeats; the same churn collected 20 of 20 unreferenced `Image` objects]

One machine, snapshot readings only. Dropping the reference while a decode was still in flight was not tried.

## In WKWebView on macOS 27.2.1, an outline given to an already styled element under a `transition` of all properties fades in from `currentcolor`

**Verified at:** WKWebView on macOS 27.2.1, 2026-12-21
**Citation:** [reflective-border-fix7_1: ran the seeded web app in a `swiftc`-built WKWebView, clicked an encounter queue entry and read the mounted amount input's computed outline each frame — observed `solid` with width 3px growing to 16px and colour fading from `rgba(248, 251, 251, 0.996)` over about 200 ms; with `:where(:not(:focus-visible)) { outline-color: transparent }` the colour read `rgba(0, 0, 0, 0)` in every frame]

The outline came from a rule keyed on an attribute set in a React `ref` callback, and `transitionrun` still fired for `outline-width` with the fix in place.

## In Chromium 156 and WebKit on macOS 27.2, a scroll-driven animation on a box whose scrollable overflow is removed while scrolled to its end does not return the animated property to its initial value

**Verified at:** Chromium 156.0.8078.129 (the Claude desktop app's browser pane) and the system WebKit of macOS 27.2.1, 2026-12-21
**Citation:** [fix_1: ran a 200 px high `scroll-edge-fade` box holding twenty 30 px rows in the browser pane, scrolled it to its end and removed all but three rows — observed the top and bottom reach custom properties (`--scroll-edge-fade-reach-top`/`--scroll-edge-fade-reach-bottom`, both registered `<length>` with initial value `0px`) at `32px/0px` before and after the removal, `scrollHeight` 200 and the `scroll(self)` timeline's `currentTime` `null` after it] [fix_2: ran the same box in a `swiftc`-built WKWebView, once as is and once with `animation-fill-mode: none` — observed `32px/0px` at the end of the scroll, then `2.56px/29.440001px` after the removal in both runs]

Chromium held the values it had at the end of the scroll; WebKit moved them to other values that are neither the end-of-scroll nor the initial ones. One box, two registered custom properties and one way of losing the overflow (deleting rows) were observed.

## In Chromium 156 and WebKit on macOS 27.2, setting `animation-name: none` on a box whose scrollable overflow was removed returns its scroll-driven custom properties to their initial value, and restoring the name lets them follow the scroll again

**Verified at:** Chromium 156.0.8078.129 (the Claude desktop app's browser pane) and the system WebKit of macOS 27.2.1, 2026-12-21
**Citation:** [fix_3: ran a 200 px high `scroll-edge-fade` box holding twenty 30 px rows in the browser pane and in a `swiftc`-built WKWebView, scrolled it to its end, removed all but three rows, set `animation-name: none`, then added seventeen rows back and cleared the override — observed in both the top/bottom reach (`--scroll-edge-fade-reach-top`/`--scroll-edge-fade-reach-bottom`, initial value `0px`) at `0px/0px` with the override, then `0px/32px` at `scrollTop` 0, `32px/32px` at `scrollTop` 100 and `32px/0px` at the end]

One box and one way of losing the overflow were observed; the readings were the custom properties' computed values, not the animations' timelines.
