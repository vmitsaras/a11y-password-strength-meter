# Implementation Tasks

This project has been normalized from a Vite-only JavaScript demo into a TypeScript-first, framework-agnostic package while preserving the local Vite demos.

## Completed Package Normalization

- [x] Runtime package entry exists at `src/index.ts`.
- [x] Password scoring remains separate in `src/lib/password-strength.ts`.
- [x] Docs metadata exists at `src/docs.ts`.
- [x] Default package CSS ships from `src/styles.css`.
- [x] Demo entry calls explicit custom element registration from `src/main.ts`.
- [x] Basic built-package example exists in `examples/basic`.
- [x] Vitest coverage exists in `test/index.test.ts`.
- [x] Package config includes ESM exports for `.`, `./docs`, `./styles.css`, and `./package.json`.
- [x] TypeScript, tsdown, Vitest, and Changesets config files exist.
- [x] README and accessibility notes describe package usage and accessibility behavior.

## Current Verification Commands

```bash
npm run typecheck
npm run test
npm run build
npm run pack:check
npm run demo:build
```

If `npm run pack:check` fails because the local npm cache contains root-owned files, rerun the same check with a temporary cache:

```bash
npm --cache /private/tmp/a11y-password-strength-meter-npm-cache run pack:check
```

## Guardrails For Future Work

- Keep the package framework-agnostic and ESM-only.
- Do not add password storage, password submission, backend validation, or external password checking services.
- Do not log password values or include them in lifecycle event detail.
- Keep visual state aligned with semantic state.
- Keep the root Vite demos working when changing package markup or CSS.
- Update README, docs metadata, examples, and tests when the public API changes.
