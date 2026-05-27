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
const DEFAULT_REQUIREMENT_IDS = [
  'length',
  'uppercase',
  'lowercase',
  'number',
  'symbol'
];

const LEVELS = {
  notRated: 'not-rated',
  tooWeak: 'too-weak',
  weak: 'weak',
  fair: 'fair',
  strong: 'strong',
  veryStrong: 'very-strong'
};

const REQUIREMENT_CHECKS = {
  length: (value, { minLength }) => value.length >= minLength,
  uppercase: (value) => /[A-Z]/.test(value),
  lowercase: (value) => /[a-z]/.test(value),
  number: (value) => /\d/.test(value),
  symbol: (value) => /[^A-Za-z0-9]/.test(value)
};

export function getPasswordStrength(password, options = {}) {
  const value = typeof password === 'string' ? password : '';
  const minLength = getMinLength(options.minLength);
  const requirements = getRequirements(options.requirements, minLength).map(
    (requirement) => ({
      ...requirement,
      met: REQUIREMENT_CHECKS[requirement.id](value, {
        minLength: requirement.minLength ?? minLength
      })
    })
  );
  const maxScore = requirements.length;

  if (!value || maxScore === 0) {
    return {
      score: 0,
      maxScore,
      level: LEVELS.notRated,
      requirements
    };
  }

  const metCount = requirements.filter((requirement) => requirement.met).length;
  const penalty = getPenalty(value);
  const score =
    metCount === maxScore
      ? maxScore
      : Math.max(1, Math.min(maxScore, metCount - penalty));

  return {
    score,
    maxScore,
    level: getLevel(score, maxScore),
    requirements
  };
}

function getRequirements(requirements, minLength) {
  const configuredRequirements = Array.isArray(requirements)
    ? requirements
    : DEFAULT_REQUIREMENT_IDS;
  const seen = new Set();

  return configuredRequirements
    .map((requirement) => normalizeRequirement(requirement, minLength))
    .filter((requirement) => {
      if (!requirement || seen.has(requirement.id)) {
        return false;
      }

      seen.add(requirement.id);
      return true;
    });
}

function normalizeRequirement(requirement, minLength) {
  const id = typeof requirement === 'string' ? requirement : requirement?.id;

  if (!id || !REQUIREMENT_CHECKS[id]) {
    return null;
  }

  const requirementMinLength = getRequirementMinLength(requirement, minLength);

  return {
    id,
    label: requirement?.label || getDefaultRequirementLabel(id, requirementMinLength),
    minLength: id === 'length' ? requirementMinLength : undefined,
    met: false
  };
}

function getDefaultRequirementLabel(id, minLength) {
  const labels = {
    length: `At least ${minLength} characters`,
    uppercase: 'Includes an uppercase letter',
    lowercase: 'Includes a lowercase letter',
    number: 'Includes a number',
    symbol: 'Includes a symbol'
  };

  return labels[id];
}

function getLevel(score, maxScore) {
  const ratio = score / maxScore;

  if (ratio <= 0.2) {
    return LEVELS.tooWeak;
  }

  if (ratio <= 0.4) {
    return LEVELS.weak;
  }

  if (ratio <= 0.6) {
    return LEVELS.fair;
  }

  if (ratio <= 0.8) {
    return LEVELS.strong;
  }

  return LEVELS.veryStrong;
}

function getMinLength(value) {
  const minLength = Number(value);

  if (Number.isInteger(minLength) && minLength > 0) {
    return minLength;
  }

  return DEFAULT_MIN_LENGTH;
}

function getRequirementMinLength(requirement, fallbackMinLength) {
  const configured = requirement?.minLength;
  const minLength = Number(configured);

  if (Number.isInteger(minLength) && minLength > 0) {
    return minLength;
  }

  return fallbackMinLength;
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
