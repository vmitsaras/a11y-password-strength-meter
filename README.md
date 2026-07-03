# A11y Password Strength Meter

Accessible password strength feedback for semantic password fields, built as a vanilla Web Component.

The package is intentionally small. It provides visual feedback, non-visual feedback, native progress semantics, a requirement checklist, and polite live announcements without a framework, backend service, external password API, password storage, or password-strength dependency.

## Installation

```bash
npm install a11y-password-strength-meter
```

```bash
pnpm add a11y-password-strength-meter
```

```bash
yarn add a11y-password-strength-meter
```

## Usage

Register the custom element explicitly, then initialize the meters in the current document. Importing the package does not auto-register the component.

```ts
import {
  definePasswordStrengthMeter,
  initPasswordStrengthMeters
} from "a11y-password-strength-meter";
import "a11y-password-strength-meter/styles.css";

definePasswordStrengthMeter();
initPasswordStrengthMeters();
```

## CSS

Import the default styles when you want the packaged visual treatment:

```ts
import "a11y-password-strength-meter/styles.css";
```

The component styles use the `.a11y-password-strength-meter` BEM block. Public custom properties are prefixed with `--a11y-password-strength-meter-*`:

```css
.a11y-password-strength-meter {
  --a11y-password-strength-meter-radius: 999px;
  --a11y-password-strength-meter-gap: 0.5rem;
  --a11y-password-strength-meter-danger: #b3261e;
  --a11y-password-strength-meter-warning: #946200;
  --a11y-password-strength-meter-good: #176b45;
  --a11y-password-strength-meter-strong: #0c492e;
}
```

The default CSS includes progress states for `data-strength="too-weak"`, `weak`, `fair`, `strong`, and `very-strong`, visible checklist status text, and reduced-motion safeguards.

## HTML Structure

Author the password field, helper text, visible feedback, and requirement checklist in HTML so the page remains understandable before JavaScript runs.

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
  <ul
    class="a11y-password-strength-meter__requirements"
    aria-label="Password requirements"
  >
    <li data-requirement="length" data-met="false">
      <span class="a11y-password-strength-meter__requirement-status">
        Needed
      </span>
      <span class="a11y-password-strength-meter__requirement-text">
        At least 12 characters
      </span>
    </li>
    <li data-requirement="uppercase" data-met="false">
      <span class="a11y-password-strength-meter__requirement-status">
        Needed
      </span>
      <span class="a11y-password-strength-meter__requirement-text">
        Includes an uppercase letter
      </span>
    </li>
    <li data-requirement="lowercase" data-met="false">
      <span class="a11y-password-strength-meter__requirement-status">
        Needed
      </span>
      <span class="a11y-password-strength-meter__requirement-text">
        Includes a lowercase letter
      </span>
    </li>
    <li data-requirement="number" data-met="false">
      <span class="a11y-password-strength-meter__requirement-status">
        Needed
      </span>
      <span class="a11y-password-strength-meter__requirement-text">
        Includes a number
      </span>
    </li>
    <li data-requirement="symbol" data-met="false">
      <span class="a11y-password-strength-meter__requirement-status">
        Needed
      </span>
      <span class="a11y-password-strength-meter__requirement-text">
        Includes a symbol
      </span>
    </li>
  </ul>
</password-strength-meter>
```

Supported `data-requirement` values are `length`, `uppercase`, `lowercase`, `number`, and `symbol`. For the length requirement, `data-length` overrides the component-level `min-length`.

## API

### `PasswordStrengthMeterElement`

The custom element class. Instances expose:

- `element`: the element itself.
- `messages`: optional message overrides.
- `update(options?)`: recalculates the UI from the observed input.
- `destroy()`: removes input listeners, cleans component-added `aria-describedby` values, clears initialized state, and dispatches `a11y-password-strength-meter:destroy`.

### `definePasswordStrengthMeter(tagName?)`

Registers the custom element if it has not already been registered. The default tag name is `password-strength-meter`.

### `createPasswordStrengthMeter(root, options?)`

Configures and initializes one `PasswordStrengthMeterElement`. Duplicate initialization returns the existing instance.

```ts
import {
  PasswordStrengthMeterElement,
  createPasswordStrengthMeter
} from "a11y-password-strength-meter";

const meter = document.querySelector("password-strength-meter");

if (meter instanceof PasswordStrengthMeterElement) {
  createPasswordStrengthMeter(meter, {
    inputId: "password",
    feedbackId: "password-strength-feedback",
    minLength: 12,
    announce: true
  });
}
```

### `initPasswordStrengthMeters(options?)`

Defines `<password-strength-meter>` and initializes every matching element in the current document. In non-browser environments without `document`, it returns an empty array.

### `getPasswordStrength(password, options?)`

Returns a local, explainable score and requirement state. Password values are not logged, stored, sent over the network, written into attributes, or included in lifecycle event detail.

### `PASSWORD_STRENGTH_METER_EVENTS`

Exports the lifecycle event names:

- `init`: `a11y-password-strength-meter:init`
- `change`: `a11y-password-strength-meter:change`
- `destroy`: `a11y-password-strength-meter:destroy`

## Options And Attributes

| Option | Attribute | Description |
| --- | --- | --- |
| `inputId` | `for` | ID of the password input the component observes. |
| `feedbackId` | `feedback-id` | ID assigned to the visible strength feedback. Defaults to `password-strength-feedback`. |
| `minLength` | `min-length` | Minimum character count for the length requirement. Defaults to `12`. |
| `announce` | `announce` | Set to `false` to disable polite live announcements. |
| `messages` | localized attributes | Overrides labels, templates, ARIA labels, error messages, or requirement text. |

Localized text can be customized with attributes such as `strength-label-fair`, `met-text`, `needed-text`, `strength-template`, `requirements-summary-template`, `live-template`, `progress-label`, `progress-value-template`, `requirements-label`, `input-unconfigured-message`, and `input-missing-message`.

## Events

Lifecycle events bubble and include the component instance in `detail.instance`.

| Event | Detail |
| --- | --- |
| `a11y-password-strength-meter:init` | `{ instance }` |
| `a11y-password-strength-meter:change` | `{ instance, label, metCount, result }` |
| `a11y-password-strength-meter:destroy` | `{ instance }` |

Event detail never includes the password value.

## Accessibility Notes

- The password field needs a visible `<label>`.
- Helper text and visible strength feedback should be connected with `aria-describedby`.
- The component renders a native `<progress>` element with a visible strength label and count text.
- The polite live region announces only when the strength label changes.
- Color is never the only state cue; the checklist and visible text remain available.
- Keyboard behavior uses native form controls and browser defaults.
- Default CSS respects `prefers-reduced-motion`.

More detail is available in [docs/accessibility-notes.md](docs/accessibility-notes.md). Still test with your target browsers and assistive technologies before shipping a production form.

## Security Boundaries

This package is local UI guidance only. It does not validate credentials for a backend and it is not a complete security system.

It never intentionally:

- Stores the password.
- Sends the password over the network.
- Logs the password.
- Writes password values into DOM attributes.
- Includes password values in lifecycle event detail.

## Examples And Demos

- [Basic package example](examples/basic): imports `../../dist/index.js` and `../../dist/styles.css`, so run `npm run build` first.
- Root Vite demos: `index.html`, `index-de.html`, and `status-icons.html`.
- GitHub Pages demo: <https://vmitsaras.github.io/a11y-password-strength-meter/>.

Run the local demo app with:

```bash
npm run dev
```

Build the published demo output with:

```bash
npm run demo:build
```

Build the GitHub Pages version with the project-page base path:

```bash
GITHUB_PAGES=true npm run demo:build
```

## GitHub Pages Deployment

This repo is configured for GitHub Actions deployment. The workflow builds the Vite demo into `demo-dist`, adds `.nojekyll`, and uploads that folder to GitHub Pages.

Repository settings should use:

- Pages source: GitHub Actions.
- Branch trigger: `main`.
- Expected URL: `https://vmitsaras.github.io/a11y-password-strength-meter/`.

## Docs Metadata

Docs metadata is available as a named export for aggregation in Astro/Starlight or another docs site:

```ts
import { docs } from "a11y-password-strength-meter/docs";
```

## Verification

Before release or public sharing, run:

```bash
npm run typecheck
npm run test
npm run build
npm run pack:check
npm run demo:build
```

Manual QA guidance is available in [docs/manual-qa-script.md](docs/manual-qa-script.md) and [docs/accessibility-test-scenarios.md](docs/accessibility-test-scenarios.md).
