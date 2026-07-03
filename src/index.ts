import {
  getPasswordStrength,
  type PasswordRequirementConfig,
  type PasswordRequirementId,
  type PasswordStrengthResult
} from "./lib/password-strength";

export {
  getPasswordStrength,
  PASSWORD_STRENGTH_LEVELS,
  type PasswordRequirement,
  type PasswordRequirementConfig,
  type PasswordRequirementId,
  type PasswordRequirementInput,
  type PasswordStrengthLevel,
  type PasswordStrengthOptions,
  type PasswordStrengthResult
} from "./lib/password-strength";

const COMPONENT_TAG_NAME = "password-strength-meter";
const COMPONENT_NAME = "a11y-password-strength-meter";
const DEFAULT_FEEDBACK_ID = "password-strength-feedback";
const INVALID_INTEGER_FALLBACK = -1;

const DEFAULT_OPTIONS = Object.freeze({
  announce: true,
  feedbackId: DEFAULT_FEEDBACK_ID,
  inputId: ""
});

const SELECTORS = Object.freeze({
  root: COMPONENT_TAG_NAME,
  requirement: "[data-requirement]",
  requirementStatus:
    ".a11y-password-strength-meter__requirement-status, .strength-meter__requirement-status",
  requirementStatusText: "[data-requirement-status-text]",
  requirementText:
    ".a11y-password-strength-meter__requirement-text, .strength-meter__requirement-text",
  requirements:
    ".a11y-password-strength-meter__requirements, .strength-meter__requirements"
});

const CLASSES = Object.freeze({
  root: "a11y-password-strength-meter",
  summary: "a11y-password-strength-meter__summary",
  label: "a11y-password-strength-meter__label",
  count: "a11y-password-strength-meter__count",
  progress: "a11y-password-strength-meter__progress",
  requirements: "a11y-password-strength-meter__requirements",
  requirementStatus: "a11y-password-strength-meter__requirement-status",
  requirementText: "a11y-password-strength-meter__requirement-text",
  visuallyHidden: "a11y-password-strength-meter__visually-hidden",
  initialized: "is-initialized"
});

const ATTRIBUTES = Object.freeze({
  ariaAtomic: "aria-atomic",
  ariaDescribedBy: "aria-describedby",
  ariaLabel: "aria-label",
  ariaLive: "aria-live",
  ariaValueText: "aria-valuetext",
  announce: "announce",
  feedbackId: "feedback-id",
  for: "for",
  minLength: "min-length"
});

export const PASSWORD_STRENGTH_METER_EVENTS = Object.freeze({
  init: `${COMPONENT_NAME}:init`,
  change: `${COMPONENT_NAME}:change`,
  destroy: `${COMPONENT_NAME}:destroy`
});

const STRUCTURAL_ATTRIBUTES = Object.freeze([
  ATTRIBUTES.for,
  ATTRIBUTES.feedbackId
] as const);

const LOCALIZED_ATTRIBUTES = Object.freeze([
  "strength-label-not-rated",
  "strength-label-too-weak",
  "strength-label-weak",
  "strength-label-fair",
  "strength-label-strong",
  "strength-label-very-strong",
  "met-text",
  "needed-text",
  "strength-template",
  "requirements-summary-template",
  "live-template",
  "progress-label",
  "progress-value-template",
  "requirements-label",
  "input-unconfigured-message",
  "input-missing-message"
] as const);

const OBSERVED_ATTRIBUTES = Object.freeze([
  ATTRIBUTES.for,
  ATTRIBUTES.feedbackId,
  ATTRIBUTES.minLength,
  ATTRIBUTES.announce,
  ...LOCALIZED_ATTRIBUTES
] as const);

type StrengthLabelKey =
  | "notRated"
  | "tooWeak"
  | "weak"
  | "fair"
  | "strong"
  | "veryStrong";

type RequirementStatusKey = "met" | "needed";

type TemplateKey =
  | "strength"
  | "requirementsSummary"
  | "live"
  | "progressValue";

type AriaMessageKey = "progressLabel" | "requirementsLabel";

type ErrorMessageKey = "inputUnconfigured" | "inputMissing";

interface ResolvedPasswordStrengthMessages {
  strengthLabels: Record<StrengthLabelKey, string>;
  requirementStatus: Record<RequirementStatusKey, string>;
  templates: Record<TemplateKey, string>;
  aria: Record<AriaMessageKey, string>;
  errors: Record<ErrorMessageKey, string>;
  requirements: Record<string, string>;
}

export interface PasswordStrengthMessages {
  strengthLabels?: Partial<Record<StrengthLabelKey, string>>;
  requirementStatus?: Partial<Record<RequirementStatusKey, string>>;
  templates?: Partial<Record<TemplateKey, string>>;
  aria?: Partial<Record<AriaMessageKey, string>>;
  errors?: Partial<Record<ErrorMessageKey, string>>;
  requirements?: Record<string, string>;
}

export interface PasswordStrengthMeterOptions {
  announce?: boolean | string;
  feedbackId?: string;
  inputId?: string;
  messages?: PasswordStrengthMessages;
  minLength?: number | string;
}

export interface PasswordStrengthMeterInstance {
  readonly element: PasswordStrengthMeterElement;
  destroy(): void;
  update(options?: PasswordStrengthMeterUpdateOptions): void;
}

export interface PasswordStrengthMeterUpdateOptions {
  announce?: boolean;
  dispatchChange?: boolean;
}

export interface PasswordStrengthMeterLifecycleDetail {
  instance: PasswordStrengthMeterElement;
}

export interface PasswordStrengthMeterChangeDetail
  extends PasswordStrengthMeterLifecycleDetail {
  label: string;
  metCount: number;
  result: PasswordStrengthResult;
}

interface PasswordInputElement extends HTMLElement {
  value: string;
}

const DEFAULT_MESSAGES: ResolvedPasswordStrengthMessages = Object.freeze({
  strengthLabels: Object.freeze({
    notRated: "Not rated",
    tooWeak: "Too Weak",
    weak: "Weak",
    fair: "Fair",
    strong: "Strong",
    veryStrong: "Very Strong"
  }),
  requirementStatus: Object.freeze({
    met: "Met",
    needed: "Needed"
  }),
  templates: Object.freeze({
    strength: "Password strength: {label}",
    requirementsSummary: "{met} of {total} requirements met",
    live: "Password strength: {label}",
    progressValue: "{label}, {score} of {max}"
  }),
  aria: Object.freeze({
    progressLabel: "Password strength score",
    requirementsLabel: "Password requirements"
  }),
  errors: Object.freeze({
    inputUnconfigured: "Password input is not configured.",
    inputMissing: "Password input is unavailable."
  }),
  requirements: Object.freeze({})
});

const authoredRequirementText = new WeakMap<HTMLElement, string>();

export class PasswordStrengthMeterElement
  extends HTMLElement
  implements PasswordStrengthMeterInstance
{
  static readonly observedAttributes = [...OBSERVED_ATTRIBUTES];

  private static readonly instances = new WeakMap<
    PasswordStrengthMeterElement,
    PasswordStrengthMeterElement
  >();

  static getInstance(
    root: PasswordStrengthMeterElement
  ): PasswordStrengthMeterElement | null {
    return PasswordStrengthMeterElement.instances.get(root) ?? null;
  }

  private input: PasswordInputElement | null = null;
  private meter: HTMLElement | null = null;
  private label: HTMLElement | null = null;
  private count: HTMLElement | null = null;
  private progress: HTMLProgressElement | null = null;
  private requirementsList: HTMLElement | null = null;
  private liveRegion: HTMLElement | null = null;
  private lastAnnouncedLabel = "";
  private customMessages: PasswordStrengthMessages = {};
  private addedFeedbackDescriptionId: string | null = null;
  private initialized = false;
  private readonly boundHandleInput: EventListener;

  constructor() {
    super();
    this.boundHandleInput = this.handleInput.bind(this);
  }

  get element(): PasswordStrengthMeterElement {
    return this;
  }

  set messages(value: PasswordStrengthMessages) {
    this.customMessages = isPlainRecord(value) ? value : {};

    if (!this.initialized) {
      return;
    }

    this.refreshMessages();

    if (this.input) {
      this.update({ announce: false, dispatchChange: false });
    } else {
      this.showUnavailableState(this.getUnavailableMessage());
    }
  }

  get messages(): PasswordStrengthMessages {
    return this.customMessages;
  }

  connectedCallback(): void {
    this.initialize();
  }

  disconnectedCallback(): void {
    this.teardown({ dispatchEvent: false });
  }

  attributeChangedCallback(
    name: string,
    oldValue: string | null,
    newValue: string | null
  ): void {
    if (!this.initialized || oldValue === newValue) {
      return;
    }

    if (isStructuralAttribute(name)) {
      this.disconnectInput();
      this.render();
      this.connectInput();
      this.update({ announce: false, dispatchChange: false });
      return;
    }

    this.refreshMessages();

    if (this.input) {
      this.update({ announce: false, dispatchChange: false });
    } else {
      this.showUnavailableState(this.getUnavailableMessage());
    }
  }

  configure(options: PasswordStrengthMeterOptions = {}): void {
    const normalized = normalizeOptions(options);

    if (normalized.inputId) {
      this.setAttribute(ATTRIBUTES.for, normalized.inputId);
    }

    if (normalized.feedbackId) {
      this.setAttribute(ATTRIBUTES.feedbackId, normalized.feedbackId);
    }

    if (normalized.minLength !== undefined) {
      this.setAttribute(ATTRIBUTES.minLength, String(normalized.minLength));
    }

    if (normalized.announce !== undefined) {
      this.setAttribute(ATTRIBUTES.announce, String(normalized.announce));
    }

    if (normalized.messages) {
      this.messages = normalized.messages;
    }
  }

  update({
    announce = true,
    dispatchChange = true
  }: PasswordStrengthMeterUpdateOptions = {}): void {
    if (!this.input || !this.meter || !this.label || !this.count || !this.progress) {
      return;
    }

    const result = getPasswordStrength(this.input.value, {
      minLength: this.minLength,
      requirements: this.getAuthoredRequirements()
    });
    const metCount = result.requirements.filter(
      (requirement) => requirement.met
    ).length;
    const label = getLevelLabel(result.level, this.resolvedMessages);
    const templateValues = {
      label,
      score: result.score,
      max: result.maxScore,
      met: metCount,
      total: result.maxScore
    };

    this.meter.dataset.strength = result.score === 0 ? "neutral" : result.level;
    this.label.textContent = formatMessage(
      this.resolvedMessages.templates.strength,
      templateValues
    );
    this.count.textContent = formatMessage(
      this.resolvedMessages.templates.requirementsSummary,
      templateValues
    );
    this.progress.value = result.score;
    this.progress.max = result.maxScore || 1;
    this.progress.textContent = formatMessage(
      this.resolvedMessages.templates.progressValue,
      templateValues
    );
    this.progress.setAttribute(
      ATTRIBUTES.ariaValueText,
      formatMessage(this.resolvedMessages.templates.progressValue, templateValues)
    );
    this.renderRequirements(result.requirements);

    if (announce) {
      this.announce(label, templateValues);
    } else {
      this.lastAnnouncedLabel = label;
    }

    if (dispatchChange) {
      this.dispatchLifecycleEvent(PASSWORD_STRENGTH_METER_EVENTS.change, {
        label,
        metCount,
        result
      });
    }
  }

  destroy(): void {
    this.teardown({ dispatchEvent: true });
  }

  private initialize(): void {
    const existingInstance = PasswordStrengthMeterElement.instances.get(this);

    if (existingInstance) {
      return;
    }

    PasswordStrengthMeterElement.instances.set(this, this);
    this.initialized = true;
    this.classList.add(CLASSES.initialized);
    this.render();
    this.connectInput();
    this.update({ announce: false, dispatchChange: false });
    this.dispatchLifecycleEvent(PASSWORD_STRENGTH_METER_EVENTS.init);
  }

  private teardown({ dispatchEvent }: { dispatchEvent: boolean }): void {
    const wasInitialized = this.initialized;

    this.disconnectInput();
    this.initialized = false;
    this.classList.remove(CLASSES.initialized);
    PasswordStrengthMeterElement.instances.delete(this);

    if (dispatchEvent && wasInitialized) {
      this.dispatchLifecycleEvent(PASSWORD_STRENGTH_METER_EVENTS.destroy);
    }
  }

  private get feedbackId(): string {
    return toSafeString(
      this.getAttribute(ATTRIBUTES.feedbackId) ?? this.dataset.feedbackId,
      DEFAULT_OPTIONS.feedbackId
    );
  }

  private get inputId(): string {
    return toSafeString(
      this.getAttribute(ATTRIBUTES.for) ??
        this.dataset.inputId ??
        this.dataset.for,
      DEFAULT_OPTIONS.inputId
    );
  }

  private get shouldAnnounce(): boolean {
    return toSafeBoolean(
      this.getAttribute(ATTRIBUTES.announce) ?? this.dataset.announce,
      DEFAULT_OPTIONS.announce
    );
  }

  private get minLength(): number | undefined {
    const value =
      this.getAttribute(ATTRIBUTES.minLength) ?? this.dataset.minLength;

    if (value === null || value === undefined || value === "") {
      return undefined;
    }

    const parsed = toSafeInteger(value, INVALID_INTEGER_FALLBACK, { min: 1 });
    return parsed > 0 ? parsed : undefined;
  }

  private get resolvedMessages(): ResolvedPasswordStrengthMessages {
    return resolveMessages(this);
  }

  private render(): void {
    const authoredLabel = findElementById(this, this.feedbackId);
    const authoredRequirementsList =
      this.querySelector<HTMLElement>(SELECTORS.requirements);

    this.meter = document.createElement("div");
    this.meter.className = CLASSES.root;
    this.meter.dataset.a11yPasswordStrengthMeter = "";
    this.meter.dataset.strength = "neutral";

    const summary = document.createElement("div");
    summary.className = CLASSES.summary;

    this.label = authoredLabel || document.createElement("p");
    this.label.className = CLASSES.label;
    this.label.id = this.feedbackId;
    this.label.textContent =
      this.label.textContent.trim() ||
      formatMessage(this.resolvedMessages.templates.strength, {
        label: this.resolvedMessages.strengthLabels.notRated
      });

    this.requirementsList = authoredRequirementsList;

    this.count = document.createElement("p");
    this.count.className = CLASSES.count;
    this.count.textContent = formatMessage(
      this.resolvedMessages.templates.requirementsSummary,
      {
        met: 0,
        total: this.getAuthoredRequirements().length
      }
    );

    this.progress = document.createElement("progress");
    this.progress.className = CLASSES.progress;
    this.progress.value = 0;
    this.progress.max = 1;
    this.progress.setAttribute(
      ATTRIBUTES.ariaLabel,
      this.resolvedMessages.aria.progressLabel
    );

    if (this.requirementsList) {
      this.requirementsList.className = CLASSES.requirements;
      this.requirementsList.setAttribute(
        ATTRIBUTES.ariaLabel,
        this.resolvedMessages.aria.requirementsLabel
      );
      this.normalizeRequirementMarkup();
    }

    this.liveRegion = document.createElement("p");
    this.liveRegion.className = CLASSES.visuallyHidden;
    this.liveRegion.setAttribute(ATTRIBUTES.ariaLive, "polite");
    this.liveRegion.setAttribute(ATTRIBUTES.ariaAtomic, "true");

    summary.append(this.label, this.count);
    this.meter.append(summary, this.progress);

    if (this.requirementsList) {
      this.meter.append(this.requirementsList);
    }

    this.meter.append(this.liveRegion);
    this.replaceChildren(this.meter);
  }

  private connectInput(): void {
    if (!this.inputId) {
      this.showUnavailableState(this.getUnavailableMessage());
      return;
    }

    const input = document.getElementById(this.inputId);

    if (!isPasswordInputElement(input)) {
      this.showUnavailableState(this.getUnavailableMessage());
      return;
    }

    this.input = input;
    this.input.addEventListener("input", this.boundHandleInput);
    this.ensureInputDescription();
  }

  private disconnectInput(): void {
    if (!this.input) {
      return;
    }

    this.input.removeEventListener("input", this.boundHandleInput);
    this.removeInputDescription();
    this.input = null;
  }

  private ensureInputDescription(): void {
    if (!this.input) {
      return;
    }

    const describedBy =
      this.input.getAttribute(ATTRIBUTES.ariaDescribedBy) || "";
    const ids = describedBy.split(/\s+/).filter(Boolean);

    if (!ids.includes(this.feedbackId)) {
      ids.push(this.feedbackId);
      this.addedFeedbackDescriptionId = this.feedbackId;
      this.input.setAttribute(ATTRIBUTES.ariaDescribedBy, ids.join(" "));
    }
  }

  private removeInputDescription(): void {
    if (!this.input || !this.addedFeedbackDescriptionId) {
      return;
    }

    const describedBy =
      this.input.getAttribute(ATTRIBUTES.ariaDescribedBy) || "";
    const ids = describedBy
      .split(/\s+/)
      .filter((id) => id && id !== this.addedFeedbackDescriptionId);

    if (ids.length > 0) {
      this.input.setAttribute(ATTRIBUTES.ariaDescribedBy, ids.join(" "));
    } else {
      this.input.removeAttribute(ATTRIBUTES.ariaDescribedBy);
    }

    this.addedFeedbackDescriptionId = null;
  }

  private handleInput(): void {
    this.update();
  }

  private renderRequirements(
    requirements: PasswordStrengthResult["requirements"]
  ): void {
    if (!this.requirementsList) {
      return;
    }

    const existingItems = new Map(
      [...this.requirementsList.querySelectorAll<HTMLElement>(
        SELECTORS.requirement
      )].map((item) => [item.dataset.requirement, item])
    );

    for (const requirement of requirements) {
      const item = existingItems.get(requirement.id);

      if (!item) {
        continue;
      }

      const text = item.querySelector<HTMLElement>(SELECTORS.requirementText);

      item.dataset.requirement = requirement.id;
      item.dataset.met = String(requirement.met);
      updateRequirementStatus(item, requirement.met, this.resolvedMessages);

      if (text && text.textContent?.trim() !== requirement.label) {
        text.textContent = requirement.label;
      }
    }
  }

  private getAuthoredRequirements(): PasswordRequirementConfig[] {
    if (!this.requirementsList) {
      return [];
    }

    return [
      ...this.requirementsList.querySelectorAll<HTMLElement>(
        SELECTORS.requirement
      )
    ].map((item) => {
      const requirement: PasswordRequirementConfig = {
        id: item.dataset.requirement || "",
        label: getRequirementText(item, this.resolvedMessages)
      };
      const lengthOverride = getRequirementMinLength(item);

      if (lengthOverride !== undefined && typeof requirement !== "string") {
        requirement.minLength = lengthOverride;
      }

      return requirement;
    });
  }

  private announce(
    label: string,
    templateValues: Record<string, number | string>
  ): void {
    if (!this.liveRegion || !this.shouldAnnounce || label === this.lastAnnouncedLabel) {
      return;
    }

    this.liveRegion.textContent = formatMessage(
      this.resolvedMessages.templates.live,
      templateValues
    );
    this.lastAnnouncedLabel = label;
  }

  private showUnavailableState(message: string): void {
    if (!this.meter || !this.label || !this.count || !this.progress) {
      return;
    }

    this.meter.dataset.strength = "neutral";
    this.label.textContent = message;
    this.count.textContent = formatMessage(
      this.resolvedMessages.templates.requirementsSummary,
      {
        met: 0,
        total: this.getAuthoredRequirements().length
      }
    );
    this.progress.value = 0;
    this.progress.max = 1;
    this.progress.setAttribute(
      ATTRIBUTES.ariaValueText,
      formatMessage(this.resolvedMessages.templates.progressValue, {
        label: this.resolvedMessages.strengthLabels.notRated,
        score: 0,
        max: 1
      })
    );
    this.resetRequirements();
  }

  private resetRequirements(): void {
    if (!this.requirementsList) {
      return;
    }

    const requirementItems =
      this.requirementsList.querySelectorAll<HTMLElement>(SELECTORS.requirement);

    for (const item of requirementItems) {
      item.dataset.met = "false";
      updateRequirementStatus(item, false, this.resolvedMessages);
    }
  }

  private refreshMessages(): void {
    if (this.progress) {
      this.progress.setAttribute(
        ATTRIBUTES.ariaLabel,
        this.resolvedMessages.aria.progressLabel
      );
    }

    if (this.requirementsList) {
      this.requirementsList.setAttribute(
        ATTRIBUTES.ariaLabel,
        this.resolvedMessages.aria.requirementsLabel
      );
    }
  }

  private getUnavailableMessage(): string {
    if (!this.getAttribute(ATTRIBUTES.for)) {
      return this.resolvedMessages.errors.inputUnconfigured;
    }

    return this.resolvedMessages.errors.inputMissing;
  }

  private normalizeRequirementMarkup(): void {
    if (!this.requirementsList) {
      return;
    }

    for (const item of this.requirementsList.querySelectorAll<HTMLElement>(
      SELECTORS.requirement
    )) {
      item
        .querySelector<HTMLElement>(SELECTORS.requirementStatus)
        ?.classList.add(CLASSES.requirementStatus);
      item
        .querySelector<HTMLElement>(SELECTORS.requirementText)
        ?.classList.add(CLASSES.requirementText);
      item
        .querySelector<HTMLElement>(SELECTORS.requirementStatusText)
        ?.classList.add(CLASSES.visuallyHidden);
    }
  }

  private dispatchLifecycleEvent(
    type: string,
    detail: Omit<
      PasswordStrengthMeterLifecycleDetail | PasswordStrengthMeterChangeDetail,
      "instance"
    > = {}
  ): void {
    this.dispatchEvent(
      new CustomEvent(type, {
        bubbles: true,
        detail: {
          ...detail,
          instance: this
        }
      })
    );
  }
}

export function definePasswordStrengthMeter(
  tagName = COMPONENT_TAG_NAME
): typeof PasswordStrengthMeterElement {
  if (!globalThis.customElements) {
    return PasswordStrengthMeterElement;
  }

  if (!globalThis.customElements.get(tagName)) {
    globalThis.customElements.define(tagName, PasswordStrengthMeterElement);
  }

  return PasswordStrengthMeterElement;
}

export function createPasswordStrengthMeter(
  root: PasswordStrengthMeterElement,
  options: PasswordStrengthMeterOptions = {}
): PasswordStrengthMeterInstance {
  if (!(root instanceof PasswordStrengthMeterElement)) {
    throw new TypeError(
      "createPasswordStrengthMeter() expects a <password-strength-meter> element."
    );
  }

  const existingInstance = PasswordStrengthMeterElement.getInstance(root);

  if (existingInstance) {
    existingInstance.configure(options);
    return existingInstance;
  }

  root.configure(options);

  if (root.isConnected) {
    root.connectedCallback();
  }

  return root;
}

export function initPasswordStrengthMeters(
  options: PasswordStrengthMeterOptions = {}
): PasswordStrengthMeterInstance[] {
  definePasswordStrengthMeter();

  if (!globalThis.document) {
    return [];
  }

  return Array.from(globalThis.document.querySelectorAll(SELECTORS.root))
    .filter(
      (root): root is PasswordStrengthMeterElement =>
        root instanceof PasswordStrengthMeterElement
    )
    .map((root) => createPasswordStrengthMeter(root, options));
}

function normalizeOptions(
  options: PasswordStrengthMeterOptions
): PasswordStrengthMeterOptions {
  const minLength =
    options.minLength === undefined
      ? undefined
      : toSafeInteger(options.minLength, INVALID_INTEGER_FALLBACK, { min: 1 });

  return {
    announce:
      options.announce === undefined
        ? undefined
        : toSafeBoolean(options.announce, DEFAULT_OPTIONS.announce),
    feedbackId:
      options.feedbackId === undefined
        ? undefined
        : toSafeString(options.feedbackId, DEFAULT_OPTIONS.feedbackId),
    inputId:
      options.inputId === undefined
        ? undefined
        : toSafeString(options.inputId, DEFAULT_OPTIONS.inputId),
    messages: options.messages,
    minLength: minLength && minLength > 0 ? minLength : undefined
  };
}

function findElementById(root: HTMLElement, id: string): HTMLElement | null {
  return [...root.querySelectorAll<HTMLElement>("[id]")].find(
    (element) => element.id === id
  ) ?? null;
}

function getRequirementText(
  item: HTMLElement,
  messages: ResolvedPasswordStrengthMessages
): string {
  const requirementId = item.dataset.requirement || "";

  if (!authoredRequirementText.has(item)) {
    authoredRequirementText.set(item, getVisibleRequirementText(item));
  }

  return (
    messages.requirements[requirementId] ||
    authoredRequirementText.get(item) ||
    ""
  );
}

function getRequirementMinLength(item: HTMLElement): number | undefined {
  if (item.dataset.requirement !== "length") {
    return undefined;
  }

  const parsed = toSafeInteger(item.dataset.length, INVALID_INTEGER_FALLBACK, {
    min: 1
  });

  return parsed > 0 ? parsed : undefined;
}

function getVisibleRequirementText(item: HTMLElement): string {
  return (
    item
      .querySelector<HTMLElement>(SELECTORS.requirementText)
      ?.textContent?.trim() || item.textContent?.trim() || ""
  );
}

function updateRequirementStatus(
  item: HTMLElement,
  met: boolean,
  messages: ResolvedPasswordStrengthMessages
): void {
  const statusText = met
    ? messages.requirementStatus.met
    : messages.requirementStatus.needed;
  const accessibleStatus = item.querySelector<HTMLElement>(
    SELECTORS.requirementStatusText
  );

  if (accessibleStatus) {
    accessibleStatus.textContent = statusText;
    return;
  }

  const visibleStatus = item.querySelector<HTMLElement>(
    SELECTORS.requirementStatus
  );

  if (visibleStatus && hasOnlyTextNodes(visibleStatus)) {
    visibleStatus.textContent = statusText;
  }
}

function hasOnlyTextNodes(element: HTMLElement): boolean {
  return [...element.childNodes].every((node) => node.nodeType === 3);
}

function resolveMessages(
  element: PasswordStrengthMeterElement
): ResolvedPasswordStrengthMessages {
  return mergeRecords(
    DEFAULT_MESSAGES,
    getAttributeMessages(element),
    element.messages
  ) as unknown as ResolvedPasswordStrengthMessages;
}

function getAttributeMessages(
  element: PasswordStrengthMeterElement
): PasswordStrengthMessages {
  return {
    strengthLabels: {
      notRated: getAttributeValue(element, "strength-label-not-rated"),
      tooWeak: getAttributeValue(element, "strength-label-too-weak"),
      weak: getAttributeValue(element, "strength-label-weak"),
      fair: getAttributeValue(element, "strength-label-fair"),
      strong: getAttributeValue(element, "strength-label-strong"),
      veryStrong: getAttributeValue(element, "strength-label-very-strong")
    },
    requirementStatus: {
      met: getAttributeValue(element, "met-text"),
      needed: getAttributeValue(element, "needed-text")
    },
    templates: {
      strength: getAttributeValue(element, "strength-template"),
      requirementsSummary: getAttributeValue(
        element,
        "requirements-summary-template"
      ),
      live: getAttributeValue(element, "live-template"),
      progressValue: getAttributeValue(element, "progress-value-template")
    },
    aria: {
      progressLabel: getAttributeValue(element, "progress-label"),
      requirementsLabel: getAttributeValue(element, "requirements-label")
    },
    errors: {
      inputUnconfigured: getAttributeValue(
        element,
        "input-unconfigured-message"
      ),
      inputMissing: getAttributeValue(element, "input-missing-message")
    }
  };
}

function mergeRecords(...records: unknown[]): Record<string, unknown> {
  const merged: Record<string, unknown> = {};

  for (const record of records) {
    if (!isPlainRecord(record)) {
      continue;
    }

    for (const [key, value] of Object.entries(record)) {
      if (isPlainRecord(value)) {
        merged[key] = mergeRecords(merged[key], value);
      } else if (value !== undefined && value !== null && value !== "") {
        merged[key] = value;
      }
    }
  }

  return merged;
}

function formatMessage(
  template: string,
  values: Record<string, number | string>
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    if (values[key] === undefined || values[key] === null) {
      return match;
    }

    return String(values[key]);
  });
}

function getLevelLabel(
  level: PasswordStrengthResult["level"],
  messages: ResolvedPasswordStrengthMessages
): string {
  return messages.strengthLabels[toCamelCase(level)] || level;
}

function toCamelCase(value: string): StrengthLabelKey {
  return value.replace(/-([a-z])/g, (_, letter: string) =>
    letter.toUpperCase()
  ) as StrengthLabelKey;
}

function getAttributeValue(
  element: HTMLElement,
  attributeName: string
): string | undefined {
  const value = element.getAttribute(attributeName);
  return value === null ? undefined : value;
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return Object.prototype.toString.call(value) === "[object Object]";
}

function isStructuralAttribute(
  value: string
): value is (typeof STRUCTURAL_ATTRIBUTES)[number] {
  return (STRUCTURAL_ATTRIBUTES as readonly string[]).includes(value);
}

function isPasswordInputElement(
  element: HTMLElement | null
): element is PasswordInputElement {
  const candidate = element as (HTMLElement & { value?: unknown }) | null;
  return element instanceof HTMLElement && typeof candidate?.value === "string";
}

function toSafeBoolean(
  value: boolean | string | null | undefined,
  fallback: boolean
): boolean {
  if (value === true || value === "true") return true;
  if (value === false || value === "false") return false;
  return fallback;
}

function toSafeInteger(
  value: number | string | null | undefined,
  fallback: number,
  options: { min?: number; max?: number } = {}
): number {
  const parsed =
    typeof value === "number" ? value : Number.parseInt(String(value), 10);

  if (!Number.isFinite(parsed)) return fallback;
  if (options.min !== undefined && parsed < options.min) return fallback;
  if (options.max !== undefined && parsed > options.max) return fallback;

  return parsed;
}

function toSafeString(
  value: string | null | undefined,
  fallback: string
): string {
  const normalized = String(value ?? "").trim();
  return normalized.length > 0 ? normalized : fallback;
}
