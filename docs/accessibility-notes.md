# Accessibility Notes

## Form Labeling

The password input has a visible `<label>` connected with `for="password"`. It also uses `autocomplete="new-password"` so browsers and password managers understand the field purpose.

The input references both helper text and strength feedback through `aria-describedby`:

```html
aria-describedby="password-help password-strength-feedback"
```

The component also checks this relationship when it connects and adds the configured feedback ID if it is missing.

## Authored Requirements

The requirement checklist is present in the base HTML inside `<password-strength-meter>`. JavaScript enhances the existing list items instead of creating the checklist from scratch.

Each active requirement uses a supported `data-requirement` value. Omit a list item to omit that requirement from scoring.

Requirement status can be plain text or authored visual markup. When SVGs or images are used, they should be decorative with `aria-hidden="true"` and paired with a visually hidden `[data-requirement-status-text]` node that JavaScript updates.

## Localized Text

Requirement wording is authored in the base HTML, so translated requirement text is visible before JavaScript runs. Component-generated text uses built-in English defaults unless customized with attributes or the `messages` property.

Localized templates still include the same semantic values, such as `{label}`, `{met}`, `{total}`, `{score}`, and `{max}`. This keeps visible text, live announcements, and progress value text consistent across languages.

## Progress Semantics

The meter uses a native `<progress>` element with `value` and `max` attributes:

```html
<progress
  value="3"
  max="5"
  aria-label="Password strength score"
  aria-valuetext="Fair, 3 of 5"
></progress>
```

The progress value is supported by visible text such as `Password strength: Fair` and `3 of 5 requirements met`, so the bar is not the only way to understand the state.

If the configured password input is missing, the component keeps the authored feedback area visible and shows an unavailable message instead of failing silently. Requirement statuses reset to their needed state.

## Live Announcements

The component includes a polite live region:

```html
<p class="visually-hidden" aria-live="polite" aria-atomic="true"></p>
```

Announcements are made only when the strength label changes. For example, moving from `Weak` to `Fair` announces the new strength, while additional typing that stays at `Fair` does not repeat the same message.

The component does not use assertive announcements because password guidance during typing is helpful feedback, not an urgent interruption.

## Color-Independent Feedback

Strength is communicated through multiple cues:

- A visible text label
- A numeric progress value
- A requirement count
- A checklist with localized status text for each item

Color reinforces the state but is never the only indicator.

## Keyboard and Focus

The demo uses native form controls, so keyboard interaction follows browser defaults. The password input has a visible `:focus-visible` outline and border change.

No clickable `div` elements, custom keyboard handlers, or unnecessary ARIA roles are used.

## Security Boundaries

The component reads the current password value only to calculate local UI feedback. It does not:

- Log password values
- Store password values
- Send password values over the network
- Put password values into DOM attributes
- Include password values in feedback messages
