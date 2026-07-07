export interface PluginDocs {
  slug: string;
  name: string;
  packageName: string;
  description: string;
  repo?: string;
  npm?: string;
  demo?: string;
  install: {
    npm: string;
    pnpm: string;
    yarn: string;
  };
  usage: string;
  selectors?: string[];
  keyboard?: Array<{
    key: string;
    description: string;
  }>;
  accessibility?: string[];
  limitations?: string[];
  api: Array<{
    name: string;
    type: string;
    description: string;
  }>;
  events?: Array<{
    name: string;
    detail: string;
    description: string;
  }>;
  styles?: {
    import: string;
    block: string;
    customProperties: string[];
  };
  examples?: Array<{
    name: string;
    description: string;
    path: string;
  }>;
}

export const docs = {
  slug: "a11y-password-strength-meter",
  name: "A11y Password Strength Meter",
  packageName: "a11y-password-strength-meter",
  description:
    "Accessible password strength feedback for semantic password fields, built as a vanilla TypeScript plugin.",
  repo: "https://github.com/vmitsaras/a11y-password-strength-meter",
  npm: "https://www.npmjs.com/package/a11y-password-strength-meter",
  demo: "https://vmitsaras.github.io/a11y-password-strength-meter/",
  install: {
    npm: "npm install a11y-password-strength-meter",
    pnpm: "pnpm add a11y-password-strength-meter",
    yarn: "yarn add a11y-password-strength-meter"
  },
  usage: `import { initPasswordStrengthMeters } from "a11y-password-strength-meter";
import "a11y-password-strength-meter/styles.css";

initPasswordStrengthMeters();`,
  selectors: [
    "[data-a11y-password-strength-meter]",
    "[data-input-id]",
    "[data-feedback-id]",
    "[data-requirement]",
    "[data-requirement-status-text]",
    ".a11y-password-strength-meter__requirements",
    ".a11y-password-strength-meter__requirement-status",
    ".a11y-password-strength-meter__requirement-text"
  ],
  keyboard: [
    {
      key: "Tab",
      description:
        "Moves through the native password field and surrounding form controls with browser defaults."
    }
  ],
  accessibility: [
    "Uses an authored password input with a visible label and helper text.",
    "Connects visible feedback to the input through aria-describedby.",
    "Renders a native progress element with aria-valuetext.",
    "Uses a polite live region that announces only meaningful strength label changes.",
    "Provides visible requirement status text so color is not the only cue.",
    "Keeps password values out of lifecycle event detail."
  ],
  limitations: [
    "Provides local UI guidance only; it is not backend password validation.",
    "Does not store, log, send, or persist password values.",
    "Does not check breached-password databases or external APIs.",
    "Requires authored semantic password-field markup for the best fallback experience."
  ],
  api: [
    {
      name: "A11yPasswordStrengthMeter",
      type: "new (root: HTMLElement, options?: PasswordStrengthMeterOptions) => PasswordStrengthMeterInstance",
      description:
        "Plugin class for one data-root password strength meter."
    },
    {
      name: "createPasswordStrengthMeter(root, options)",
      type: "(root: HTMLElement, options?: PasswordStrengthMeterOptions) => PasswordStrengthMeterInstance",
      description:
        "Configures and initializes one data-root password strength meter."
    },
    {
      name: "initPasswordStrengthMeters(options)",
      type: "(options?: PasswordStrengthMeterOptions) => PasswordStrengthMeterInstance[]",
      description:
        "Initializes every [data-a11y-password-strength-meter] root in the current document."
    },
    {
      name: "getPasswordStrength(password, options)",
      type: "(password: string, options?: PasswordStrengthOptions) => PasswordStrengthResult",
      description:
        "Returns a local, explainable strength score without logging, storing, or sending the password."
    },
    {
      name: "PASSWORD_STRENGTH_METER_EVENTS",
      type: "{ init: string; change: string; destroy: string }",
      description:
        "Lifecycle event-name constants for init, change, and destroy events."
    },
    {
      name: "destroy()",
      type: "() => void",
      description:
        "Removes input listeners, cleans plugin-added descriptions, clears initialized state, and dispatches a destroy event."
    }
  ],
  events: [
    {
      name: "a11y-password-strength-meter:init",
      detail: "{ instance }",
      description:
        "Bubbles after the plugin initializes. The password value is never included."
    },
    {
      name: "a11y-password-strength-meter:change",
      detail: "{ instance, label, metCount, result }",
      description:
        "Bubbles after an update dispatches a change event. The password value is never included."
    },
    {
      name: "a11y-password-strength-meter:destroy",
      detail: "{ instance }",
      description:
        "Bubbles when destroy() removes listeners and plugin-managed state."
    }
  ],
  styles: {
    import: "a11y-password-strength-meter/styles.css",
    block: ".a11y-password-strength-meter",
    customProperties: [
      "--a11y-password-strength-meter-radius",
      "--a11y-password-strength-meter-gap",
      "--a11y-password-strength-meter-muted",
      "--a11y-password-strength-meter-neutral",
      "--a11y-password-strength-meter-danger",
      "--a11y-password-strength-meter-warning",
      "--a11y-password-strength-meter-fair",
      "--a11y-password-strength-meter-good",
      "--a11y-password-strength-meter-strong",
      "--a11y-password-strength-meter-progress-track"
    ]
  },
  examples: [
    {
      name: "Root Vite demos",
      description:
        "Static Vite demos for the default, localized labels, and icon-status variants.",
      path: "."
    },
    {
      name: "Registration form with validation",
      description:
        "Semantic signup example combining A11y Form Validator errors with local password-strength feedback.",
      path: "register-form.html"
    }
  ]
} satisfies PluginDocs;
