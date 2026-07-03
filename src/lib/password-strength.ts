const COMMON_PASSWORDS = new Set([
  "password",
  "password1",
  "123456",
  "12345678",
  "qwerty",
  "letmein",
  "welcome",
  "admin",
  "iloveyou"
]);

const DEFAULT_MIN_LENGTH = 12;

const DEFAULT_REQUIREMENT_IDS = [
  "length",
  "uppercase",
  "lowercase",
  "number",
  "symbol"
] as const;

export const PASSWORD_STRENGTH_LEVELS = Object.freeze({
  notRated: "not-rated",
  tooWeak: "too-weak",
  weak: "weak",
  fair: "fair",
  strong: "strong",
  veryStrong: "very-strong"
} as const);

export type PasswordRequirementId = (typeof DEFAULT_REQUIREMENT_IDS)[number];

export type PasswordStrengthLevel =
  (typeof PASSWORD_STRENGTH_LEVELS)[keyof typeof PASSWORD_STRENGTH_LEVELS];

export interface PasswordRequirementInput {
  id: PasswordRequirementId | string;
  label?: string;
  minLength?: number | string;
}

export type PasswordRequirementConfig =
  | string
  | PasswordRequirementInput;

export interface PasswordRequirement {
  id: PasswordRequirementId;
  label: string;
  minLength?: number;
  met: boolean;
}

export interface PasswordStrengthOptions {
  minLength?: number | string;
  requirements?: PasswordRequirementConfig[];
}

export interface PasswordStrengthResult {
  score: number;
  maxScore: number;
  level: PasswordStrengthLevel;
  requirements: PasswordRequirement[];
}

const REQUIREMENT_CHECKS: Readonly<
  Record<
    PasswordRequirementId,
    (value: string, context: { minLength: number }) => boolean
  >
> = Object.freeze({
  length: (value, { minLength }) => value.length >= minLength,
  uppercase: (value) => /[A-Z]/.test(value),
  lowercase: (value) => /[a-z]/.test(value),
  number: (value) => /\d/.test(value),
  symbol: (value) => /[^A-Za-z0-9]/.test(value)
});

export function getPasswordStrength(
  password: string,
  options: PasswordStrengthOptions = {}
): PasswordStrengthResult {
  const value = typeof password === "string" ? password : "";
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
      level: PASSWORD_STRENGTH_LEVELS.notRated,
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

function getRequirements(
  requirements: PasswordRequirementConfig[] | undefined,
  minLength: number
): PasswordRequirement[] {
  const configuredRequirements = Array.isArray(requirements)
    ? requirements
    : DEFAULT_REQUIREMENT_IDS;
  const seen = new Set<PasswordRequirementId>();

  return configuredRequirements
    .map((requirement) => normalizeRequirement(requirement, minLength))
    .filter((requirement): requirement is PasswordRequirement => {
      if (!requirement || seen.has(requirement.id)) {
        return false;
      }

      seen.add(requirement.id);
      return true;
    });
}

function normalizeRequirement(
  requirement: PasswordRequirementConfig,
  minLength: number
): PasswordRequirement | null {
  const id = typeof requirement === "string" ? requirement : requirement.id;

  if (!isPasswordRequirementId(id)) {
    return null;
  }

  const requirementMinLength = getRequirementMinLength(
    requirement,
    minLength
  );
  const label =
    typeof requirement === "string"
      ? getDefaultRequirementLabel(id, requirementMinLength)
      : requirement.label || getDefaultRequirementLabel(id, requirementMinLength);

  return {
    id,
    label,
    minLength: id === "length" ? requirementMinLength : undefined,
    met: false
  };
}

function getDefaultRequirementLabel(
  id: PasswordRequirementId,
  minLength: number
): string {
  const labels: Readonly<Record<PasswordRequirementId, string>> = Object.freeze({
    length: `At least ${minLength} characters`,
    uppercase: "Includes an uppercase letter",
    lowercase: "Includes a lowercase letter",
    number: "Includes a number",
    symbol: "Includes a symbol"
  });

  return labels[id];
}

function getLevel(score: number, maxScore: number): PasswordStrengthLevel {
  const ratio = score / maxScore;

  if (ratio <= 0.2) {
    return PASSWORD_STRENGTH_LEVELS.tooWeak;
  }

  if (ratio <= 0.4) {
    return PASSWORD_STRENGTH_LEVELS.weak;
  }

  if (ratio <= 0.6) {
    return PASSWORD_STRENGTH_LEVELS.fair;
  }

  if (ratio <= 0.8) {
    return PASSWORD_STRENGTH_LEVELS.strong;
  }

  return PASSWORD_STRENGTH_LEVELS.veryStrong;
}

function getMinLength(value: number | string | undefined): number {
  const minLength = Number(value);

  if (Number.isInteger(minLength) && minLength > 0) {
    return minLength;
  }

  return DEFAULT_MIN_LENGTH;
}

function getRequirementMinLength(
  requirement: PasswordRequirementConfig,
  fallbackMinLength: number
): number {
  const configured =
    typeof requirement === "string" ? undefined : requirement.minLength;
  const minLength = Number(configured);

  if (Number.isInteger(minLength) && minLength > 0) {
    return minLength;
  }

  return fallbackMinLength;
}

function getPenalty(value: string): number {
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

function isPasswordRequirementId(value: string): value is PasswordRequirementId {
  return (DEFAULT_REQUIREMENT_IDS as readonly string[]).includes(value);
}
