# Basic Example

This example demonstrates the built package with semantic password-field markup, visible helper text, a native progress meter, requirement status text, and polite live announcements.

Build the package before opening `index.html` because the example imports from `../../dist/index.js` and `../../dist/styles.css`.

```bash
npm run build
```

Then open `examples/basic/index.html` from a local static server or a browser that allows local module imports.

## What To Try

- Tab to the password field and confirm the focus indicator is visible.
- Type `password`, then `Password123!`, then a longer mixed password such as `CorrectHorse12!Example`.
- Confirm the visible label, progress value, and checklist statuses update without relying on color alone.
- With a screen reader, confirm the password input has its label and helper text, and that strength changes are announced politely.

## Limits

The example is local UI guidance only. It does not submit a password, store a password, call a server, or check breached-password databases.
