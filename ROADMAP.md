# Roadmap

## Phase 1 — Accessible MVP

Status: complete.

- Static Vite demos exist for English, German localization, and authored SVG status icons.
- `<password-strength-meter>` observes a password input by ID.
- Password scoring is local, explainable, and separate from rendering.
- Visible feedback, native progress semantics, checklist states, and polite live announcements are present.
- Password values are not logged, stored, sent over the network, written into attributes, or included in event detail.

## Phase 2 — Package Normalization

Status: complete.

- Runtime package entry: `src/index.ts`
- Scoring utility: `src/lib/password-strength.ts`
- Docs metadata: `src/docs.ts`
- Default CSS export: `src/styles.css`
- Built-package example: `examples/basic`
- Vitest coverage: `test/index.test.ts`
- Package exports: `.`, `./docs`, `./styles.css`, and `./package.json`
- Release support files: Changesets config, changelog, and MIT license

## Phase 3 — Verification Baseline

Status: complete.

Required checks:

```bash
npm run typecheck
npm run test
npm run build
npm run pack:check
npm run demo:build
```

Use a temporary npm cache for `pack:check` if the local npm cache has root-owned files:

```bash
npm --cache /private/tmp/a11y-password-strength-meter-npm-cache run pack:check
```

## Future Enhancements

Keep future work small and package-friendly:

- Add manual accessibility QA notes from browser and screen reader checks.
- Add a compact copyable localization example if consumers ask for it.
- Add a password visibility toggle only if it remains outside the strength meter's core responsibility.
- Add more theme examples only if they reuse the existing CSS custom properties.
- Avoid authentication, password submission, backend validation, password storage, external password-checking APIs, and framework runtime dependencies.
