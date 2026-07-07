const isViteProcessed =
  typeof import.meta.env === "object" &&
  import.meta.env !== null;

async function loadPasswordStrengthMeter() {
  if (isViteProcessed) {
    return import("./index.ts");
  }

  const staticPackageModulePath = new URL(
    ["..", "dist", "index.js"].join("/"),
    import.meta.url
  ).href;

  return import(/* @vite-ignore */ staticPackageModulePath);
}

async function initializePasswordStrengthMeterDemo() {
  try {
    const { initPasswordStrengthMeters } = await loadPasswordStrengthMeter();

    initPasswordStrengthMeters();
  } catch (error) {
    console.error(
      "Unable to load a11y-password-strength-meter. Run npm run build before serving the demo pages with a static server.",
      error
    );
  }
}

initializePasswordStrengthMeterDemo();
