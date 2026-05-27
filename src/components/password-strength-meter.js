import { getPasswordStrength } from '../lib/password-strength.js';

const DEFAULT_FEEDBACK_ID = 'password-strength-feedback';
const REQUIREMENT_SELECTOR = '[data-requirement]';

class PasswordStrengthMeter extends HTMLElement {
  static observedAttributes = ['for', 'feedback-id', 'min-length', 'announce'];

  constructor() {
    super();
    this.input = null;
    this.lastAnnouncedLabel = '';
    this.handleInput = this.handleInput.bind(this);
  }

  connectedCallback() {
    this.render();
    this.connectInput();
    this.update({ announce: false });
  }

  disconnectedCallback() {
    this.disconnectInput();
  }

  attributeChangedCallback() {
    if (!this.isConnected) {
      return;
    }

    this.disconnectInput();
    this.render();
    this.connectInput();
    this.update();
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
      this.label.textContent.trim() || 'Password strength: Not rated';

    this.count = document.createElement('p');
    this.count.className = 'strength-meter__count';
    this.count.textContent = '0 of 5 requirements met';

    this.progress = document.createElement('progress');
    this.progress.className = 'strength-meter__progress';
    this.progress.value = 0;
    this.progress.max = 1;
    this.progress.setAttribute('aria-label', 'Password strength score');

    this.requirementsList = authoredRequirementsList;

    if (this.requirementsList) {
      this.requirementsList.className = 'strength-meter__requirements';
      this.requirementsList.setAttribute('aria-label', 'Password requirements');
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
      this.showUnavailableState('Password input is not configured.');
      return;
    }

    this.input = document.getElementById(inputId);

    if (!this.input) {
      this.showUnavailableState('Password input is unavailable.');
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

    this.meter.dataset.strength = result.score === 0 ? 'neutral' : toStrengthName(result.label);
    this.label.textContent = `Password strength: ${result.label}`;
    this.count.textContent = `${metCount} of ${result.maxScore} requirements met`;
    this.progress.value = result.score;
    this.progress.max = result.maxScore || 1;
    this.progress.textContent = `${result.score} of ${result.maxScore}`;
    this.progress.setAttribute(
      'aria-valuetext',
      `${result.label}, ${result.score} of ${result.maxScore}`
    );
    this.renderRequirements(result.requirements);
    if (announce) {
      this.announce(result.label);
    } else {
      this.lastAnnouncedLabel = result.label;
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

      const status =
        item.querySelector('.strength-meter__requirement-status') ||
        document.createElement('span');
      const text =
        item.querySelector('.strength-meter__requirement-text') ||
        document.createElement('span');

      item.dataset.requirement = requirement.id;
      item.dataset.met = String(requirement.met);
      status.className = 'strength-meter__requirement-status';
      status.textContent = requirement.met ? 'Met' : 'Needed';
      text.className = 'strength-meter__requirement-text';
      text.textContent = requirement.label;

      item.replaceChildren(status, text);
    }
  }

  getAuthoredRequirements() {
    if (!this.requirementsList) {
      return [];
    }

    return [...this.requirementsList.querySelectorAll(REQUIREMENT_SELECTOR)].map(
      (item) => ({
        id: item.dataset.requirement,
        label: getRequirementText(item)
      })
    );
  }

  announce(label) {
    if (!this.shouldAnnounce || label === this.lastAnnouncedLabel) {
      return;
    }

    this.liveRegion.textContent = `Password strength: ${label}`;
    this.lastAnnouncedLabel = label;
  }

  showUnavailableState(message) {
    this.meter.dataset.strength = 'neutral';
    this.label.textContent = message;
    this.count.textContent = `0 of ${this.getAuthoredRequirements().length} requirements met`;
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
      const status = item.querySelector('.strength-meter__requirement-status');

      item.dataset.met = 'false';

      if (status) {
        status.textContent = 'Needed';
      }
    }
  }
}

function findElementById(root, id) {
  return [...root.querySelectorAll('[id]')].find((element) => element.id === id);
}

function getRequirementText(item) {
  return (
    item.querySelector('.strength-meter__requirement-text')?.textContent.trim() ||
    item.textContent.trim()
  );
}

function toStrengthName(label) {
  return label.toLowerCase().replace(/\s+/g, '-');
}

if (!customElements.get('password-strength-meter')) {
  customElements.define('password-strength-meter', PasswordStrengthMeter);
}
