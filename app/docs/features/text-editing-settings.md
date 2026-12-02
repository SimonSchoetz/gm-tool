# Text editing settings

**Purpose.** Each user decides whether the host system's autocorrect and auto-capitalization act on what they type, so the GM's invented names are not rewritten while another user keeps their own preference.

## How it works

Happy path:

1. Settings shows the section "Text Editing" directly below Appearance, with the toggles "Autocorrect" and "Auto-Capitalization". Both are on until the device sets them.
2. With a toggle on, the host system's own behaviour applies in every text editor, the message composer included, and every plain text field. With Autocorrect off, a typed word stays as typed after a space or punctuation, and the field is not spell checked. With Auto-Capitalization off, the first letter of a sentence or field stays as typed.
3. A change applies to editors and fields already on screen and stays set after a restart. It applies to this device only.

The Settings panel keeps its width and position while the pointer is over anything clickable on it, and the hovered element still grows as elsewhere in the app. Its scroll area always reserves the scrollbar's width, so on a window tall enough that Settings does not scroll, an empty strip stays at the panel's right.

Failure: none of its own. Whether a host honours the setting is the host's behaviour.

## Data

- **Reads and writes:** the two typing settings (`autocorrect`, `autoCapitalization`), stored per device with the other device settings and not synced.

## Rules

| Rule | Why | Source |
| --- | --- | --- |
| Settings shows the section "Text Editing" directly below Appearance, with the toggles "Autocorrect" and "Auto-Capitalization" in the row style of Background Animation, both on on a device that never set them | It sits next to the other per-device look-and-feel setting | Simon Schötz, 2026-12-02; `useTypingSetting.test`, `TextEditingSection.test`, hand test |
| Autocorrect and auto-capitalization are two separate settings | Each user picks exactly what they want | proposed by Claude, accepted by Simon Schötz, 2026-12-02; `TextEditingSection.test`, `useTypingAttributes.test` |
| With Autocorrect off, a misspelled word followed by a space or punctuation stays as typed in every text editor, document and message composer, and in every plain text field of the app; with it on, the host system's own autocorrect applies unchanged | "I don't want to force my preferences on other users. The text editor settings should then be used for the app globally" | Simon Schötz, 2026-12-02; `buildTypingAttributes.test`, `useTypingAttributes.test`, hand test |
| With Auto-Capitalization off, the first letter typed at the start of a sentence or field stays as typed, in the same editors and fields; with it on, the host system's own behaviour applies unchanged | — | Simon Schötz, 2026-12-02; `buildTypingAttributes.test`, `useTypingAttributes.test`, hand test |
| There is no spell-check toggle: the spelling underline is left to the host's default, except that with Autocorrect off the fields are not spell checked, because a host may stop autocorrect only for such a field | The user has never seen spelling underlines in the app on macOS or Windows, so a toggle for them would have no visible effect | Claude's call, 2026-12-02; `buildTypingAttributes.test`, hand test |
| A toggle change applies to editors and fields already on screen, without a reload | — | Simon Schötz, 2026-12-02; hand test |
| The settings are stored per device: a choice is still set after the app restarts and does not reach paired devices | Autocorrect is a keyboard and device habit, and no sync change is needed | proposed by Claude, accepted by Simon Schötz, 2026-12-02; `useTypingSetting.test`, hand test |
| The two toggle rows sit apart by the spacing the List Configuration rows use | "having a gap is the right choice" | proposed by Claude, accepted by Simon Schötz, 2026-12-02; hand test |
| On the Settings screen, hovering any clickable element of the panel leaves the panel's own width and position unchanged, before, during and after the hover; the hovered element's own hover effect, which scales it up, stays | "we have hover effects that transform the elements to make them bigger so the AC's phrasing is not right. It's also the only place in the app where I saw this behavior. I notice only that the panel gets bigger" | Simon Schötz, 2026-12-02; hand test |
| The Settings scroll area always reserves the scrollbar's width, also on a window tall enough that Settings does not scroll, where an empty strip stays at the panel's right | — | Claude's call, 2026-12-02; hand test |
| Each toggle on the Settings screen is announced by a screen reader with the setting it switches and its state, such as "Background Animation: Enabled", a list's tagging toggle with the list's name too, such as "Adventures Tagging: Enabled"; the visible text stays "Enabled" or "Disabled" | "Enabled" alone does not say which setting the button switches | proposed by Claude, accepted by Simon Schötz, 2026-12-03; `getEnableButtonName.test`, `TextEditingSection.test` |

## Open points

None in the open-questions register.

Not yet registered: hand checks in the Tauri app, since the host decides these behaviours: autocorrect and auto-capitalization with each setting off and on, on macOS and on Windows (there with the touch keyboard, whose runtime version has to be read first, because a physical keyboard has no autocorrect); a setting still set after a restart and unchanged on a paired device; and the Settings panel's width on hover on macOS.

## Where to look

- Settings screen: `SettingsScreen`, `TextEditingSection`, `SettingToggleRow`.
- The settings: `useTypingSetting`, the settings schema's keys `autocorrect` and `autoCapitalization`.
- Fields and editors: `useTypingAttributes` with `buildTypingAttributes`, `Input`, `TextEditor`.
- The panel's width: the `scroll-edge-fade` stylesheet's modifier that keeps the scrollbar.
- Tests: `useTypingSetting.test`, `useTypingAttributes.test`, `buildTypingAttributes.test`, `TextEditingSection.test`, `getEnableButtonName.test`.
