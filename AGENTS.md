
---

## 2. AGENTS.md

```md
# AGENTS.md

## Project Vision

Build a small, accessible password strength meter using vanilla JavaScript, Web Components, and Vite.

The goal is not to create a full authentication system.

The goal is to showcase:

- accessible visual feedback
- accessible non-visual feedback
- progress semantics
- live announcements
- color-independent communication
- clean Web Component architecture

Keep the project small, readable, and portfolio-friendly.

## Rendering Strategy

Use a static Vite app.

No SSR is required.

No React is required.

No client-side framework is required because the project is centered on one reusable interactive component.

Use progressive enhancement where possible.

The base HTML should remain understandable even before JavaScript runs.

## Architecture Rules

Use this structure:

```txt
src/
├── main.js
├── components/
│   └── password-strength-meter.js
├── lib/
│   └── password-strength.js
└── styles/
    ├── demo.css
    └── password-strength-meter.css

```

Component Rules

The Web Component should:

be named <password-strength-meter>
observe a password input by ID
keep password scoring logic outside the component
render accessible feedback
avoid unnecessary Shadow DOM complexity unless styling isolation is needed
expose a small attribute-based API
degrade gracefully if the target input is missing

Do not build a full design system.

Do not create generic abstractions before duplication exists.

Password Strength Logic

Keep the scoring simple and explainable.

Recommended factors:

length
uppercase letters
lowercase letters
numbers
symbols
repeated character penalties
very common password penalties, using a tiny local list only

Avoid complex entropy libraries in the MVP.

Do not send passwords anywhere.

Do not log passwords.

Do not store passwords.

Do not use external APIs.

Accessibility Requirements

The component must support:

proper <label> association for the password field
visible helper text
aria-describedby connecting the input to help and feedback
a visible text strength label
a native <progress> element or equivalent semantic meter pattern
live announcements using aria-live="polite"
no color-only communication
keyboard-friendly interaction
visible focus styles
reduced motion support
sufficient color contrast

Progress Semantics

Prefer native HTML where possible.

Use either:

```html
<progress value="3" max="5"></progress>

<div role="progressbar" aria-valuemin="0" aria-valuemax="5" aria-valuenow="3">
```

Prefer `<progress>` for the MVP unless there is a clear reason not to.

The visual label must still be visible as text.

Example:
`Password strength: Good`

## Announcements

Use a polite live region.

Do not announce on every keystroke if the message has not meaningfully changed.

Only announce when the strength level changes.

Example:

```html
<p aria-live="polite" aria-atomic="true">
  Password strength: Good
</p>
``` 
Avoid assertive announcements for normal typing feedback.

Color-Independent Communication

Do not rely only on red, yellow, or green.

Every state must also include:

text label
progress value
checklist state
optional icon with accessible text or hidden decorative status

Good:
- "Password strength: Weak"
- "Password strength: Fair"
Strength: Fair — 3 of 5 requirements met

Bad:
Only changing the bar from red to yellow

## Styling Rules

Use plain CSS.

Use CSS custom properties for simple theming.

Example tokens:

```css
:root {
  --meter-radius: 999px;
  --meter-gap: 0.5rem;
}
```

Avoid Tailwind for this project unless explicitly requested later.

Avoid animation-heavy UI.

Respect reduced motion:

```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms;
    transition-duration: 0.01ms;
  }
}
```

JavaScript Rules

Use modern browser APIs.

Keep code readable.

Prefer small functions.

Avoid large dependencies.

Do not use:

React
Vue
Redux
Zustand
jQuery
password strength npm libraries for MVP
API routes
backend services
Security Rules

Never:

store the password
send the password over the network
log the password
expose password values in DOM attributes
include password values in error messages
save password values to localStorage or sessionStorage

The strength meter is only local UI guidance.

It is not a complete security system.

Performance Rules

The component should:

load minimal JavaScript
avoid heavy libraries
avoid unnecessary re-renders
debounce only if needed
use efficient DOM updates
keep CSS small
Testing Checklist

Before marking the MVP complete, verify:

password input has an accessible name
helper text is connected with aria-describedby
feedback is visible on screen
feedback is announced to screen readers
strength is not communicated by color alone
the component works with keyboard only
focus styles are visible
empty input has a neutral state
no password value is logged
no password value is stored
build passes with npm run build
Agent Responsibilities
Planner Agent

Controls scope.

Responsibilities:

keep the MVP small
prevent unnecessary features
maintain ROADMAP.md
split work into safe tasks
Architect Agent

Defines structure.

Responsibilities:

choose component boundaries
decide whether Shadow DOM is needed
define data flow
keep scoring logic separate from rendering
Builder Agent

Implements small tasks.

Responsibilities:

follow IMPLEMENTATION_TASKS.md
avoid scope creep
write readable code
update docs when behavior changes
Accessibility Reviewer

Reviews accessibility.

Responsibilities:

check semantic HTML
check form labeling
check live announcements
check progress semantics
check color-independent communication
check keyboard support
check visible focus states
Performance Reviewer

Reviews performance.

Responsibilities:

check bundle size
remove unnecessary dependencies
avoid framework creep
confirm no heavy animation libraries are added
Merge Reviewer

Final consistency check.

Responsibilities:

verify project runs
verify docs match implementation
verify accessibility checklist is complete
verify no passwords are logged or stored
Anti-Patterns

Do not add:

React
Redux
authentication
real user accounts
backend password validation
password storage
password submission
complex routing
design-system architecture
unnecessary API routes
excessive animation
complex scoring algorithms
external password checking services in MVP
Definition of Done

The MVP is done when:

the Vite app runs
the Web Component works
the strength meter updates visually
the strength meter updates non-visually
progress semantics are present
feedback does not rely on color alone
the component is documented
accessibility notes are included
production build succeeds
