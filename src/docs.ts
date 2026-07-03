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
    "Accessible password strength feedback for semantic password fields, built as a vanilla Web Component.",
  repo: "https://github.com/vmitsaras/a11y-password-strength-meter",
  npm: "https://www.npmjs.com/package/a11y-password-strength-meter",
  demo: "https://vmitsaras.github.io/a11y-password-strength-meter/",
  install: {
    npm: "npm install a11y-password-strength-meter",
    pnpm: "pnpm add a11y-password-strength-meter",
    yarn: "yarn add a11y-password-strength-meter"
  },
  usage: `import {
  definePasswordStrengthMeter,
  initPasswordStrengthMeters
} from "a11y-password-strength-meter";
import "a11y-password-strength-meter/styles.css";

definePasswordStrengthMeter();
initPasswordStrengthMeters();`,
  selectors: [
    "password-strength-meter",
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
      name: "PasswordStrengthMeterElement",
      type: "typeof HTMLElement",
      description:
        "Custom element class with update(), destroy(), element, and messages instance members."
    },
    {
      name: "definePasswordStrengthMeter()",
      type: "(tagName?: string) => typeof PasswordStrengthMeterElement",
      description:
        "Registers the password-strength-meter custom element if it has not already been registered."
    },
    {
      name: "createPasswordStrengthMeter(root, options)",
      type: "(root: PasswordStrengthMeterElement, options?: PasswordStrengthMeterOptions) => PasswordStrengthMeterInstance",
      description:
        "Configures and initializes one password strength meter element."
    },
    {
      name: "initPasswordStrengthMeters(options)",
      type: "(options?: PasswordStrengthMeterOptions) => PasswordStrengthMeterInstance[]",
      description:
        "Initializes every password-strength-meter element in the current document."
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
        "Removes input listeners, cleans component-added descriptions, clears initialized state, and dispatches a destroy event."
    }
  ],
  events: [
    {
      name: "a11y-password-strength-meter:init",
      detail: "{ instance }",
      description:
        "Bubbles after the component initializes. The password value is never included."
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
        "Bubbles when destroy() removes listeners and component-managed state."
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
      name: "Basic",
      description:
        "A semantic password field with visible strength feedback, progress semantics, and a requirement checklist.",
      path: "examples/basic"
    },
    {
      name: "Root Vite demos",
      description:
        "Static Vite demos for the default, German localized, and icon-status variants.",
      path: "."
    }
  ]
} satisfies PluginDocs;
