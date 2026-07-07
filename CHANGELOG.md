# Changelog

## 1.0.0 - 2026-07-07

### Added

- Initial stable release of `a11y-password-strength-meter`.
- Added the vanilla TypeScript password strength meter plugin for authored semantic password fields.
- Added local, explainable password scoring with requirement states for length, uppercase, lowercase, number, and symbol checks.
- Added accessible UI updates with visible strength feedback, native progress semantics, requirement status text, and polite live announcements.
- Added package exports for the plugin API, docs metadata, and default CSS.
- Added Vite demos for the default meter, localized labels, status icons, and a registration form example.

### Notes

- Password values are processed locally in the browser only. The package does not store, log, send, or include password values in lifecycle event detail.
