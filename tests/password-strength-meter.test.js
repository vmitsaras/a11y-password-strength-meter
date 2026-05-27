import test from 'node:test';
import assert from 'node:assert/strict';

const TEXT_NODE = 3;
const ELEMENT_NODE = 1;

class FakeText {
  constructor(text) {
    this.nodeType = TEXT_NODE;
    this.parentNode = null;
    this.data = text;
  }

  get textContent() {
    return this.data;
  }

  set textContent(value) {
    this.data = String(value);
  }
}

class FakeElement {
  constructor(tagName = 'div') {
    this.nodeType = ELEMENT_NODE;
    this.tagName = tagName.toUpperCase();
    this.attributes = new Map();
    this.childNodes = [];
    this.dataset = {};
    this.listeners = new Map();
    this.parentNode = null;
    this.id = '';
    this.className = '';
    this.value = '';
  }

  get isConnected() {
    return this === document.body || Boolean(this.parentNode?.isConnected);
  }

  get children() {
    return this.childNodes.filter((node) => node.nodeType === ELEMENT_NODE);
  }

  get textContent() {
    return this.childNodes.map((node) => node.textContent).join('');
  }

  set textContent(value) {
    this.replaceChildren(new FakeText(String(value)));
  }

  append(...nodes) {
    for (const node of nodes) {
      const child = typeof node === 'string' ? new FakeText(node) : node;

      child.parentNode = this;
      this.childNodes.push(child);
    }
  }

  replaceChildren(...nodes) {
    for (const child of this.childNodes) {
      child.parentNode = null;
    }

    this.childNodes = [];
    this.append(...nodes);
  }

  setAttribute(name, value) {
    const nextValue = String(value);
    const oldValue = this.getAttribute(name);

    this.attributes.set(name, nextValue);

    if (name === 'id') {
      this.id = nextValue;
    } else if (name === 'class') {
      this.className = nextValue;
    } else if (name.startsWith('data-')) {
      this.dataset[toDatasetKey(name)] = nextValue;
    }

    if (
      this.constructor.observedAttributes?.includes(name) &&
      typeof this.attributeChangedCallback === 'function'
    ) {
      this.attributeChangedCallback(name, oldValue, nextValue);
    }
  }

  getAttribute(name) {
    if (name === 'id' && this.id) {
      return this.id;
    }

    if (name === 'class' && this.className) {
      return this.className;
    }

    return this.attributes.has(name) ? this.attributes.get(name) : null;
  }

  addEventListener(type, listener) {
    const listeners = this.listeners.get(type) || new Set();

    listeners.add(listener);
    this.listeners.set(type, listeners);
  }

  removeEventListener(type, listener) {
    this.listeners.get(type)?.delete(listener);
  }

  dispatchEvent(event) {
    for (const listener of this.listeners.get(event.type) || []) {
      listener.call(this, event);
    }
  }

  querySelector(selector) {
    return this.querySelectorAll(selector)[0] || null;
  }

  querySelectorAll(selector) {
    const matches = [];

    walkElementChildren(this, (element) => {
      if (matchesSelector(element, selector)) {
        matches.push(element);
      }
    });

    return matches;
  }
}

class FakeHTMLElement extends FakeElement {
  constructor() {
    super('password-strength-meter');
  }
}

class FakeDocument {
  constructor() {
    this.body = new FakeElement('body');
  }

  createElement(tagName) {
    return new FakeElement(tagName);
  }

  getElementById(id) {
    if (this.body.id === id) {
      return this.body;
    }

    return this.body.querySelectorAll('[id]').find((element) => element.id === id) || null;
  }
}

globalThis.HTMLElement = FakeHTMLElement;
globalThis.document = new FakeDocument();
globalThis.customElements = {
  registry: new Map(),
  define(name, constructor) {
    this.registry.set(name, constructor);
  },
  get(name) {
    return this.registry.get(name);
  }
};

await import('../src/components/password-strength-meter.js');

const PasswordStrengthMeter = customElements.get('password-strength-meter');

test('updates text-only requirement status content', () => {
  const { input, meter, items } = setupMeter();

  input.value = 'CorrectHorse7!';
  input.dispatchEvent({ type: 'input' });

  assert.equal(items[0].dataset.met, 'true');
  assert.equal(
    items[0].querySelector('.strength-meter__requirement-status').textContent,
    'Met'
  );
  assert.equal(meter.count.textContent, '5 of 5 requirements met');
});

test('preserves rich status markup and updates hidden status text', () => {
  const { input, items } = setupMeter({ richStatus: true });
  const status = items[0].querySelector('.strength-meter__requirement-status');
  const hiddenStatus = items[0].querySelector('[data-requirement-status-text]');

  input.value = 'CorrectHorse7!';
  input.dispatchEvent({ type: 'input' });

  assert.equal(status.querySelectorAll('svg').length, 2);
  assert.equal(status.textContent.trim(), '');
  assert.equal(hiddenStatus.textContent.trim(), 'Met');
  assert.equal(items[0].dataset.met, 'true');
});

test('localized attributes update visible strength and progress text', () => {
  const { input, meter } = setupMeter({
    attributes: {
      'strength-label-very-strong': 'Excellent',
      'strength-template': 'Strength level: {label}',
      'progress-value-template': '{label} ({score}/{max})',
      'requirements-summary-template': '{met}/{total} complete'
    }
  });

  input.value = 'CorrectHorse7!';
  input.dispatchEvent({ type: 'input' });

  assert.equal(meter.label.textContent, 'Strength level: Excellent');
  assert.equal(meter.count.textContent, '5/5 complete');
  assert.equal(meter.progress.getAttribute('aria-valuetext'), 'Excellent (5/5)');
});

test('messages property overrides localized attributes', () => {
  const { input, meter, items } = setupMeter({
    richStatus: true,
    attributes: {
      'strength-label-very-strong': 'Attribute label',
      'met-text': 'Attribute met'
    }
  });

  input.value = 'CorrectHorse7!';
  input.dispatchEvent({ type: 'input' });

  meter.messages = {
    strengthLabels: {
      veryStrong: 'Message label'
    },
    requirementStatus: {
      met: 'Message met'
    },
    templates: {
      strength: 'JS strength: {label}'
    },
    aria: {
      progressLabel: 'JS progress label'
    }
  };

  assert.equal(meter.label.textContent, 'JS strength: Message label');
  assert.equal(meter.progress.getAttribute('aria-label'), 'JS progress label');
  assert.equal(
    items[0].querySelector('[data-requirement-status-text]').textContent.trim(),
    'Message met'
  );
});

test('authored requirement labels drive scoring unless overridden', () => {
  const { input, meter, items } = setupMeter({
    requirements: [
      ['length', 'Use a longer phrase'],
      ['number', 'Add one digit']
    ]
  });

  input.value = 'abcdefghijkl';
  input.dispatchEvent({ type: 'input' });

  assert.equal(meter.progress.max, 2);
  assert.equal(meter.count.textContent, '1 of 2 requirements met');
  assert.equal(
    items[0].querySelector('.strength-meter__requirement-text').textContent,
    'Use a longer phrase'
  );
  assert.equal(items[0].dataset.met, 'true');
  assert.equal(items[1].dataset.met, 'false');
});

test('missing input renders an unavailable state without throwing', () => {
  resetDocument();

  const meter = createMeter({
    inputId: 'missing-password',
    requirements: [['length', 'At least 12 characters']]
  });

  document.body.append(meter);

  assert.doesNotThrow(() => meter.connectedCallback());
  assert.equal(meter.label.textContent, 'Password input is unavailable.');
  assert.equal(meter.count.textContent, '0 of 1 requirements met');
  assert.equal(
    meter.requirementsList
      .querySelector('[data-requirement]')
      .querySelector('.strength-meter__requirement-status').textContent,
    'Needed'
  );
});

function setupMeter({
  richStatus = false,
  attributes = {},
  requirements = [
    ['length', 'At least 12 characters'],
    ['uppercase', 'Includes an uppercase letter'],
    ['lowercase', 'Includes a lowercase letter'],
    ['number', 'Includes a number'],
    ['symbol', 'Includes a symbol']
  ]
} = {}) {
  resetDocument();

  const input = document.createElement('input');
  input.id = 'password';
  input.setAttribute('aria-describedby', 'password-help');
  document.body.append(input);

  const meter = createMeter({
    inputId: 'password',
    richStatus,
    attributes,
    requirements
  });

  document.body.append(meter);
  meter.connectedCallback();

  return {
    input,
    meter,
    items: meter.requirementsList.querySelectorAll('[data-requirement]')
  };
}

function createMeter({
  inputId,
  richStatus = false,
  attributes = {},
  requirements = []
}) {
  const meter = new PasswordStrengthMeter();

  meter.setAttribute('for', inputId);
  meter.setAttribute('feedback-id', `${inputId}-strength-feedback`);

  for (const [name, value] of Object.entries(attributes)) {
    meter.setAttribute(name, value);
  }

  const feedback = document.createElement('p');
  feedback.id = `${inputId}-strength-feedback`;
  feedback.textContent = 'Password strength: Not rated';

  const list = document.createElement('ul');
  list.className = 'strength-meter__requirements';
  list.setAttribute('aria-label', 'Password requirements');

  for (const [id, label] of requirements) {
    list.append(createRequirement(id, label, richStatus));
  }

  meter.append(feedback, list);

  return meter;
}

function createRequirement(id, label, richStatus) {
  const item = document.createElement('li');
  item.setAttribute('data-requirement', id);

  const status = document.createElement('span');
  status.className = 'strength-meter__requirement-status';

  if (richStatus) {
    status.setAttribute('aria-hidden', 'true');
    status.append(document.createElement('svg'), document.createElement('svg'));

    const hiddenStatus = document.createElement('span');
    hiddenStatus.className = 'visually-hidden';
    hiddenStatus.setAttribute('data-requirement-status-text', '');
    hiddenStatus.textContent = 'Needed';
    item.append(status, hiddenStatus);
  } else {
    status.textContent = 'Needed';
    item.append(status);
  }

  const text = document.createElement('span');
  text.className = 'strength-meter__requirement-text';
  text.textContent = label;
  item.append(text);

  return item;
}

function resetDocument() {
  globalThis.document = new FakeDocument();
}

function walkElementChildren(root, callback) {
  for (const child of root.children) {
    callback(child);
    walkElementChildren(child, callback);
  }
}

function matchesSelector(element, selector) {
  if (selector.startsWith('.')) {
    return element.className.split(/\s+/).includes(selector.slice(1));
  }

  if (selector === '[id]') {
    return Boolean(element.id);
  }

  if (selector.startsWith('[data-') && selector.endsWith(']')) {
    const key = toDatasetKey(selector.slice(1, -1));
    return Object.hasOwn(element.dataset, key);
  }

  return element.tagName.toLowerCase() === selector.toLowerCase();
}

function toDatasetKey(attributeName) {
  return attributeName
    .slice('data-'.length)
    .replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
}
