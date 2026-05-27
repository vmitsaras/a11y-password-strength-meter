# IMPLEMENTATION_TASKS.md

## Task 1 — Initialize Vite Project

### Objective

Create a minimal Vite project using vanilla JavaScript.

### Files Likely Affected

```txt
package.json
vite.config.js
index.html
src/main.js
src/styles/demo.css
src/styles/password-strength-meter.css

### Dependencies

None.

Acceptance Criteria
app starts with npm run dev
app builds with npm run build
no frontend framework is installed
no unnecessary dependencies are added
Notes for Codex

Use the vanilla Vite template.

Do not install React.

Do not install UI libraries.


## Task 2 — Create Base HTML Structure
Task 2 — Create Base Demo Page
Objective

Create the initial password form that will host the Web Component.

Files Likely Affected
index.html
src/main.js
src/styles/demo.css
src/styles/password-strength-meter.css

Dependencies

Task 1.

Acceptance Criteria
page has a clear heading
page has a short description
password input has a visible label
helper text explains password requirements
input uses autocomplete="new-password"
input uses aria-describedby
layout works on mobile and desktop
Notes for Codex

Use semantic HTML.

Avoid placeholder-only labels.

Do not add form submission behavior yet.

## Task 3 — Add Password Scoring Utility
Objective

Create a small, explainable password scoring function.

Files Likely Affected
src/lib/password-strength.js

Dependencies

Task 1.

Acceptance Criteria
exports a reusable function
accepts a password string
returns a normalized result object
does not mutate external state
does not log passwords
includes requirement checks
Suggested Return Shape

```json
{
  score: 3,
  maxScore: 5,
  level: "fair",
  requirements: [
    {
      id: "length",
      label: "At least 12 characters",
      met: true
    }
  ]
}
```

Notes for Codex

Keep the logic simple.

Do not use external password strength libraries in the MVP.

## Task 4 — Create Web Component Shell
Objective

Create the <password-strength-meter> component and register it.

Files Likely Affected
src/components/password-strength-meter.js

Acceptance Criteria
component is defined once
component reads the for attribute
component finds the matching password input
component handles missing input gracefully
component listens for input events
component cleans up listeners when disconnected
Notes for Codex

Use vanilla custom elements.

Avoid framework patterns.

Keep the component readable.

## Task 5 — Render Visible Feedback
Objective

Render strength text, progress, and checklist feedback.

Files Likely Affected
src/components/password-strength-meter.js
src/styles/password-strength-meter.css

Dependencies

Task 3
Task 4

Acceptance Criteria
visible strength label is shown
progress indicator is shown
checklist is shown
empty password state is neutral
color is not the only indicator
each requirement has visible text
Notes for Codex

Prefer native <progress> for MVP.

Use text such as:
"Too Weak", "Weak", "Fair", "Strong", "Very Strong"
Password strength: Fair
3 of 5 requirements met

## Task 6 — Add Screen Reader Feedback  — Add Non-Visual Announcements
Objective

Add polite live announcements for screen reader users.

Files Likely Affected
src/components/password-strength-meter.js

Dependencies

Task 5.

Acceptance Criteria
live region uses aria-live="polite"
live region uses aria-atomic="true"
announcements occur when strength level changes
announcements do not repeat unnecessarily
visible feedback and live feedback stay consistent
Notes for Codex

Do not use aria-live="assertive".

Do not announce every small checklist change unless needed.

## Task 7 — Improve Accessibility Details
Objective

Ensure the full demo works for keyboard and assistive technology users.

Files Likely Affected
index.html
src/components/password-strength-meter.js
src/styles/demo.css
src/styles/password-strength-meter.css
docs/accessibility-notes.md

Dependencies

Task 5
Task 6

Acceptance Criteria
input has accessible name
helper text is associated with input
feedback is associated with input
focus states are visible
progress semantics are correct
no clickable divs are used
no unnecessary ARIA is added
accessibility notes document the decisions
Notes for Codex

Use native HTML first.

ARIA should support the experience, not patch poor markup.


## Task 8 — Style the Demo
Objective

Create a clean, modern, responsive demo page.

Files Likely Affected
src/styles/demo.css
src/styles/password-strength-meter.css
Dependencies

Task 2
Task 5

Acceptance Criteria
page is readable on mobile
page is readable on desktop
meter is visually clear
contrast is sufficient
focus states are obvious
reduced motion is respected
UI does not depend on color alone
Notes for Codex

Use plain CSS.

No animation library.

No design-system setup.

## Task 9 — Add Component Documentation
Objective

Document how to use the Web Component.

Files Likely Affected
README.md
docs/accessibility-notes.md
Dependencies

Task 4
Task 5
Task 6

Acceptance Criteria
README includes usage example
README documents supported attributes
README explains accessibility behavior
accessibility notes explain progress semantics
accessibility notes explain live announcements
accessibility notes explain color-independent communication
Notes for Codex

Keep documentation practical.

Do not over-explain obvious Vite behavior.

## Task 10 — Final Review
Objective

Verify the MVP is stable, accessible, and simple.

Files Likely Affected
README.md
AGENTS.md
ROADMAP.md
IMPLEMENTATION_TASKS.md
src/
index.html
Dependencies

All previous tasks.

Acceptance Criteria
npm run build passes
no password values are logged
no password values are stored
no external password APIs are used
no unnecessary dependencies are installed
keyboard navigation works
screen reader feedback is available
progress semantics are present
visual feedback is understandable without color
Notes for Codex

Do not add new features during final review.

Only fix issues required to complete the MVP.
