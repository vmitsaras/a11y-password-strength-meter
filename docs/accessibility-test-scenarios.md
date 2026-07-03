# Manual Accessibility Test Scenarios

## Summary

These scenarios cover the password strength meter component, root Vite demo, secondary demos, and dist-based basic example. Main risk areas are live announcement timing, focus visibility, mobile reflow, forced-colors visibility, and keeping password values out of public UI or event detail.

## Test Environment

- Keyboard only: Chrome latest and Firefox latest.
- Desktop browser: Chrome, Firefox, Safari where available.
- Mobile/touch viewport: 390px and 320px minimum.
- Screen reader combination: NVDA + Firefox or Chrome on Windows, or VoiceOver + Safari on macOS/iOS.
- 200% zoom: browser zoom at 200%.
- Forced colors / high contrast: Windows forced colors where available.
- Reduced motion: OS-level reduced motion enabled.

## Scenario Index

| ID | Area | Mode | Priority |
|---|---|---|---|
| A11Y-KBD-001 | Root demo password field | Keyboard | High |
| A11Y-SR-001 | Strength updates | Screen reader | High |
| A11Y-ZOOM-001 | Root demo and docs | Zoom and reflow | High |
| A11Y-HC-001 | Progress and requirement states | Forced colors | Medium |
| A11Y-RM-001 | Demo pages | Reduced motion | Low |
| A11Y-FORM-001 | Password field relationships | Forms | High |
| A11Y-DYN-001 | Live region behavior | Dynamic content | High |

## Keyboard Scenarios

### Scenario ID: A11Y-KBD-001 - Complete the root demo with keyboard only

**Area:** Root demo password field  
**Mode:** Keyboard  
**Priority:** High  
**User goal:** Reach and use the password field without a mouse.  
**Setup:** Open the root demo; do not use a mouse.  
**Steps:**
1. Press Tab from the top of the page.
2. Use the skip link to move to the demo.
3. Continue tabbing through navigation and into the password field.
4. Type `CorrectHorse12!Example`.
5. Press Shift+Tab back through the page.

**Expected result:**
- Focus order is logical.
- The skip link is visible when focused.
- The password input has a visible focus indicator.
- Typing updates strength text, progress, and checklist status.

**Failure signs:**
- Focus gets trapped or lost.
- The focused element is not visible.
- The password field cannot be reached by keyboard.

**Notes / likely files:** `index.html`, `src/styles/demo.css`, `src/index.ts`.

## Touch Scenarios

### Scenario ID: A11Y-TCH-001 - Use the demo on a narrow touch viewport

**Area:** Root demo  
**Mode:** Touch  
**Priority:** Medium  
**User goal:** Read the docs and type into the password field on a phone-width viewport.  
**Setup:** 390px viewport; mobile browser or device emulator.  
**Steps:**
1. Open the root demo.
2. Tap the password field.
3. Type `Password123!Example`.
4. Scroll through the docs sections.

**Expected result:**
- The virtual keyboard does not hide the focused input permanently.
- Navigation links and project links are tappable.
- No horizontal page scrolling is required.

**Failure signs:**
- Content overlaps while the keyboard is open.
- Links or input are too cramped to tap reliably.
- Code blocks force page-level horizontal scroll.

**Notes / likely files:** `index.html`, `src/styles/demo.css`.

## Screen Reader Scenarios

### Scenario ID: A11Y-SR-001 - Confirm names, descriptions, progress, and announcements

**Area:** Password meter component  
**Mode:** Screen reader  
**Priority:** High  
**User goal:** Understand the password field and changing strength feedback non-visually.  
**Setup:** NVDA + Firefox or VoiceOver + Safari.  
**Steps:**
1. Navigate to the password field.
2. Confirm the field is announced as "Create password" with helper or feedback context.
3. Type `password`.
4. Type `Password123!`.
5. Type `CorrectHorse12!Example`.
6. Navigate to the progress and checklist content.

**Expected result:**
- The input has an accessible name.
- Strength changes are announced politely when the level changes.
- Progress has a useful accessible name and value text.
- Checklist items expose text state, not color alone.

**Failure signs:**
- The input is announced without a label.
- Every keystroke creates repetitive live-region chatter.
- The progress value is unnamed or unclear.

**Notes / likely files:** `src/index.ts`, `index.html`, `docs/accessibility-notes.md`.

## Zoom And Reflow Scenarios

### Scenario ID: A11Y-ZOOM-001 - Verify 320px width and 200% zoom

**Area:** Root demo and docs  
**Mode:** Zoom and reflow  
**Priority:** High  
**User goal:** Read and use the demo with enlarged content.  
**Setup:** 320px viewport and 200% browser zoom.  
**Steps:**
1. Open the root demo.
2. Scroll from header through footer.
3. Type `Donaudampfschifffahrtsgesellschaftskapitan12!`.
4. Inspect code blocks and docs grids.

**Expected result:**
- Text wraps without overlapping.
- Code blocks scroll internally if needed.
- Password field, progress, and checklist remain usable.
- No two-dimensional scrolling is required for the page.

**Failure signs:**
- Headings or long words overflow the viewport.
- The checklist becomes unreadable.
- The page requires horizontal scrolling outside code blocks.

**Notes / likely files:** `src/styles/demo.css`, `index.html`, `index-de.html`.

## Forced Colors / High Contrast Scenarios

### Scenario ID: A11Y-HC-001 - Verify state cues in forced colors

**Area:** Progress and requirement states  
**Mode:** Forced colors  
**Priority:** Medium  
**User goal:** Understand state when custom colors are overridden.  
**Setup:** Windows forced colors or high-contrast mode.  
**Steps:**
1. Open the root demo.
2. Type `Password123!Example`.
3. Inspect focus indicator, progress, status badges, and links.

**Expected result:**
- Requirement status text remains visible.
- Focus is visible.
- Links remain distinguishable.
- Color is not required to understand the strength state.

**Failure signs:**
- Status pills disappear.
- Focus outline is not visible.
- The only state difference is color.

**Notes / likely files:** `src/styles.css`, `src/styles/demo.css`.

## Reduced Motion Scenarios

### Scenario ID: A11Y-RM-001 - Verify reduced motion setting

**Area:** Demo pages  
**Mode:** Reduced motion  
**Priority:** Low  
**User goal:** Avoid unnecessary motion while using the demo.  
**Setup:** Enable OS-level reduced motion.  
**Steps:**
1. Open each demo page.
2. Use the password input.
3. Navigate through links and sections.

**Expected result:**
- No meaningful animation or smooth scrolling is required to use the page.
- State changes are immediate and understandable.

**Failure signs:**
- Smooth scrolling or transitions remain prominent.
- Focus movement depends on animation timing.

**Notes / likely files:** `src/styles.css`, `src/styles/demo.css`.

## Form Scenarios

### Scenario ID: A11Y-FORM-001 - Verify password input relationships

**Area:** Password field  
**Mode:** Forms  
**Priority:** High  
**User goal:** Understand what the field is and what guidance applies.  
**Setup:** Inspect the DOM and use a screen reader if available.  
**Steps:**
1. Confirm the label `for` matches the input `id`.
2. Confirm `aria-describedby` references helper and feedback IDs.
3. Type a password and inspect whether the feedback ID remains connected.
4. Destroy the instance in a local console test if needed and confirm component-added description IDs are cleaned up.

**Expected result:**
- Label and description relationships are present.
- The component adds only missing feedback description IDs.
- Destroy cleanup does not remove author-provided helper IDs.

**Failure signs:**
- Input has no label or description.
- Destroy removes unrelated `aria-describedby` IDs.

**Notes / likely files:** `src/index.ts`, `index.html`, `examples/basic/index.html`.

## Dynamic Content Scenarios

### Scenario ID: A11Y-DYN-001 - Verify live region update frequency

**Area:** Strength live region  
**Mode:** Dynamic content  
**Priority:** High  
**User goal:** Receive useful state changes without noisy repetition.  
**Setup:** Screen reader running.  
**Steps:**
1. Type one character at a time until the label changes.
2. Continue typing characters that stay at the same strength level.
3. Add characters that move to a new strength level.

**Expected result:**
- The live region announces when the visible strength label changes.
- It does not repeat the same level on every keystroke.

**Failure signs:**
- Repeated identical announcements occur while typing.
- No announcement occurs when the level changes.

**Notes / likely files:** `src/index.ts`.

## Suggested Fix Areas

- `src/index.ts` if live announcements, `aria-describedby`, progress attributes, or destroy cleanup regress.
- `src/styles.css` if requirement status, progress, forced colors, or reduced motion regress.
- `src/styles/demo.css` if focus visibility, skip link, responsive layout, or code-block overflow regress.
- `index.html`, `index-de.html`, and `status-icons.html` if authored labels, helper text, or checklist markup drift.

## Final QA Checklist

- [ ] Core flow works with keyboard only.
- [ ] Focus order is logical.
- [ ] Focus is always visible.
- [ ] Escape behavior is not required for this UI.
- [ ] Touch users can complete the same task.
- [ ] No hover-only information is required.
- [ ] Page works at 200% zoom.
- [ ] Content reflows without clipping.
- [ ] Screen reader users get names, roles, states, and useful announcements.
- [ ] No custom form errors are present.
- [ ] Forced colors preserve text, controls, icons, and focus.
- [ ] Reduced motion users do not receive large or unnecessary animation.
- [ ] Dynamic updates are announced only when useful.
- [ ] No keyboard trap exists.
