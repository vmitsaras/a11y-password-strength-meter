# AGENTS.md

## Project Vision

Build a small, accessible password strength meter as a TypeScript-first, framework-agnostic Web Component package with preserved Vite demos.

The goal is not to create a full authentication system. The goal is to showcase:

- Accessible visual feedback
- Accessible non-visual feedback
- Native progress semantics
- Polite live announcements
- Color-independent communication
- Clean Web Component architecture
- A predictable npm package surface

Keep the project small, readable, portfolio-friendly, and package-friendly.

## Rendering And Package Strategy

Use a static Vite app for local demos.

Ship the reusable package through ESM exports:

- `a11y-password-strength-meter`
- `a11y-password-strength-meter/docs`
- `a11y-password-strength-meter/styles.css`

No SSR is required. No React, Vue, Svelte, Solid, Astro runtime, or client-side framework is required because the project is centered on one reusable interactive component.

Use progressive enhancement where possible. The base HTML should remain understandable before JavaScript runs.

## Architecture Rules

Use this structure:

```txt
src/
├── index.ts
├── docs.ts
├── main.ts
├── styles.css
├── lib/
│   └── password-strength.ts
└── styles/
    └── demo.css
examples/
└── basic/
test/
└── index.test.ts
```

The Web Component should:

- Be named `<password-strength-meter>`
- Observe a password input by ID
- Keep password scoring logic outside the component
- Render accessible feedback
- Avoid unnecessary Shadow DOM complexity unless styling isolation is needed
- Expose a small attribute/options API
- Degrade gracefully if the target input is missing
- Avoid auto-registering on package import
- Provide `destroy()` cleanup
- Avoid duplicate initialization

Do not build a full design system. Do not create generic abstractions before duplication exists.

## Public API

`src/index.ts` should export:

- `PasswordStrengthMeterElement`
- `definePasswordStrengthMeter()`
- `createPasswordStrengthMeter()`
- `initPasswordStrengthMeters()`
- `getPasswordStrength()`
- Public option, instance, result, requirement, and message types

Lifecycle events should bubble and include the instance in `detail`:

- `a11y-password-strength-meter:init`
- `a11y-password-strength-meter:change`
- `a11y-password-strength-meter:destroy`

Never include the password value in event detail.

## Password Strength Logic

Keep scoring simple and explainable.

Recommended factors:

- Length
- Uppercase letters
- Lowercase letters
- Numbers
- Symbols
- Repeated character penalties
- Very common password penalties, using a tiny local list only

Avoid complex entropy libraries in the MVP.

Do not send passwords anywhere. Do not log passwords. Do not store passwords. Do not use external APIs.

## Accessibility Requirements

The component must support:

- Proper `<label>` association for the password field
- Visible helper text
- `aria-describedby` connecting the input to help and feedback
- A visible text strength label
- A native `<progress>` element or equivalent semantic meter pattern
- Live announcements using `aria-live="polite"`
- No color-only communication
- Keyboard-friendly interaction
- Visible focus styles in demos
- Reduced motion support
- Sufficient color contrast

Prefer native HTML where possible. Prefer `<progress>` for the MVP unless there is a clear reason not to.

Announcements should use a polite live region and only occur when the strength level meaningfully changes.

## Styling Rules

Use plain CSS.

Package CSS should:

- Use `.a11y-password-strength-meter` as the BEM block
- Use public custom properties prefixed with `--a11y-password-strength-meter-*`
- Use private internal variables as `--_`
- Respect `prefers-reduced-motion`
- Avoid animation-heavy UI

Avoid Tailwind unless explicitly requested later.

## Security Rules

Never:

- Store the password
- Send the password over the network
- Log the password
- Expose password values in DOM attributes
- Include password values in error messages or lifecycle event detail
- Save password values to `localStorage` or `sessionStorage`

The strength meter is only local UI guidance. It is not a complete security system.

## Verification Checklist

Before marking work complete, verify:

- `npm run typecheck`
- `npm run test`
- `npm run build`
- `npm run pack:check`
- `npm run demo:build`

If the local npm cache blocks `pack:check` with root-owned files, use:

```bash
npm --cache /private/tmp/a11y-password-strength-meter-npm-cache run pack:check
```

## Anti-Patterns

Do not add:

- React
- Redux
- Authentication
- Real user accounts
- Backend password validation
- Password storage
- Password submission
- Complex routing
- Design-system architecture
- Unnecessary API routes
- Excessive animation
- Complex scoring algorithms
- External password checking services
