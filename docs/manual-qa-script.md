# Manual QA Script

## Summary

This script verifies the password strength meter package, root Vite demos, GitHub Pages output, README snippets, and accessibility-sensitive password feedback before public sharing or npm release.

## Test Scope

- In scope: package build, type declarations, exports, CSS export, root demos, GitHub Pages output, README snippets, and accessibility-sensitive password feedback.
- Out of scope: real account creation, backend password validation, password submission, breached-password checks, and automated publishing.
- Main user goals: install the package, initialize the plugin, type a password, understand strength feedback visually and non-visually, and open the Pages demo.
- Risk areas: broken package exports, stale docs snippets, wrong Pages base path, screen reader announcement noise, mobile reflow, and password values leaking into public UI or event detail.

## Test Environment

- Browser/device: Chrome latest, Firefox latest, and Safari where available.
- Viewports: 320px, 390px, 768px, 1024px, and 1280px.
- Required setup: run the automated commands in the package root.
- Required test data: empty value, `password`, `Password123!`, `CorrectHorse12!Example`, `aaaaaaaaaaaa`, and `Donaudampfschifffahrtsgesellschaftskapitan12!`.
- Feature flags/config: use `GITHUB_PAGES=true` only when testing project-page output.
- User roles/accounts: not applicable.

## Scenario Index

| ID | Scenario | Priority | Area |
| --- | --- | ---: | --- |
| QA-PKG-001 | Package build and dry-run pack | Critical | Package |
| QA-001 | Root demo happy path | Critical | Demo |
| QA-DOCS-001 | README copy-paste snippets | High | Docs |
| QA-RWD-001 | Responsive Pages demo | High | Layout |
| QA-A11Y-001 | Keyboard and live feedback spot check | High | Accessibility |
| QA-ERROR-001 | Missing or unconfigured input state | Medium | Plugin |
| QA-REG-001 | Secondary demos still work | Medium | Regression |

## Test Scenarios

### QA-PKG-001 - Package build and dry-run pack

**Priority:** Critical
**Area:** Package/build
**User goal:** Confirm consumers can import package files after build.
**Preconditions:** Dependencies are installed.
**Test data:** Not applicable.

Steps:

1. Run `npm run typecheck`.
2. Run `npm run test`.
3. Run `npm run build`.
4. Run `npm run pack:check`.
5. Inspect the dry-run pack output.

Expected result:

- All commands pass.
- Pack output includes `dist/index.js`, `dist/index.d.ts`, `dist/docs.js`, `dist/docs.d.ts`, `dist/styles.css`, `README.md`, `CHANGELOG.md`, `LICENSE`, and `package.json`.
- Pack output excludes `node_modules`, `.env`, test files, and demo source files.

Failure signs:

- Any command exits non-zero.
- Exported files listed in `package.json` are missing from `dist`.
- Dry-run pack includes private or unrelated files.

### QA-001 - Root demo happy path

**Priority:** Critical
**Area:** Demo
**User goal:** Use the live demo and understand password strength feedback.
**Preconditions:** Run `npm run dev` or serve the built demo.
**Test data:** `password`, `Password123!`, `CorrectHorse12!Example`.

Steps:

1. Open the root demo.
2. Focus the password field.
3. Type `password`.
4. Replace it with `Password123!`.
5. Replace it with `CorrectHorse12!Example`.

Expected result:

- The input has a visible label and helper text.
- The strength label, progress bar, count text, and requirement statuses update.
- Checklist text communicates state without relying on color.
- No password value appears elsewhere in the DOM as an attribute or visible message.

Failure signs:

- The plugin does not initialize.
- The progress bar remains unchanged while typing.
- Requirement text is color-only or missing.
- Console shows module import or asset errors.

### QA-DOCS-001 - README Copy-Paste Snippets

**Priority:** High
**Area:** Docs
**User goal:** Follow README usage without guessing.
**Preconditions:** Read the current README.
**Test data:** Not applicable.

Steps:

1. Compare README import snippets with `package.json` exports.
2. Compare documented functions and events with `src/index.ts`.
3. Compare CSS variables with `src/styles.css`.
4. Compare example paths with files that exist.

Expected result:

- Snippets use `a11y-password-strength-meter`, `/docs`, and `/styles.css` correctly.
- Events, options, methods, and limitations match source behavior.
- No unsupported WCAG, release, or password-security claims appear.

Failure signs:

- README mentions missing exports or missing links.
- Docs claim automatic initialization on import.
- Docs claim complete authentication or compliance behavior.

### QA-RWD-001 - Responsive Pages Demo

**Priority:** High
**Area:** Layout
**User goal:** Read and use the public demo on small and large screens.
**Preconditions:** Run `GITHUB_PAGES=true npm run demo:build`, then preview `demo-dist`.
**Test data:** `Donaudampfschifffahrtsgesellschaftskapitan12!`.

Steps:

1. Open the built demo at the project base path.
2. Check 320px, 390px, 768px, 1024px, and 1280px widths.
3. Check 200% browser zoom.
4. Type the long test password.

Expected result:

- No page-level horizontal scrolling.
- Code blocks scroll within themselves if needed.
- Long text wraps without overlapping controls.
- The password field and checklist remain reachable.

Failure signs:

- Demo content is clipped.
- Text overlaps the progress meter or checklist.
- Navigation links or code blocks force page-level horizontal scroll.

### QA-A11Y-001 - Keyboard And Live Feedback Spot Check

**Priority:** High
**Area:** Accessibility
**User goal:** Operate the demo without a mouse and receive useful updates.
**Preconditions:** Use keyboard only; optionally run NVDA + Firefox or VoiceOver + Safari.
**Test data:** `password`, `Password123!`, `CorrectHorse12!Example`.

Steps:

1. Tab from the top of the page to the skip link, navigation, and password field.
2. Confirm the focused element is visible at each stop.
3. Type each test value slowly.
4. With a screen reader, listen for strength changes.

Expected result:

- Focus order is logical.
- Focus is always visible.
- Strength announcements occur only when the strength label changes.
- The input is announced with its label and helper or feedback relationship.

Failure signs:

- Keyboard focus disappears.
- Screen reader repeats every keystroke as a full strength announcement.
- The input lacks a useful accessible name or description.

### QA-ERROR-001 - Missing Or Unconfigured Input State

**Priority:** Medium
**Area:** Plugin
**User goal:** Confirm configuration errors are understandable and non-fatal.
**Preconditions:** Use a temporary local page or console edit.
**Test data:** Not applicable.

Steps:

1. Remove `data-input-id` from a local test root.
2. Confirm the plugin shows the unconfigured message.
3. Restore `data-input-id` and point it to a missing ID.
4. Confirm the plugin shows the unavailable message.

Expected result:

- The plugin does not throw.
- Visible feedback and progress reset to a safe unavailable state.
- The checklist returns to needed status.

### QA-REG-001 - Secondary Demos Still Work

**Priority:** Medium
**Area:** Regression
**User goal:** Confirm the additional demos still initialize after the package changes.
**Preconditions:** Run `npm run dev` or serve `demo-dist`.
**Test data:** `Password123!Example`.

Steps:

1. Open `localized.html`.
2. Open `status-icons.html`.
3. Open `register-form.html`.
4. Type the test password in each demo.

Expected result:

- Each demo initializes the password strength meter.
- Localized copy remains localized.
- Icon-status requirements include text alternatives.
- Registration form validation and password feedback both work without console errors.

## Edge Case Scenarios

### QA-EDGE-001 - Empty, Repeated, And Common Passwords

**Priority:** Medium
**Area:** Strength logic

Steps:

1. Leave the input empty.
2. Type `aaaaaaaaaaaa`.
3. Type `password`.
4. Type `12345678`.

Expected result:

- Empty input shows the not-rated state.
- Repeated and common passwords receive lower scores.
- No password value is logged or reflected into attributes.

## Accessibility Spot Checks

- Keyboard: complete the demo without a mouse and verify focus visibility.
- Screen reader: verify label, description, progress, checklist, and live updates.
- Forced colors: verify text, borders, focus, progress, and icons remain visible.
- Reduced motion: enable reduced motion and confirm no meaningful animation remains.
- Zoom: check 200% zoom and 320px width without clipped content.

## Responsive Spot Checks

- 320px: root demo and docs remain readable.
- 390px: mobile navigation wraps cleanly.
- 768px: demo and docs stack predictably.
- 1024px and 1280px: docs grids use available width without crowding.
- Long localized strings: `localized.html` does not overflow.

## Data Persistence / State Checks

Not applicable. The plugin does not use `localStorage`, `sessionStorage`, cookies, server state, or account state.

## Release Decision

- Pass criteria: automated commands pass, built Pages output works under `/a11y-password-strength-meter/`, demos work, docs match exports, and no critical accessibility blocker appears.
- Blockers: failed build/test/typecheck/pack, missing `demo-dist/index.html`, broken Pages asset paths, missing package export files, or password values exposed.
- Nice-to-fix issues: minor copy clarity, non-blocking console sourcemap warnings, and small visual polish.
- Suggested next tests: browser console pass in Chrome, Firefox, and Safari; one NVDA or VoiceOver pass before public launch.

## Final QA Checklist

- [ ] Main happy path works.
- [ ] Empty state works.
- [ ] Error state works for missing or unconfigured input.
- [ ] Keyboard interaction works.
- [ ] Mobile layout works.
- [ ] No persistent data is created.
- [ ] No obvious regression in secondary demos.
- [ ] No console errors.
- [ ] No broken docs/examples.
