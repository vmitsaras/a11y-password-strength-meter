# Accessibility Notes

## Form Labeling

The password input needs a visible `<label>` connected with `for` and `id`. Use `autocomplete="new-password"` so browsers and password managers understand the field purpose.

Connect helper text and visible strength feedback through `aria-describedby`:

```html
aria-describedby="password-help password-strength-feedback"
```

The component checks this relationship when it connects. If the configured feedback ID is missing from `aria-describedby`, it adds it and removes only that component-added ID during `destroy()`.

## Authored Requirements

The requirement checklist is authored in base HTML inside `<password-strength-meter>`. JavaScript enhances the existing list instead of creating the checklist from scratch.

Each active requirement uses a supported `data-requirement` value: `length`, `uppercase`, `lowercase`, `number`, or `symbol`. Omit a list item to omit that requirement from scoring.

Requirement status can be plain text or authored visual markup. When SVGs or images are used, keep them decorative with `aria-hidden="true"` and pair them with a hidden `[data-requirement-status-text]` node that JavaScript updates.

## Progress Semantics

The meter renders a native `<progress>` element with `value`, `max`, an accessible name, and `aria-valuetext`:

```html
<progress
  value="3"
  max="5"
  aria-label="Password strength score"
  aria-valuetext="Fair, 3 of 5"
></progress>
```

The progress value is supported by visible text such as `Password strength: Fair` and `3 of 5 requirements met`, so the bar is not the only way to understand the state.

## Live Announcements

The component renders a polite live region:

```html
<p
  class="a11y-password-strength-meter__visually-hidden"
  aria-live="polite"
  aria-atomic="true"
></p>
```

Announcements are made only when the strength label changes. Normal typing that stays at the same level does not repeat the same message.

Set `announce="false"` or pass `{ announce: false }` to disable live announcements when the surrounding form already announces equivalent guidance.

## Color-Independent Feedback

Strength is communicated through multiple cues:

- A visible text label
- A numeric progress value
- A requirement count
- A checklist with localized status text for each item

Color reinforces the state but is never the only indicator.

## Keyboard and Focus

The component observes a native password input, so keyboard interaction follows browser defaults. The demo pages include visible `:focus-visible` styling for the input.

No clickable `div` elements, custom keyboard handlers, or unnecessary ARIA roles are used.

## Lifecycle Events

The component dispatches bubbling lifecycle events:

- `a11y-password-strength-meter:init`
- `a11y-password-strength-meter:change`
- `a11y-password-strength-meter:destroy`

Event detail includes the component instance. Change detail includes the score result and visible label, but never includes the password value.

The exported `PASSWORD_STRENGTH_METER_EVENTS` object provides the same event names for consumers that prefer constants.

## Security Boundaries

The component reads the current password value only to calculate local UI feedback. It does not:

- Log password values
- Store password values
- Send password values over the network
- Put password values into DOM attributes
- Include password values in feedback messages or lifecycle event detail

## Graceful Fallbacks

The best fallback is authored HTML: a labeled password field, helper text, visible feedback, and a requirement checklist. If JavaScript does not run, users still see the static guidance.

If the component cannot find a configured input, it shows an unavailable-state message and resets the progress and checklist state instead of throwing.

## Testing Notes

Still test the final form with your supported browsers and assistive technologies. At minimum, verify keyboard focus visibility, `aria-describedby` relationships, polite announcement timing, 200% zoom, 320px reflow, forced colors or high contrast, and reduced-motion settings.
