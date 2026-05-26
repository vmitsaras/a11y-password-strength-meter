
---

## 3. ROADMAP.md

```md
# ROADMAP.md

## Phase 1 — Foundation

### Goal

Set up a small Vite project with a clean vanilla JavaScript structure.

### Tasks

- Create Vite project
- Add base HTML page
- Add global CSS
- Add initial JavaScript entry file
- Create folders for components, library logic, and styles
- Add basic documentation files

### Acceptance Criteria

- `npm install` works
- `npm run dev` starts the app
- `npm run build` completes successfully
- `index.html` contains a basic password form
- project structure is simple and clear

---

## Phase 2 — MVP Features

### Goal

Build the accessible password strength meter as a Web Component.

### Tasks

- Create `<password-strength-meter>`
- Connect the component to a password input using a `for` attribute
- Create password scoring utility
- Display visible strength text
- Display progress indicator
- Display requirement checklist
- Add polite live announcements
- Add empty and neutral states
- Prevent password logging or storage

### Acceptance Criteria

- typing in the password field updates the meter
- visual feedback changes as password strength changes
- screen reader feedback is available through a live region
- progress semantics are present
- feedback is not color-only
- password value is never logged or stored

---

## Phase 3 — Polish

### Goal

Improve styling, accessibility, responsiveness, and documentation.

### Tasks

- Add responsive layout
- Improve focus states
- Improve contrast
- Add reduced-motion handling
- Add accessibility notes page or markdown file
- Add usage examples
- Add component API documentation
- Test with keyboard navigation
- Test with browser accessibility tree

### Acceptance Criteria

- UI is clear on mobile and desktop
- focus states are visible
- reduced motion preference is respected
- component usage is documented
- accessibility behavior is documented
- no unnecessary dependencies are added

---

## Phase 4 — Optional Enhancements

### Goal

Add only useful improvements after the MVP is complete.

### Optional Tasks

- Add password visibility toggle
- Add copy-paste example page
- Add configurable strength labels
- Add configurable minimum length
- Add custom event dispatching
- Add automated tests
- Add npm package build
- Add Storybook only if the component becomes part of a larger component library

### Acceptance Criteria

- enhancements do not complicate the MVP
- accessibility remains intact
- component API remains small
- no framework is introduced without strong justification