import { getPasswordStrength } from '../lib/password-strength.js';

const DEFAULT_FEEDBACK_ID = 'password-strength-feedback';
const REQUIREMENT_SELECTOR = '[data-requirement]';
const authoredRequirementText = new WeakMap();
const STRUCTURAL_ATTRIBUTES = ['for', 'feedback-id'];
const LOCALIZED_ATTRIBUTES = [
  'strength-label-not-rated',
  'strength-label-too-weak',
  'strength-label-weak',
  'strength-label-fair',
  'strength-label-strong',
  'strength-label-very-strong',
  'met-text',
  'needed-text',
  'strength-template',
  'requirements-summary-template',
  'live-template',
  'progress-label',
  'progress-value-template',
  'requirements-label',
  'input-unconfigured-message',
  'input-missing-message'
];

const DEFAULT_MESSAGES = {
  strengthLabels: {
    notRated: 'Not rated',
    tooWeak: 'Too Weak',
    weak: 'Weak',
    fair: 'Fair',
    strong: 'Strong',
    veryStrong: 'Very Strong'
  },
  requirementStatus: {
    met: 'Met',
    needed: 'Needed'
  },
  templates: {
    strength: 'Password strength: {label}',
    requirementsSummary: '{met} of {total} requirements met',
    live: 'Password strength: {label}',
    progressValue: '{label}, {score} of {max}'
  },
  aria: {
    progressLabel: 'Password strength score',
    requirementsLabel: 'Password requirements'
  },
  errors: {
    inputUnconfigured: 'Password input is not configured.',
    inputMissing: 'Password input is unavailable.'
  },
  requirements: {}
};

class PasswordStrengthMeter extends HTMLElement {
  static observedAttributes = [
    'for',
    'feedback-id',
    'min-length',
    'announce',
    ...LOCALIZED_ATTRIBUTES
  ];

  constructor() {
    super();
    this.input = null;
    this.lastAnnouncedLabel = '';
    this.customMessages = {};
    this.handleInput = this.handleInput.bind(this);
  }

  set messages(value) {
    this.customMessages = isPlainObject(value) ? value : {};

    if (this.isConnected) {
      this.refreshMessages();

      if (this.input) {
        this.update({ announce: false });
      } else {
        this.showUnavailableState(this.getUnavailableMessage());
      }
    }
  }

  get messages() {
    return this.customMessages;
  }

  connectedCallback() {
    this.render();
    this.connectInput();
    this.update({ announce: false });
  }

  disconnectedCallback() {
    this.disconnectInput();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (!this.isConnected || oldValue === newValue) {
      return;
    }

    if (STRUCTURAL_ATTRIBUTES.includes(name)) {
      this.disconnectInput();
      this.render();
      this.connectInput();
      this.update({ announce: false });
      return;
    }

    this.refreshMessages();

    if (this.input) {
      this.update({ announce: false });
    } else {
      this.showUnavailableState(this.getUnavailableMessage());
    }
  }

  get feedbackId() {
    return this.getAttribute('feedback-id') || DEFAULT_FEEDBACK_ID;
  }

  get shouldAnnounce() {
    return this.getAttribute('announce') !== 'false';
  }

  get minLength() {
    return Number(this.getAttribute('min-length')) || undefined;
  }

  render() {
    const authoredLabel = findElementById(this, this.feedbackId);
    const authoredRequirementsList = this.querySelector(
      '.strength-meter__requirements'
    );

    this.meter = document.createElement('div');
    this.meter.className = 'strength-meter';
    this.meter.dataset.strength = 'neutral';

    const summary = document.createElement('div');
    summary.className = 'strength-meter__summary';

    this.label = authoredLabel || document.createElement('p');
    this.label.className = 'strength-meter__label';
    this.label.id = this.feedbackId;
    this.label.textContent =
      this.label.textContent.trim() ||
      formatMessage(this.resolvedMessages.templates.strength, {
        label: this.resolvedMessages.strengthLabels.notRated
      });

    this.requirementsList = authoredRequirementsList;

    this.count = document.createElement('p');
    this.count.className = 'strength-meter__count';
    this.count.textContent = formatMessage(
      this.resolvedMessages.templates.requirementsSummary,
      {
        met: 0,
        total: this.getAuthoredRequirements().length
      }
    );

    this.progress = document.createElement('progress');
    this.progress.className = 'strength-meter__progress';
    this.progress.value = 0;
    this.progress.max = 1;
    this.progress.setAttribute(
      'aria-label',
      this.resolvedMessages.aria.progressLabel
    );

    if (this.requirementsList) {
      this.requirementsList.className = 'strength-meter__requirements';
      this.requirementsList.setAttribute(
        'aria-label',
        this.resolvedMessages.aria.requirementsLabel
      );
    }

    this.liveRegion = document.createElement('p');
    this.liveRegion.className = 'visually-hidden';
    this.liveRegion.setAttribute('aria-live', 'polite');
    this.liveRegion.setAttribute('aria-atomic', 'true');

    summary.append(this.label, this.count);
    this.meter.append(summary, this.progress);

    if (this.requirementsList) {
      this.meter.append(this.requirementsList);
    }

    this.meter.append(this.liveRegion);
    this.replaceChildren(this.meter);
  }

  connectInput() {
    const inputId = this.getAttribute('for');

    if (!inputId) {
      this.showUnavailableState(this.getUnavailableMessage());
      return;
    }

    this.input = document.getElementById(inputId);

    if (!this.input) {
      this.showUnavailableState(this.getUnavailableMessage());
      return;
    }

    this.input.addEventListener('input', this.handleInput);
    this.ensureInputDescription();
  }

  disconnectInput() {
    if (this.input) {
      this.input.removeEventListener('input', this.handleInput);
      this.input = null;
    }
  }

  ensureInputDescription() {
    const describedBy = this.input.getAttribute('aria-describedby') || '';
    const ids = describedBy.split(/\s+/).filter(Boolean);

    if (!ids.includes(this.feedbackId)) {
      ids.push(this.feedbackId);
      this.input.setAttribute('aria-describedby', ids.join(' '));
    }
  }

  handleInput() {
    this.update();
  }

  update({ announce = true } = {}) {
    if (!this.input) {
      return;
    }

    const result = getPasswordStrength(this.input.value, {
      minLength: this.minLength,
      requirements: this.getAuthoredRequirements()
    });
    const metCount = result.requirements.filter((requirement) => requirement.met).length;
    const label = getLevelLabel(result.level, this.resolvedMessages);
    const templateValues = {
      label,
      score: result.score,
      max: result.maxScore,
      met: metCount,
      total: result.maxScore
    };

    this.meter.dataset.strength = result.score === 0 ? 'neutral' : result.level;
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
      'aria-valuetext',
      formatMessage(this.resolvedMessages.templates.progressValue, templateValues)
    );
    this.renderRequirements(result.requirements);
    if (announce) {
      this.announce(label, templateValues);
    } else {
      this.lastAnnouncedLabel = label;
    }
  }

  renderRequirements(requirements) {
    if (!this.requirementsList) {
      return;
    }

    const existingItems = new Map(
      [...this.requirementsList.querySelectorAll(REQUIREMENT_SELECTOR)].map(
        (item) => [item.dataset.requirement, item]
      )
    );

    for (const requirement of requirements) {
      const item = existingItems.get(requirement.id);

      if (!item) {
        continue;
      }

      const text = item.querySelector('.strength-meter__requirement-text');

      item.dataset.requirement = requirement.id;
      item.dataset.met = String(requirement.met);
      updateRequirementStatus(item, requirement.met, this.resolvedMessages);

      if (text && text.textContent.trim() !== requirement.label) {
        text.textContent = requirement.label;
      }
    }
  }

  getAuthoredRequirements() {
    if (!this.requirementsList) {
      return [];
    }

    return [...this.requirementsList.querySelectorAll(REQUIREMENT_SELECTOR)].map(
      (item) => {
        const requirement = {
          id: item.dataset.requirement,
          label: getRequirementText(item, this.resolvedMessages)
        };
        const lengthOverride = getRequirementMinLength(item);

        if (lengthOverride !== undefined) {
          requirement.minLength = lengthOverride;
        }

        return requirement;
      }
    );
  }

  announce(label, templateValues) {
    if (!this.shouldAnnounce || label === this.lastAnnouncedLabel) {
      return;
    }

    this.liveRegion.textContent = formatMessage(
      this.resolvedMessages.templates.live,
      templateValues
    );
    this.lastAnnouncedLabel = label;
  }

  showUnavailableState(message) {
    this.meter.dataset.strength = 'neutral';
    this.label.textContent = message;
    this.count.textContent = formatMessage(
      this.resolvedMessages.templates.requirementsSummary,
      {
        met: 0,
        total: this.getAuthoredRequirements().length
      }
    );
    this.progress.value = 0;
    this.resetRequirements();
  }

  resetRequirements() {
    if (!this.requirementsList) {
      return;
    }

    const requirementItems =
      this.requirementsList.querySelectorAll(REQUIREMENT_SELECTOR);

    for (const item of requirementItems) {
      item.dataset.met = 'false';
      updateRequirementStatus(item, false, this.resolvedMessages);
    }
  }

  refreshMessages() {
    if (this.progress) {
      this.progress.setAttribute(
        'aria-label',
        this.resolvedMessages.aria.progressLabel
      );
    }

    if (this.requirementsList) {
      this.requirementsList.setAttribute(
        'aria-label',
        this.resolvedMessages.aria.requirementsLabel
      );
    }
  }

  getUnavailableMessage() {
    if (!this.getAttribute('for')) {
      return this.resolvedMessages.errors.inputUnconfigured;
    }

    return this.resolvedMessages.errors.inputMissing;
  }

  get resolvedMessages() {
    return resolveMessages(this);
  }
}

function findElementById(root, id) {
  return [...root.querySelectorAll('[id]')].find((element) => element.id === id);
}

function getRequirementText(item, messages) {
  const requirementId = item.dataset.requirement;

  if (!authoredRequirementText.has(item)) {
    authoredRequirementText.set(item, getVisibleRequirementText(item));
  }

  return (
    messages.requirements[requirementId] ||
    authoredRequirementText.get(item)
  );
}

function getRequirementMinLength(item) {
  if (item.dataset.requirement !== 'length') {
    return undefined;
  }

  const parsed = Number(item.dataset.length);

  if (Number.isInteger(parsed) && parsed > 0) {
    return parsed;
  }

  return undefined;
}

function getVisibleRequirementText(item) {
  return (
    item.querySelector('.strength-meter__requirement-text')?.textContent.trim() ||
    item.textContent.trim()
  );
}

function updateRequirementStatus(item, met, messages) {
  const statusText = met
    ? messages.requirementStatus.met
    : messages.requirementStatus.needed;
  const accessibleStatus = item.querySelector('[data-requirement-status-text]');

  if (accessibleStatus) {
    accessibleStatus.textContent = statusText;
    return;
  }

  const visibleStatus = item.querySelector('.strength-meter__requirement-status');

  if (visibleStatus && hasOnlyTextNodes(visibleStatus)) {
    visibleStatus.textContent = statusText;
  }
}

function hasOnlyTextNodes(element) {
  return [...element.childNodes].every((node) => node.nodeType === 3);
}

function resolveMessages(element) {
  return mergeMessages(
    DEFAULT_MESSAGES,
    getAttributeMessages(element),
    element.messages
  );
}

function getAttributeMessages(element) {
  return {
    strengthLabels: {
      notRated: getAttributeValue(element, 'strength-label-not-rated'),
      tooWeak: getAttributeValue(element, 'strength-label-too-weak'),
      weak: getAttributeValue(element, 'strength-label-weak'),
      fair: getAttributeValue(element, 'strength-label-fair'),
      strong: getAttributeValue(element, 'strength-label-strong'),
      veryStrong: getAttributeValue(element, 'strength-label-very-strong')
    },
    requirementStatus: {
      met: getAttributeValue(element, 'met-text'),
      needed: getAttributeValue(element, 'needed-text')
    },
    templates: {
      strength: getAttributeValue(element, 'strength-template'),
      requirementsSummary: getAttributeValue(
        element,
        'requirements-summary-template'
      ),
      live: getAttributeValue(element, 'live-template'),
      progressValue: getAttributeValue(element, 'progress-value-template')
    },
    aria: {
      progressLabel: getAttributeValue(element, 'progress-label'),
      requirementsLabel: getAttributeValue(element, 'requirements-label')
    },
    errors: {
      inputUnconfigured: getAttributeValue(
        element,
        'input-unconfigured-message'
      ),
      inputMissing: getAttributeValue(element, 'input-missing-message')
    }
  };
}

function mergeMessages(...messageSets) {
  return messageSets.reduce((merged, messageSet) => {
    if (!isPlainObject(messageSet)) {
      return merged;
    }

    for (const [key, value] of Object.entries(messageSet)) {
      if (isPlainObject(value)) {
        merged[key] = mergeMessages(merged[key], value);
      } else if (value !== undefined && value !== null && value !== '') {
        merged[key] = value;
      }
    }

    return merged;
  }, {});
}

function formatMessage(template, values) {
  return template.replace(/\{(\w+)\}/g, (match, key) => {
    if (values[key] === undefined || values[key] === null) {
      return match;
    }

    return String(values[key]);
  });
}

function getLevelLabel(level, messages) {
  return messages.strengthLabels[toCamelCase(level)] || level;
}

function toCamelCase(value) {
  return value.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
}

function getAttributeValue(element, attributeName) {
  const value = element.getAttribute(attributeName);
  return value === null ? undefined : value;
}

function isPlainObject(value) {
  return Object.prototype.toString.call(value) === '[object Object]';
}

if (!customElements.get('password-strength-meter')) {
  customElements.define('password-strength-meter', PasswordStrengthMeter);
}
