# Password Strength Meter

An accessible password strength meter built with vanilla JavaScript, Web Components, and Vite.

The project is intentionally small: it demonstrates visual feedback, non-visual feedback, progress semantics, and color-independent communication without adding a frontend framework or authentication system.

## Features

- Reusable `<password-strength-meter>` Web Component
- Local-only password scoring with no logging, storage, or network calls
- Native `<progress>` element for progress semantics
- Visible strength label and requirement checklist
- Polite live region announcements when the strength level changes
- Keyboard-friendly form controls and visible focus styles
- Reduced-motion friendly CSS

## Install

```bash
npm install
npm run dev
```

Create a production build with:

```bash
npm run build
```

Run the dependency-free scoring tests with:

```bash
npm test
```

## Project Structure

```txt
.
|-- index.html
|-- status-icons.html
|-- package.json
|-- vite.config.js
|-- docs/
|   `-- accessibility-notes.md
|-- src/
|   |-- main.js
|   |-- components/
|   |   `-- password-strength-meter.js
|   |-- lib/
|   |   `-- password-strength.js
|   `-- styles/
|       |-- demo.css
|       `-- password-strength-meter.css
`-- tests/
    `-- password-strength.test.js
```

## Usage

```html
<label for="password">Create password</label>
<input
  id="password"
  name="password"
  type="password"
  autocomplete="new-password"
  aria-describedby="password-help password-strength-feedback"
/>

<p id="password-help">
  Use at least 12 characters with uppercase and lowercase letters, a number,
  and a symbol.
</p>

<password-strength-meter
  for="password"
  feedback-id="password-strength-feedback"
>
  <p id="password-strength-feedback">Password strength: Not rated</p>
  <ul class="strength-meter__requirements" aria-label="Password requirements">
    <li data-requirement="length" data-met="false">
      <span class="strength-meter__requirement-status">Needed</span>
      <span class="strength-meter__requirement-text">
        At least 12 characters
      </span>
    </li>
    <li data-requirement="uppercase" data-met="false">
      <span class="strength-meter__requirement-status">Needed</span>
      <span class="strength-meter__requirement-text">
        Includes an uppercase letter
      </span>
    </li>
    <li data-requirement="lowercase" data-met="false">
      <span class="strength-meter__requirement-status">Needed</span>
      <span class="strength-meter__requirement-text">
        Includes a lowercase letter
      </span>
    </li>
    <li data-requirement="number" data-met="false">
      <span class="strength-meter__requirement-status">Needed</span>
      <span class="strength-meter__requirement-text">Includes a number</span>
    </li>
    <li data-requirement="symbol" data-met="false">
      <span class="strength-meter__requirement-status">Needed</span>
      <span class="strength-meter__requirement-text">Includes a symbol</span>
    </li>
  </ul>
</password-strength-meter>
```

Load the component from the app entry:

```js
import './components/password-strength-meter.js';
```

Load the reusable meter styles separately from demo-page styles:

```html
<link rel="stylesheet" href="src/styles/password-strength-meter.css" />
```

The demo pages also load `src/styles/demo.css` for page layout and form styling. Component consumers only need `password-strength-meter.css` plus their own page styles.

## Component API

| Attribute | Required | Description |
| --- | --- | --- |
| `for` | Yes | ID of the password input the component observes. |
| `feedback-id` | No | ID assigned to the visible strength feedback. Defaults to `password-strength-feedback`. |
| `min-length` | No | Minimum character count used by the length requirement. Defaults to `12`. |
| `announce` | No | Set to `false` to disable polite live announcements. |

The component degrades gracefully if the target input is missing by showing an unavailable state instead of throwing an error.

The requirement checklist is authored in the HTML. Include only the supported `data-requirement` values you want the meter to score: `length`, `uppercase`, `lowercase`, `number`, and `symbol`.

For the `length` requirement, you can override the threshold per checklist item with `data-length`. When present, it takes precedence over the component `min-length` attribute.

```html
<li data-requirement="length" data-length="16">
  <span class="strength-meter__requirement-status">Needed</span>
  <span class="strength-meter__requirement-text">At least 16 characters</span>
</li>
```

## Requirement Status Markup

The simple demo uses text inside `.strength-meter__requirement-status`:

```html
<li data-requirement="length">
  <span class="strength-meter__requirement-status">Needed</span>
  <span class="strength-meter__requirement-text">
    At least 12 characters
  </span>
</li>
```

For SVGs, images, or custom markup, keep the visual status decorative and add a hidden status text node:

```html
<li data-requirement="length" data-met="false">
  <span class="strength-meter__requirement-status" aria-hidden="true">
    <svg data-status-icon="needed" viewBox="0 0 24 24">...</svg>
    <svg data-status-icon="met" viewBox="0 0 24 24">...</svg>
  </span>
  <span class="visually-hidden" data-requirement-status-text>Needed</span>
  <span class="strength-meter__requirement-text">
    At least 12 characters
  </span>
</li>
```

The component updates `data-met` and `[data-requirement-status-text]` while preserving authored status markup. See [status-icons.html](status-icons.html) for a copyable SVG example with page-local CSS.

## Localization

Most text can be localized directly in HTML. Requirement wording comes from `.strength-meter__requirement-text`, and component-generated text can be customized with attributes:

```html
<password-strength-meter
  for="password"
  feedback-id="password-strength-feedback"
  strength-label-fair="Mittel"
  met-text="Erfuellt"
  needed-text="Fehlt"
  strength-template="Passwortstaerke: {label}"
  requirements-summary-template="{met} von {total} Anforderungen erfuellt"
  live-template="Passwortstaerke: {label}"
  progress-label="Passwortstaerke"
  progress-value-template="{label}, {score} von {max}"
></password-strength-meter>
```

Supported text attributes:

| Attribute | Purpose |
| --- | --- |
| `strength-label-not-rated` | Label for the empty or unrated state. |
| `strength-label-too-weak` | Label for the lowest rated state. |
| `strength-label-weak` | Label for the weak state. |
| `strength-label-fair` | Label for the fair state. |
| `strength-label-strong` | Label for the strong state. |
| `strength-label-very-strong` | Label for the strongest state. |
| `met-text` | Checklist status text for met requirements. |
| `needed-text` | Checklist status text for unmet requirements. |
| `strength-template` | Visible strength text. Supports `{label}`. |
| `requirements-summary-template` | Requirement count text. Supports `{met}` and `{total}`. |
| `live-template` | Polite live announcement text. Supports `{label}`, `{score}`, `{max}`, `{met}`, and `{total}`. |
| `progress-label` | Accessible name for the `<progress>` element. |
| `progress-value-template` | Accessible progress value text. Supports `{label}`, `{score}`, and `{max}`. |
| `requirements-label` | Accessible name for the requirement checklist. |
| `input-unconfigured-message` | Fallback message when the component has no `for` attribute. |
| `input-missing-message` | Fallback message when the target input is missing. |

Apps can also assign a small messages object in JavaScript. Property values override attributes:

```js
const meter = document.querySelector('password-strength-meter');

meter.messages = {
  strengthLabels: {
    notRated: 'Not rated',
    tooWeak: 'Too weak',
    weak: 'Weak',
    fair: 'Fair',
    strong: 'Strong',
    veryStrong: 'Very strong'
  },
  requirementStatus: {
    met: 'Met',
    needed: 'Needed'
  },
  templates: {
    strength: 'Password strength: {label}',
    requirementsSummary: '{met} of {total} requirements met',
    live: 'Password strength: {label}',
    progressValue: '{label}, {score} of {max}'
  },
  aria: {
    progressLabel: 'Password strength score',
    requirementsLabel: 'Password requirements'
  },
  errors: {
    inputUnconfigured: 'Password input is not configured.',
    inputMissing: 'Password input is unavailable.'
  },
  requirements: {
    length: 'At least 12 characters'
  }
};
```

Localization precedence is: built-in English defaults, authored HTML and attributes, then the JavaScript `messages` property.

## Scoring

The score is intentionally explainable. One point is available for each authored requirement:

- At least 12 characters by default
- Includes an uppercase letter
- Includes a lowercase letter
- Includes a number
- Includes a symbol

Very common passwords and repeated character runs apply small penalties. Password values are never logged, stored, sent to an API, or written into DOM attributes.

The scoring utility returns locale-neutral strength levels such as `not-rated`, `weak`, `fair`, and `very-strong`. The Web Component turns those levels into localized labels.

## Accessibility

The demo connects the password input to helper text and visible feedback with `aria-describedby`. The meter uses a native `<progress>` element, visible text such as `Password strength: Fair`, and a checklist that says whether each requirement is met or still needed.

Live announcements use `aria-live="polite"` and `aria-atomic="true"`. The component updates the live region only when the strength label changes, so normal typing does not repeat the same announcement unnecessarily.

More detail is available in [docs/accessibility-notes.md](docs/accessibility-notes.md).
