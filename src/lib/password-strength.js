const COMMON_PASSWORDS = new Set([
  'password',
  'password1',
  '123456',
  '12345678',
  'qwerty',
  'letmein',
  'welcome',
  'admin',
  'iloveyou'
]);

const DEFAULT_MIN_LENGTH = 12;
const MAX_SCORE = 5;

const LABELS = [
  'Too Weak',
  'Weak',
  'Fair',
  'Strong',
  'Very Strong'
];

export function getPasswordStrength(password, options = {}) {
  const value = typeof password === 'string' ? password : '';
  const minLength = getMinLength(options.minLength);

  const requirements = [
    {
      id: 'length',
      label: `At least ${minLength} characters`,
      met: value.length >= minLength
    },
    {
      id: 'uppercase',
      label: 'Includes an uppercase letter',
      met: /[A-Z]/.test(value)
    },
    {
      id: 'lowercase',
      label: 'Includes a lowercase letter',
      met: /[a-z]/.test(value)
    },
    {
      id: 'number',
      label: 'Includes a number',
      met: /\d/.test(value)
    },
    {
      id: 'symbol',
      label: 'Includes a symbol',
      met: /[^A-Za-z0-9]/.test(value)
    }
  ];

  if (!value) {
    return {
      score: 0,
      maxScore: MAX_SCORE,
      label: 'Not rated',
      requirements
    };
  }

  const metCount = requirements.filter((requirement) => requirement.met).length;
  const penalty = getPenalty(value);
  const score = Math.max(1, Math.min(MAX_SCORE, metCount - penalty));

  return {
    score,
    maxScore: MAX_SCORE,
    label: LABELS[score - 1],
    requirements
  };
}

function getMinLength(value) {
  const minLength = Number(value);

  if (Number.isInteger(minLength) && minLength > 0) {
    return minLength;
  }

  return DEFAULT_MIN_LENGTH;
}

function getPenalty(value) {
  const normalized = value.toLowerCase();
  let penalty = 0;

  if (COMMON_PASSWORDS.has(normalized)) {
    penalty += 2;
  }

  if (/(.)\1{2,}/.test(value)) {
    penalty += 1;
  }

  return penalty;
}
