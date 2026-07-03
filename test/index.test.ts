import { describe, expect, test, vi } from "vitest";

import { getPasswordStrength } from "../src/lib/password-strength";

type RuntimeApi = typeof import("../src/index");
type PasswordStrengthMeterConstructor =
  RuntimeApi["PasswordStrengthMeterElement"];
type RuntimeMeter = InstanceType<PasswordStrengthMeterConstructor>;

const TEXT_NODE = 3;
const ELEMENT_NODE = 1;

class FakeText {
  nodeType = TEXT_NODE;
  parentNode: FakeElement | null = null;

  constructor(private data: string) {}

  get textContent(): string {
    return this.data;
  }

  set textContent(value: string) {
    this.data = String(value);
  }
}

class FakeClassList {
  constructor(private element: FakeElement) {}

  add(...tokens: string[]): void {
    const nextTokens = new Set(this.tokens);

    for (const token of tokens) {
      nextTokens.add(token);
    }

    this.element.className = [...nextTokens].join(" ");
  }

  remove(...tokens: string[]): void {
    const removeTokens = new Set(tokens);

    this.element.className = this.tokens
      .filter((token) => !removeTokens.has(token))
      .join(" ");
  }

  contains(token: string): boolean {
    return this.tokens.includes(token);
  }

  private get tokens(): string[] {
    return this.element.className.split(/\s+/).filter(Boolean);
  }
}

type FakeNode = FakeElement | FakeText;
type FakeListener = (event: FakeEvent) => void;

class FakeEvent {
  bubbles = false;
  detail: unknown;
  type: string;

  constructor(type: string, init: { bubbles?: boolean; detail?: unknown } = {}) {
    this.type = type;
    this.bubbles = Boolean(init.bubbles);
    this.detail = init.detail;
  }
}

class FakeElement {
  nodeType = ELEMENT_NODE;
  attributes = new Map<string, string>();
  childNodes: FakeNode[] = [];
  dataset: Record<string, string> = {};
  listeners = new Map<string, Set<FakeListener>>();
  parentNode: FakeElement | null = null;
  id = "";
  className = "";
  value = "";
  max = 0;
  classList = new FakeClassList(this);

  constructor(public tagName = "div") {
    this.tagName = tagName.toUpperCase();
  }

  get isConnected(): boolean {
    return this === getFakeDocument().body || Boolean(this.parentNode?.isConnected);
  }

  get children(): FakeElement[] {
    return this.childNodes.filter(
      (node): node is FakeElement => node.nodeType === ELEMENT_NODE
    );
  }

  get textContent(): string {
    return this.childNodes.map((node) => node.textContent).join("");
  }

  set textContent(value: string) {
    this.replaceChildren(new FakeText(String(value)));
  }

  append(...nodes: Array<FakeNode | string | unknown>): void {
    for (const node of nodes) {
      const child = typeof node === "string" ? new FakeText(node) : (node as FakeNode);

      child.parentNode = this;
      this.childNodes.push(child);
    }
  }

  replaceChildren(...nodes: Array<FakeNode | string | unknown>): void {
    for (const child of this.childNodes) {
      child.parentNode = null;
    }

    this.childNodes = [];
    this.append(...nodes);
  }

  setAttribute(name: string, value: string): void {
    const nextValue = String(value);
    const oldValue = this.getAttribute(name);

    this.attributes.set(name, nextValue);

    if (name === "id") {
      this.id = nextValue;
    } else if (name === "class") {
      this.className = nextValue;
    } else if (name.startsWith("data-")) {
      this.dataset[toDatasetKey(name)] = nextValue;
    }

    const maybeCustomElement = this as FakeElement & {
      attributeChangedCallback?: (
        attributeName: string,
        previousValue: string | null,
        nextAttributeValue: string
      ) => void;
      constructor: { observedAttributes?: string[] };
    };

    if (
      maybeCustomElement.constructor.observedAttributes?.includes(name) &&
      typeof maybeCustomElement.attributeChangedCallback === "function"
    ) {
      maybeCustomElement.attributeChangedCallback(name, oldValue, nextValue);
    }
  }

  getAttribute(name: string): string | null {
    if (name === "id" && this.id) {
      return this.id;
    }

    if (name === "class" && this.className) {
      return this.className;
    }

    return this.attributes.has(name) ? this.attributes.get(name) ?? null : null;
  }

  removeAttribute(name: string): void {
    this.attributes.delete(name);

    if (name === "id") {
      this.id = "";
    } else if (name === "class") {
      this.className = "";
    } else if (name.startsWith("data-")) {
      delete this.dataset[toDatasetKey(name)];
    }
  }

  addEventListener(type: string, listener: FakeListener): void {
    const listeners = this.listeners.get(type) || new Set<FakeListener>();

    listeners.add(listener);
    this.listeners.set(type, listeners);
  }

  removeEventListener(type: string, listener: FakeListener): void {
    this.listeners.get(type)?.delete(listener);
  }

  dispatchEvent(event: FakeEvent): boolean {
    for (const listener of this.listeners.get(event.type) || []) {
      listener.call(this, event);
    }

    if (event.bubbles && this.parentNode) {
      this.parentNode.dispatchEvent(event);
    }

    return true;
  }

  querySelector(selector: string): FakeElement | null {
    return this.querySelectorAll(selector)[0] || null;
  }

  querySelectorAll(selector: string): FakeElement[] {
    const matches: FakeElement[] = [];

    walkElementChildren(this, (element) => {
      if (matchesSelector(element, selector)) {
        matches.push(element);
      }
    });

    return matches;
  }
}

class FakeHTMLElement extends FakeElement {
  constructor(tagName = "password-strength-meter") {
    super(tagName);
  }
}

class FakeDocument {
  body = new FakeHTMLElement("body");

  createElement(tagName: string): FakeHTMLElement {
    return new FakeHTMLElement(tagName);
  }

  getElementById(id: string): FakeHTMLElement | null {
    if (this.body.id === id) {
      return this.body;
    }

    return this.body.querySelectorAll("[id]").find((element) => element.id === id) || null;
  }

  querySelectorAll(selector: string): FakeHTMLElement[] {
    return this.body.querySelectorAll(selector) as FakeHTMLElement[];
  }
}

class FakeCustomElementsRegistry {
  registry = new Map<string, CustomElementConstructor>();

  define(name: string, constructor: CustomElementConstructor): void {
    this.registry.set(name, constructor);
  }

  get(name: string): CustomElementConstructor | undefined {
    return this.registry.get(name);
  }
}

describe("getPasswordStrength", () => {
  test("returns a neutral result for an empty password", () => {
    const result = getPasswordStrength("");

    expect(result.score).toBe(0);
    expect(result.maxScore).toBe(5);
    expect(result.level).toBe("not-rated");
    expect("label" in result).toBe(false);
    expect(result.requirements).toHaveLength(5);
    expect(result.requirements.every((requirement) => !requirement.met)).toBe(
      true
    );
  });

  test("scores each explainable requirement", () => {
    const result = getPasswordStrength("CorrectHorse7!");

    expect(result.score).toBe(5);
    expect(result.level).toBe("very-strong");
    expect("label" in result).toBe(false);
    expect(result.requirements.map((requirement) => requirement.id)).toEqual([
      "length",
      "uppercase",
      "lowercase",
      "number",
      "symbol"
    ]);
    expect(result.requirements.every((requirement) => requirement.met)).toBe(
      true
    );
  });

  test("applies repeated character and common password penalties", () => {
    const repeated = getPasswordStrength("AAAAAAAAAAAA1!");
    const common = getPasswordStrength("password");

    expect(repeated.score).toBe(3);
    expect(repeated.level).toBe("fair");
    expect(common.score).toBe(1);
    expect(common.level).toBe("too-weak");
  });

  test("does not reduce score when all requirements are met", () => {
    const result = getPasswordStrength("AAAaaa111!!!");

    expect(result.maxScore).toBe(5);
    expect(result.score).toBe(5);
    expect(result.level).toBe("very-strong");
  });

  test("supports minimum length and requirement overrides", () => {
    const result = getPasswordStrength("Abcdef1!", {
      minLength: 12,
      requirements: [
        { id: "length", minLength: 8 },
        "uppercase",
        "lowercase",
        "number",
        "symbol"
      ]
    });
    const lengthRequirement = result.requirements.find(
      (requirement) => requirement.id === "length"
    );

    expect(lengthRequirement?.label).toBe("At least 8 characters");
    expect(lengthRequirement?.met).toBe(true);
  });

  test("falls back for invalid length options", () => {
    const result = getPasswordStrength("Aa1!", { minLength: -1 });
    const lengthRequirement = result.requirements.find(
      (requirement) => requirement.id === "length"
    );

    expect(lengthRequirement?.label).toBe("At least 12 characters");
    expect(lengthRequirement?.met).toBe(false);
  });

  test("scores only configured requirements and ignores invalid entries", () => {
    const result = getPasswordStrength("Aa1!", {
      minLength: 4,
      requirements: ["length", "length", "unknown", "symbol"]
    });

    expect(result.maxScore).toBe(2);
    expect(result.requirements.map((requirement) => requirement.id)).toEqual([
      "length",
      "symbol"
    ]);
  });

  test("supports an empty configured requirement list", () => {
    const result = getPasswordStrength("CorrectHorse7!", {
      requirements: []
    });

    expect(result.score).toBe(0);
    expect(result.maxScore).toBe(0);
    expect(result.level).toBe("not-rated");
    expect(result.requirements).toEqual([]);
  });
});

describe("password strength meter package API", () => {
  test("does not register the custom element on import", async () => {
    const api = await loadApi();

    expect(customElements.get("password-strength-meter")).toBeUndefined();
    expect(api.createPasswordStrengthMeter).toBeTypeOf("function");
    expect(api.initPasswordStrengthMeters).toBeTypeOf("function");
    expect(api.getPasswordStrength("CorrectHorse7!").score).toBe(5);
  });

  test("defines the custom element explicitly", async () => {
    const api = await loadApi();

    api.definePasswordStrengthMeter();

    expect(customElements.get("password-strength-meter")).toBe(
      api.PasswordStrengthMeterElement
    );
  });

  test("initializes valid markup and connects feedback to the input", async () => {
    const { input, meter } = await setupMeter();

    expect(meter.classList.contains("is-initialized")).toBe(true);
    expect(input.getAttribute("aria-describedby")).toBe(
      "password-help password-strength-feedback"
    );
    expect(requiredElement(meter, ".a11y-password-strength-meter__label").textContent).toBe(
      "Password strength: Not rated"
    );
  });

  test("reuses the existing instance on duplicate creation", async () => {
    const { api, meter } = await setupMeter();

    const first = api.createPasswordStrengthMeter(meter);
    const second = api.createPasswordStrengthMeter(meter);

    expect(second).toBe(first);
  });

  test("updates text-only requirement status content", async () => {
    const { input, meter, items } = await setupMeter();

    input.value = "CorrectHorse7!";
    input.dispatchEvent(new FakeEvent("input"));

    expect(items[0]?.dataset.met).toBe("true");
    expect(
      requiredElement(
        items[0],
        ".a11y-password-strength-meter__requirement-status"
      ).textContent
    ).toBe("Met");
    expect(requiredElement(meter, ".a11y-password-strength-meter__count").textContent).toBe(
      "5 of 5 requirements met"
    );
  });

  test("preserves rich status markup and updates hidden status text", async () => {
    const { input, items } = await setupMeter({ richStatus: true });
    const status = requiredElement(
      items[0],
      ".a11y-password-strength-meter__requirement-status"
    );
    const hiddenStatus = requiredElement(
      items[0],
      "[data-requirement-status-text]"
    );

    input.value = "CorrectHorse7!";
    input.dispatchEvent(new FakeEvent("input"));

    expect(status.querySelectorAll("svg")).toHaveLength(2);
    expect(status.textContent.trim()).toBe("");
    expect(hiddenStatus.textContent.trim()).toBe("Met");
    expect(items[0]?.dataset.met).toBe("true");
  });

  test("localized attributes update visible strength and progress text", async () => {
    const { input, meter } = await setupMeter({
      attributes: {
        "strength-label-very-strong": "Excellent",
        "strength-template": "Strength level: {label}",
        "progress-value-template": "{label} ({score}/{max})",
        "requirements-summary-template": "{met}/{total} complete"
      }
    });

    input.value = "CorrectHorse7!";
    input.dispatchEvent(new FakeEvent("input"));

    expect(requiredElement(meter, ".a11y-password-strength-meter__label").textContent).toBe(
      "Strength level: Excellent"
    );
    expect(requiredElement(meter, ".a11y-password-strength-meter__count").textContent).toBe(
      "5/5 complete"
    );
    expect(
      requiredElement(meter, ".a11y-password-strength-meter__progress").getAttribute(
        "aria-valuetext"
      )
    ).toBe("Excellent (5/5)");
  });

  test("messages property overrides localized attributes", async () => {
    const { input, meter, items } = await setupMeter({
      richStatus: true,
      attributes: {
        "strength-label-very-strong": "Attribute label",
        "met-text": "Attribute met"
      }
    });

    input.value = "CorrectHorse7!";
    input.dispatchEvent(new FakeEvent("input"));

    meter.messages = {
      strengthLabels: {
        veryStrong: "Message label"
      },
      requirementStatus: {
        met: "Message met"
      },
      templates: {
        strength: "JS strength: {label}"
      },
      aria: {
        progressLabel: "JS progress label"
      }
    };

    expect(requiredElement(meter, ".a11y-password-strength-meter__label").textContent).toBe(
      "JS strength: Message label"
    );
    expect(
      requiredElement(meter, ".a11y-password-strength-meter__progress").getAttribute(
        "aria-label"
      )
    ).toBe("JS progress label");
    expect(
      requiredElement(items[0], "[data-requirement-status-text]").textContent.trim()
    ).toBe("Message met");
  });

  test("authored requirement labels drive scoring unless overridden", async () => {
    const { input, meter, items } = await setupMeter({
      requirements: [
        ["length", "Use a longer phrase"],
        ["number", "Add one digit"]
      ]
    });

    input.value = "abcdefghijkl";
    input.dispatchEvent(new FakeEvent("input"));

    expect(requiredElement(meter, ".a11y-password-strength-meter__progress").max).toBe(
      2
    );
    expect(requiredElement(meter, ".a11y-password-strength-meter__count").textContent).toBe(
      "1 of 2 requirements met"
    );
    expect(
      requiredElement(items[0], ".a11y-password-strength-meter__requirement-text")
        .textContent
    ).toBe("Use a longer phrase");
    expect(items[0]?.dataset.met).toBe("true");
    expect(items[1]?.dataset.met).toBe("false");
  });

  test("announces only when the strength label changes", async () => {
    const { input, meter } = await setupMeter();
    const liveRegion = requiredElement(
      meter,
      ".a11y-password-strength-meter__visually-hidden"
    );

    input.value = "abc";
    input.dispatchEvent(new FakeEvent("input"));
    expect(liveRegion.textContent).toBe("Password strength: Too Weak");

    liveRegion.textContent = "";
    input.value = "abcd";
    input.dispatchEvent(new FakeEvent("input"));
    expect(liveRegion.textContent).toBe("");

    input.value = "Abcdefghijkl1!";
    input.dispatchEvent(new FakeEvent("input"));
    expect(liveRegion.textContent).toBe("Password strength: Very Strong");
  });

  test("dispatches bubbling lifecycle events without password values", async () => {
    const api = await loadApi();
    api.definePasswordStrengthMeter();

    const input = createInput("password");
    const meter = createMeter(api.PasswordStrengthMeterElement, {
      inputId: "password"
    });
    const events: FakeEvent[] = [];

    getFakeDocument().body.addEventListener("a11y-password-strength-meter:init", (event) => {
      events.push(event);
    });
    getFakeDocument().body.addEventListener(
      "a11y-password-strength-meter:change",
      (event) => {
        events.push(event);
      }
    );

    getFakeDocument().body.append(input, meter);
    meter.connectedCallback();
    input.value = "DoNotExposeThisPassword1!";
    input.dispatchEvent(new FakeEvent("input"));

    expect(events.map((event) => event.type)).toEqual([
      "a11y-password-strength-meter:init",
      "a11y-password-strength-meter:change"
    ]);

    const changeDetail = events[1]?.detail as {
      instance: RuntimeMeter;
      result: { score: number };
      label: string;
    };

    expect(changeDetail.instance).toBe(meter);
    expect(changeDetail.result.score).toBeGreaterThan(0);
    expect(JSON.stringify(changeDetail.result)).not.toContain(
      "DoNotExposeThisPassword1!"
    );
  });

  test("missing input renders an unavailable state without throwing", async () => {
    const api = await loadApi();
    api.definePasswordStrengthMeter();
    const meter = createMeter(api.PasswordStrengthMeterElement, {
      inputId: "missing-password",
      requirements: [["length", "At least 12 characters"]]
    });

    getFakeDocument().body.append(meter);

    expect(() => meter.connectedCallback()).not.toThrow();
    expect(requiredElement(meter, ".a11y-password-strength-meter__label").textContent).toBe(
      "Password input is unavailable."
    );
    expect(requiredElement(meter, ".a11y-password-strength-meter__count").textContent).toBe(
      "0 of 1 requirements met"
    );
    expect(
      requiredElement(
        requiredElement(meter, "[data-requirement]"),
        ".a11y-password-strength-meter__requirement-status"
      ).textContent
    ).toBe("Needed");
  });

  test("destroy removes listeners and component-added state", async () => {
    const { input, meter } = await setupMeter();

    meter.destroy();
    input.value = "CorrectHorse7!";
    input.dispatchEvent(new FakeEvent("input"));

    expect(meter.classList.contains("is-initialized")).toBe(false);
    expect(input.getAttribute("aria-describedby")).toBe("password-help");
    expect(requiredElement(meter, ".a11y-password-strength-meter__label").textContent).toBe(
      "Password strength: Not rated"
    );
    expect(() => meter.destroy()).not.toThrow();
  });

  test("initPasswordStrengthMeters initializes all matching elements", async () => {
    const api = await loadApi();
    const firstInput = createInput("first-password");
    const secondInput = createInput("second-password");
    const firstMeter = createMeter(api.PasswordStrengthMeterElement, {
      inputId: "first-password"
    });
    const secondMeter = createMeter(api.PasswordStrengthMeterElement, {
      inputId: "second-password"
    });

    getFakeDocument().body.append(firstInput, secondInput, firstMeter, secondMeter);

    const instances = api.initPasswordStrengthMeters();

    expect(instances).toHaveLength(2);
    expect(firstMeter.classList.contains("is-initialized")).toBe(true);
    expect(secondMeter.classList.contains("is-initialized")).toBe(true);
  });
});

async function loadApi(): Promise<RuntimeApi> {
  installFakeDom();
  vi.resetModules();
  return import("../src/index");
}

async function setupMeter({
  richStatus = false,
  attributes = {},
  requirements = [
    ["length", "At least 12 characters"],
    ["uppercase", "Includes an uppercase letter"],
    ["lowercase", "Includes a lowercase letter"],
    ["number", "Includes a number"],
    ["symbol", "Includes a symbol"]
  ]
}: {
  richStatus?: boolean;
  attributes?: Record<string, string>;
  requirements?: string[][];
} = {}): Promise<{
  api: RuntimeApi;
  input: FakeHTMLElement;
  meter: RuntimeMeter;
  items: FakeElement[];
}> {
  const api = await loadApi();
  api.definePasswordStrengthMeter();

  const input = createInput("password");
  const meter = createMeter(api.PasswordStrengthMeterElement, {
    attributes,
    inputId: "password",
    requirements,
    richStatus
  });

  getFakeDocument().body.append(input, meter);
  meter.connectedCallback();

  return {
    api,
    input,
    meter,
    items: meter.querySelectorAll("[data-requirement]") as unknown as FakeElement[]
  };
}

function createInput(id: string): FakeHTMLElement {
  const input = getFakeDocument().createElement("input");

  input.id = id;
  input.setAttribute("aria-describedby", `${id === "password" ? "password" : id}-help`);

  if (id === "password") {
    input.setAttribute("aria-describedby", "password-help");
  }

  return input;
}

function createMeter(
  MeterClass: PasswordStrengthMeterConstructor,
  {
    inputId,
    richStatus = false,
    attributes = {},
    requirements = [
      ["length", "At least 12 characters"],
      ["uppercase", "Includes an uppercase letter"],
      ["lowercase", "Includes a lowercase letter"],
      ["number", "Includes a number"],
      ["symbol", "Includes a symbol"]
    ]
  }: {
    inputId: string;
    richStatus?: boolean;
    attributes?: Record<string, string>;
    requirements?: string[][];
  }
): RuntimeMeter {
  const meter = new MeterClass();

  meter.setAttribute("for", inputId);
  meter.setAttribute("feedback-id", `${inputId}-strength-feedback`);

  for (const [name, value] of Object.entries(attributes)) {
    meter.setAttribute(name, value);
  }

  const feedback = getFakeDocument().createElement("p");
  feedback.id = `${inputId}-strength-feedback`;
  feedback.textContent = "Password strength: Not rated";

  const list = getFakeDocument().createElement("ul");
  list.className = "a11y-password-strength-meter__requirements";
  list.setAttribute("aria-label", "Password requirements");

  for (const [id, label] of requirements) {
    list.append(createRequirement(id, label, richStatus));
  }

  (meter as unknown as FakeElement).append(feedback, list);

  return meter;
}

function createRequirement(
  id: string,
  label: string,
  richStatus: boolean
): FakeHTMLElement {
  const item = getFakeDocument().createElement("li");
  item.setAttribute("data-requirement", id);
  item.setAttribute("data-met", "false");

  const status = getFakeDocument().createElement("span");
  status.className = "a11y-password-strength-meter__requirement-status";

  if (richStatus) {
    status.setAttribute("aria-hidden", "true");
    status.append(
      getFakeDocument().createElement("svg"),
      getFakeDocument().createElement("svg")
    );

    const hiddenStatus = getFakeDocument().createElement("span");
    hiddenStatus.className = "a11y-password-strength-meter__visually-hidden";
    hiddenStatus.setAttribute("data-requirement-status-text", "");
    hiddenStatus.textContent = "Needed";
    item.append(status, hiddenStatus);
  } else {
    status.textContent = "Needed";
    item.append(status);
  }

  const text = getFakeDocument().createElement("span");
  text.className = "a11y-password-strength-meter__requirement-text";
  text.textContent = label;
  item.append(text);

  return item;
}

function requiredElement(
  root: FakeElement | RuntimeMeter | undefined,
  selector: string
): FakeElement {
  const element = root?.querySelector(selector) as FakeElement | null | undefined;

  expect(element).toBeTruthy();
  return element as FakeElement;
}

function installFakeDom(): void {
  const fakeDocument = new FakeDocument();

  (
    globalThis as unknown as {
      HTMLElement: typeof HTMLElement;
      CustomEvent: typeof CustomEvent;
      customElements: CustomElementRegistry;
      document: Document;
    }
  ).HTMLElement = FakeHTMLElement as unknown as typeof HTMLElement;
  (
    globalThis as unknown as {
      HTMLElement: typeof HTMLElement;
      CustomEvent: typeof CustomEvent;
      customElements: CustomElementRegistry;
      document: Document;
    }
  ).CustomEvent = FakeEvent as unknown as typeof CustomEvent;
  (
    globalThis as unknown as {
      HTMLElement: typeof HTMLElement;
      CustomEvent: typeof CustomEvent;
      customElements: CustomElementRegistry;
      document: Document;
    }
  ).customElements =
    new FakeCustomElementsRegistry() as unknown as CustomElementRegistry;
  (
    globalThis as unknown as {
      HTMLElement: typeof HTMLElement;
      CustomEvent: typeof CustomEvent;
      customElements: CustomElementRegistry;
      document: Document;
    }
  ).document = fakeDocument as unknown as Document;
}

function getFakeDocument(): FakeDocument {
  return globalThis.document as unknown as FakeDocument;
}

function walkElementChildren(
  root: FakeElement,
  callback: (element: FakeElement) => void
): void {
  for (const child of root.children) {
    callback(child);
    walkElementChildren(child, callback);
  }
}

function matchesSelector(element: FakeElement, selector: string): boolean {
  const selectors = selector.split(",").map((part) => part.trim());

  return selectors.some((currentSelector) => {
    if (currentSelector.startsWith(".")) {
      return element.className
        .split(/\s+/)
        .includes(currentSelector.slice(1));
    }

    if (currentSelector === "[id]") {
      return Boolean(element.id);
    }

    if (currentSelector.startsWith("[data-") && currentSelector.endsWith("]")) {
      const key = toDatasetKey(currentSelector.slice(1, -1));
      return Object.hasOwn(element.dataset, key);
    }

    return element.tagName.toLowerCase() === currentSelector.toLowerCase();
  });
}

function toDatasetKey(attributeName: string): string {
  return attributeName
    .slice("data-".length)
    .replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());
}
