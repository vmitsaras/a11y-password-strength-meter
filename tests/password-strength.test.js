import test from 'node:test';
import assert from 'node:assert/strict';

import { getPasswordStrength } from '../src/lib/password-strength.js';

test('returns a neutral result for an empty password', () => {
  const result = getPasswordStrength('');

  assert.equal(result.score, 0);
  assert.equal(result.maxScore, 5);
  assert.equal(result.level, 'not-rated');
  assert.equal('label' in result, false);
  assert.equal(result.requirements.length, 5);
  assert.ok(result.requirements.every((requirement) => !requirement.met));
});

test('scores each explainable requirement', () => {
  const result = getPasswordStrength('CorrectHorse7!');

  assert.equal(result.score, 5);
  assert.equal(result.level, 'very-strong');
  assert.equal('label' in result, false);
  assert.deepEqual(
    result.requirements.map((requirement) => requirement.id),
    ['length', 'uppercase', 'lowercase', 'number', 'symbol']
  );
  assert.ok(result.requirements.every((requirement) => requirement.met));
});

test('applies repeated character and common password penalties', () => {
  const repeated = getPasswordStrength('AAAAAAAAAAAA1!');
  const common = getPasswordStrength('password');

  assert.equal(repeated.score, 3);
  assert.equal(repeated.level, 'fair');
  assert.equal(common.score, 1);
  assert.equal(common.level, 'too-weak');
});

test('does not reduce score when all requirements are met', () => {
  const result = getPasswordStrength('AAAaaa111!!!');

  assert.equal(result.maxScore, 5);
  assert.equal(result.score, 5);
  assert.equal(result.level, 'very-strong');
});

test('supports a positive custom minimum length', () => {
  const result = getPasswordStrength('Aa1!', { minLength: 4 });
  const lengthRequirement = result.requirements.find(
    (requirement) => requirement.id === 'length'
  );

  assert.equal(lengthRequirement.label, 'At least 4 characters');
  assert.equal(lengthRequirement.met, true);
});

test('falls back to the default minimum length for invalid options', () => {
  const result = getPasswordStrength('Aa1!', { minLength: -1 });
  const lengthRequirement = result.requirements.find(
    (requirement) => requirement.id === 'length'
  );

  assert.equal(lengthRequirement.label, 'At least 12 characters');
  assert.equal(lengthRequirement.met, false);
});

test('uses requirement-level minLength over global minLength', () => {
  const result = getPasswordStrength('Abcdef1!', {
    minLength: 12,
    requirements: [
      { id: 'length', minLength: 8 },
      'uppercase',
      'lowercase',
      'number',
      'symbol'
    ]
  });
  const lengthRequirement = result.requirements.find(
    (requirement) => requirement.id === 'length'
  );

  assert.equal(lengthRequirement.label, 'At least 8 characters');
  assert.equal(lengthRequirement.met, true);
});

test('falls back to global minLength for invalid requirement-level minLength', () => {
  const result = getPasswordStrength('Abcdef1!', {
    minLength: 10,
    requirements: [{ id: 'length', minLength: 'invalid' }]
  });
  const lengthRequirement = result.requirements.find(
    (requirement) => requirement.id === 'length'
  );

  assert.equal(lengthRequirement.label, 'At least 10 characters');
  assert.equal(lengthRequirement.met, false);
});

test('scores only the configured requirements', () => {
  const result = getPasswordStrength('lowercase-only', {
    requirements: [
      { id: 'lowercase', label: 'Has lowercase text' },
      { id: 'number', label: 'Has a number' }
    ]
  });

  assert.equal(result.maxScore, 2);
  assert.equal(result.score, 1);
  assert.equal(result.level, 'fair');
  assert.deepEqual(
    result.requirements.map((requirement) => requirement.id),
    ['lowercase', 'number']
  );
  assert.deepEqual(
    result.requirements.map((requirement) => requirement.label),
    ['Has lowercase text', 'Has a number']
  );
});

test('ignores unknown and duplicate configured requirements', () => {
  const result = getPasswordStrength('Aa1!', {
    minLength: 4,
    requirements: ['length', 'length', 'unknown', 'symbol']
  });

  assert.equal(result.maxScore, 2);
  assert.deepEqual(
    result.requirements.map((requirement) => requirement.id),
    ['length', 'symbol']
  );
});

test('supports an empty configured requirement list', () => {
  const result = getPasswordStrength('CorrectHorse7!', {
    requirements: []
  });

  assert.equal(result.score, 0);
  assert.equal(result.maxScore, 0);
  assert.equal(result.level, 'not-rated');
  assert.deepEqual(result.requirements, []);
});
