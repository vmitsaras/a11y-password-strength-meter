# Password Strength Meter

An accessible password strength meter built with **vanilla JavaScript**, **Web Components**, and **Vite**.

The component provides both visual and non-visual feedback, using native progress semantics, live announcements, and color-independent communication.

## Purpose

This project showcases how to build an accessible interactive form component without relying on React or a large framework.

It is intended for:

- accessibility portfolio demos
- frontend component practice
- Web Component experimentation
- progressive enhancement examples
- CPACC / WAS accessibility learning material

## Tech Stack

- Vite
- Vanilla JavaScript
- Web Components
- HTML
- CSS
- No frontend framework
- No external UI library

## Core Features

- Custom `<password-strength-meter>` Web Component
- Native password input support
- Accessible strength feedback
- Visual strength meter
- Non-visual screen reader announcements
- Color-independent communication
- Keyboard-friendly form interaction
- Reduced-motion friendly styling
- Clear error/help text patterns

## Accessibility Goals

The component should demonstrate:

- semantic HTML
- accessible form labeling
- proper password field associations
- native `<progress>` semantics where useful
- `aria-live` announcements for strength updates
- visible text feedback in addition to color
- no color-only communication
- keyboard support
- visible focus states
- reduced motion support

## Suggested Demo Content

The demo page should include:

- a password field
- the password strength meter
- helper text explaining requirements
- live feedback such as:
  - Very weak
  - Weak
  - Fair
  - Good
  - Strong
- checklist-style feedback:
  - At least 12 characters
  - Includes uppercase letter
  - Includes lowercase letter
  - Includes number
  - Includes symbol

## Installation

```bash
npm install
npm run dev

Folder Structure
/
├── index.html
├── package.json
├── vite.config.js
├── src/
│   ├── main.js
│   ├── components/
│   │   └── password-strength-meter.js
│   ├── lib/
│   │   └── password-strength.js
│   └── styles/
│       └── global.css
└── docs/
    └── accessibility-notes.md

##Component API

Example usage:

```html
<label for="password">Password</label>
<input
  id="password"
  name="password"
  type="password"
  autocomplete="new-password"
  aria-describedby="password-help password-strength-feedback"
/>

<p id="password-help">
  Use at least 12 characters with a mix of letters, numbers, and symbols.
</p>

<password-strength-meter
  for="password"
  feedback-id="password-strength-feedback"
></password-strength-meter>
```

## Atributes
| Attribute     | Purpose                                               |
| ------------- | ----------------------------------------------------- |
| `for`         | ID of the password input the component should observe |
| `feedback-id` | ID used for accessible feedback association           |
| `min-length`  | Optional minimum password length                      |
| `announce`    | Enables or disables live announcements                |

Design Notes

The UI should not communicate strength through color alone.

Use:

text labels
progress value
checklist items
icons only when paired with text
clear state messages

Avoid:

vague feedback like “bad password”
color-only red/yellow/green states
overly aggressive validation before the user starts typing
hiding important feedback from assistive technologies
Deployment

This project can be deployed as a static site to:

Netlify
Vercel
GitHub Pages
Cloudflare Pages
Future Improvements

Only after the MVP works:

copyable Web Component documentation page
theme tokens
form integration examples
password visibility toggle
validation summary example
automated accessibility tests
npm package build