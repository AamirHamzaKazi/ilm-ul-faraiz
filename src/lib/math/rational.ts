/**
 * Exact BigInt-backed Rational Arithmetic Foundation for Ilm-ul-Faraiz.
 *
 * All internal arithmetic, reductions, comparisons, and minor-unit allocations
 * use BigInt exclusively to eliminate IEEE-754 floating-point drift.
 */

export interface ExactFraction {
  readonly numerator: bigint;
  readonly denominator: bigint;
}

export interface Rational extends ExactFraction {
  readonly numerator: bigint;
  readonly denominator: bigint;
}

export type NisabRelation =
  | 'MUMATHALAH' // Equal: a === b
  | 'MUDAKHALAH' // Divisible: larger % smaller === 0
  | 'MUWAFAQAH' // Common divisor > 1
  | 'MUBAYANAH'; // Coprime: gcd(a, b) === 1

export interface MinorUnitAllocationResult {
  readonly allocations: readonly bigint[];
  readonly remainderMinorUnits: bigint;
}

export interface RationalCalculator {
  create(numerator: bigint, denominator?: bigint): Rational;
  gcd(a: bigint, b: bigint): bigint;
  lcm(a: bigint, b: bigint): bigint;
  add(a: Rational, b: Rational): Rational;
  subtract(a: Rational, b: Rational): Rational;
  multiply(a: Rational, b: Rational): Rational;
  divide(a: Rational, b: Rational): Rational;
  compare(a: Rational, b: Rational): -1 | 0 | 1;
  classifyNisab(a: bigint, b: bigint): NisabRelation;
  allocateMinorUnits(
    netMinorUnits: bigint,
    shareSiham: readonly bigint[],
    totalBase: bigint
  ): MinorUnitAllocationResult;
}

export type RationalErrorCode =
  | 'ZERO_DENOMINATOR'
  | 'DIVISION_BY_ZERO'
  | 'INVALID_ARGUMENT'
  | 'UNSAFE_DISPLAY_NUMBER';

/** Domain error raised on invalid rational arithmetic operations or inputs. */
export class RationalArithmeticError extends Error {
  readonly code: RationalErrorCode;

  constructor(code: RationalErrorCode, message: string) {
    super(message);
    this.name = 'RationalArithmeticError';
    this.code = code;
  }
}

export type RoundingMode = 'HALF_UP' | 'TRUNCATE';

export const RATIONAL_ZERO: Rational = Object.freeze({
  numerator: 0n,
  denominator: 1n,
});

export const RATIONAL_ONE: Rational = Object.freeze({
  numerator: 1n,
  denominator: 1n,
});

const INTEGER_STRING_REGEX = /^[+-]?\d+$/;
const MAX_DECIMAL_PLACES = 100;
const MAX_MINOR_UNIT_SCALE = 18;

/** Returns the non-negative magnitude of a BigInt value. */
export function absBigInt(value: bigint): bigint {
  return value < 0n ? -value : value;
}

function assertBigInt(value: unknown, label: string): asserts value is bigint {
  if (typeof value !== 'bigint') {
    throw new RationalArithmeticError(
      'INVALID_ARGUMENT',
      `${label} must be a bigint.`
    );
  }
}

function assertValidFraction(
  fraction: ExactFraction,
  label = 'Fraction'
): ExactFraction {
  if (fraction === null || typeof fraction !== 'object') {
    throw new RationalArithmeticError(
      'INVALID_ARGUMENT',
      `${label} must be an object with numerator and denominator.`
    );
  }
  assertBigInt(fraction.numerator, `${label}.numerator`);
  assertBigInt(fraction.denominator, `${label}.denominator`);
  if (fraction.denominator === 0n) {
    throw new RationalArithmeticError(
      'ZERO_DENOMINATOR',
      `${label} denominator cannot be zero.`
    );
  }
  return normalizeSign(fraction.numerator, fraction.denominator);
}

function normalizeSign(numerator: bigint, denominator: bigint): ExactFraction {
  if (denominator < 0n) {
    return { numerator: -numerator, denominator: -denominator };
  }
  return { numerator, denominator };
}

/** Computes the non-negative greatest common divisor of two BigInt integers. */
export function gcd(a: bigint, b: bigint): bigint {
  assertBigInt(a, 'a');
  assertBigInt(b, 'b');
  let x = absBigInt(a);
  let y = absBigInt(b);
  while (y !== 0n) {
    const remainder = x % y;
    x = y;
    y = remainder;
  }
  return x;
}

/** Computes the non-negative least common multiple of two BigInt integers. */
export function lcm(a: bigint, b: bigint): bigint {
  assertBigInt(a, 'a');
  assertBigInt(b, 'b');
  if (a === 0n || b === 0n) {
    return 0n;
  }
  const divisor = gcd(a, b);
  return (absBigInt(a) / divisor) * absBigInt(b);
}

/** Computes the greatest common divisor across a non-empty list of BigInt integers. */
export function gcdMany(values: readonly bigint[]): bigint {
  if (values.length === 0) {
    throw new RationalArithmeticError(
      'INVALID_ARGUMENT',
      'gcdMany requires at least one integer.'
    );
  }
  assertBigInt(values[0], 'values[0]');
  let result = absBigInt(values[0]!);
  for (let i = 1; i < values.length; i += 1) {
    result = gcd(result, values[i]!);
  }
  return result;
}

/** Computes the least common multiple across a non-empty list of BigInt integers. */
export function lcmMany(values: readonly bigint[]): bigint {
  if (values.length === 0) {
    throw new RationalArithmeticError(
      'INVALID_ARGUMENT',
      'lcmMany requires at least one integer.'
    );
  }
  assertBigInt(values[0], 'values[0]');
  let result = absBigInt(values[0]!);
  for (let i = 1; i < values.length; i += 1) {
    result = lcm(result, values[i]!);
  }
  return result;
}

/**
 * Creates a canonical, immutable Rational reduced to lowest terms with a positive denominator.
 */
export function createRational(
  numerator: bigint,
  denominator: bigint = 1n
): Rational {
  assertBigInt(numerator, 'numerator');
  assertBigInt(denominator, 'denominator');
  if (denominator === 0n) {
    throw new RationalArithmeticError(
      'ZERO_DENOMINATOR',
      'Rational denominator cannot be zero.'
    );
  }
  if (numerator === 0n) {
    return RATIONAL_ZERO;
  }
  const signed = normalizeSign(numerator, denominator);
  const divisor = gcd(signed.numerator, signed.denominator);
  return Object.freeze({
    numerator: signed.numerator / divisor,
    denominator: signed.denominator / divisor,
  });
}

/**
 * Creates a sign-normalized ExactFraction without dividing by GCD,
 * preserving exact unreduced Sahm/Asl representation (e.g., 3/24).
 */
export function createUnreducedFraction(
  numerator: bigint,
  denominator: bigint = 1n
): ExactFraction {
  assertBigInt(numerator, 'numerator');
  assertBigInt(denominator, 'denominator');
  if (denominator === 0n) {
    throw new RationalArithmeticError(
      'ZERO_DENOMINATOR',
      'Fraction denominator cannot be zero.'
    );
  }
  const signed = normalizeSign(numerator, denominator);
  return Object.freeze({
    numerator: signed.numerator,
    denominator: signed.denominator,
  });
}

/** Reduces any valid ExactFraction to canonical Rational form. */
export function simplify(fraction: ExactFraction): Rational {
  const valid = assertValidFraction(fraction);
  return createRational(valid.numerator, valid.denominator);
}

/**
 * Scales both numerator and denominator by a positive integer factor,
 * preserving exact unreduced equivalence (e.g., scaling 1/8 by 3 -> 3/24).
 */
export function scaleByFactor(
  fraction: ExactFraction,
  factor: bigint
): ExactFraction {
  const valid = assertValidFraction(fraction);
  assertBigInt(factor, 'factor');
  if (factor <= 0n) {
    throw new RationalArithmeticError(
      'INVALID_ARGUMENT',
      'Scale factor must be a positive integer.'
    );
  }
  return Object.freeze({
    numerator: valid.numerator * factor,
    denominator: valid.denominator * factor,
  });
}

/**
 * Scales a fraction to an exact target positive denominator that is a multiple
 * of its simplified denominator.
 */
export function scaleToDenominator(
  fraction: ExactFraction,
  targetDenominator: bigint
): ExactFraction {
  const reduced = simplify(fraction);
  assertBigInt(targetDenominator, 'targetDenominator');
  if (targetDenominator <= 0n) {
    throw new RationalArithmeticError(
      'INVALID_ARGUMENT',
      'Target denominator must be a positive integer.'
    );
  }
  if (targetDenominator % reduced.denominator !== 0n) {
    throw new RationalArithmeticError(
      'INVALID_ARGUMENT',
      `Target denominator ${targetDenominator} is not divisible by reduced denominator ${reduced.denominator}.`
    );
  }
  const factor = targetDenominator / reduced.denominator;
  return Object.freeze({
    numerator: reduced.numerator * factor,
    denominator: targetDenominator,
  });
}

/** Returns true if two ExactFractions represent the exact same rational value. */
export function areEquivalent(a: ExactFraction, b: ExactFraction): boolean {
  const normA = assertValidFraction(a, 'a');
  const normB = assertValidFraction(b, 'b');
  return normA.numerator * normB.denominator === normB.numerator * normA.denominator;
}

/** Parses an integer ("a") or fraction ("a/b") string into a canonical Rational. */
export function parseFractionString(input: string): Rational {
  if (typeof input !== 'string') {
    throw new RationalArithmeticError(
      'INVALID_ARGUMENT',
      'Fraction input must be a string.'
    );
  }
  const trimmed = input.trim();
  if (trimmed.length === 0) {
    throw new RationalArithmeticError(
      'INVALID_ARGUMENT',
      'Fraction string cannot be empty.'
    );
  }
  const parts = trimmed.split('/');
  if (parts.length > 2) {
    throw new RationalArithmeticError(
      'INVALID_ARGUMENT',
      `Invalid fraction string "${input}".`
    );
  }
  const numPart = parts[0]!.trim();
  if (!INTEGER_STRING_REGEX.test(numPart)) {
    throw new RationalArithmeticError(
      'INVALID_ARGUMENT',
      `Invalid numerator "${numPart}" in fraction "${input}".`
    );
  }
  const numerator = BigInt(numPart);
  if (parts.length === 1) {
    return createRational(numerator, 1n);
  }
  const denPart = parts[1]!.trim();
  if (!INTEGER_STRING_REGEX.test(denPart)) {
    throw new RationalArithmeticError(
      'INVALID_ARGUMENT',
      `Invalid denominator "${denPart}" in fraction "${input}".`
    );
  }
  return createRational(numerator, BigInt(denPart));
}

/** Returns the additive inverse (-a) as a canonical Rational. */
export function negate(a: ExactFraction): Rational {
  const valid = assertValidFraction(a, 'a');
  return createRational(-valid.numerator, valid.denominator);
}

/** Returns the absolute value (|a|) as a canonical Rational. */
export function absRational(a: ExactFraction): Rational {
  const valid = assertValidFraction(a, 'a');
  return createRational(absBigInt(valid.numerator), valid.denominator);
}

/** Returns the multiplicative inverse (1/a), throwing on zero. */
export function reciprocal(a: ExactFraction): Rational {
  const valid = assertValidFraction(a, 'a');
  if (valid.numerator === 0n) {
    throw new RationalArithmeticError(
      'DIVISION_BY_ZERO',
      'Cannot take the reciprocal of zero.'
    );
  }
  return createRational(valid.denominator, valid.numerator);
}

/** Adds two fractions using GCD-reduced cross-multiplication and normalizes the result. */
export function add(a: ExactFraction, b: ExactFraction): Rational {
  const normA = assertValidFraction(a, 'a');
  const normB = assertValidFraction(b, 'b');
  if (normA.numerator === 0n) {
    return createRational(normB.numerator, normB.denominator);
  }
  if (normB.numerator === 0n) {
    return createRational(normA.numerator, normA.denominator);
  }
  const denGcd = gcd(normA.denominator, normB.denominator);
  const aScale = normB.denominator / denGcd;
  const bScale = normA.denominator / denGcd;
  const numerator = normA.numerator * aScale + normB.numerator * bScale;
  const denominator = (normA.denominator / denGcd) * normB.denominator;
  return createRational(numerator, denominator);
}

/** Subtracts b from a (a - b) and normalizes the result. */
export function subtract(a: ExactFraction, b: ExactFraction): Rational {
  const normB = assertValidFraction(b, 'b');
  return add(a, { numerator: -normB.numerator, denominator: normB.denominator });
}

/** Multiplies two fractions with pre-cancellation via GCD and normalizes the result. */
export function multiply(a: ExactFraction, b: ExactFraction): Rational {
  const normA = assertValidFraction(a, 'a');
  const normB = assertValidFraction(b, 'b');
  if (normA.numerator === 0n || normB.numerator === 0n) {
    return RATIONAL_ZERO;
  }
  const crossGcd1 = gcd(normA.numerator, normB.denominator);
  const crossGcd2 = gcd(normB.numerator, normA.denominator);
  const numerator = (normA.numerator / crossGcd1) * (normB.numerator / crossGcd2);
  const denominator =
    (normA.denominator / crossGcd2) * (normB.denominator / crossGcd1);
  return createRational(numerator, denominator);
}

/** Divides a by b (a / b), throwing DIVISION_BY_ZERO when b is zero. */
export function divide(a: ExactFraction, b: ExactFraction): Rational {
  assertValidFraction(a, 'a');
  const normB = assertValidFraction(b, 'b');
  if (normB.numerator === 0n) {
    throw new RationalArithmeticError(
      'DIVISION_BY_ZERO',
      'Cannot divide by zero.'
    );
  }
  return multiply(a, {
    numerator: normB.denominator,
    denominator: normB.numerator,
  });
}

/** Sums a list of fractions exactly, returning 0/1 for an empty list. */
export function sumRationals(values: readonly ExactFraction[]): Rational {
  let total = RATIONAL_ZERO;
  for (const item of values) {
    total = add(total, item);
  }
  return total;
}

/** Compares two fractions exactly: returns -1 if a < b, 0 if a == b, 1 if a > b. */
export function compare(a: ExactFraction, b: ExactFraction): -1 | 0 | 1 {
  const normA = assertValidFraction(a, 'a');
  const normB = assertValidFraction(b, 'b');

  if (normA.numerator < 0n && normB.numerator >= 0n) {
    return -1;
  }
  if (normA.numerator >= 0n && normB.numerator < 0n) {
    return 1;
  }
  if (normA.numerator === 0n && normB.numerator === 0n) {
    return 0;
  }

  const left = normA.numerator * normB.denominator;
  const right = normB.numerator * normA.denominator;
  if (left < right) {
    return -1;
  }
  if (left > right) {
    return 1;
  }
  return 0;
}

/** Returns true if a and b have equal rational value. */
export function equals(a: ExactFraction, b: ExactFraction): boolean {
  return compare(a, b) === 0;
}

/** Returns true if a < b. */
export function lessThan(a: ExactFraction, b: ExactFraction): boolean {
  return compare(a, b) === -1;
}

/** Returns true if a <= b. */
export function lessThanOrEqual(a: ExactFraction, b: ExactFraction): boolean {
  return compare(a, b) <= 0;
}

/** Returns true if a > b. */
export function greaterThan(a: ExactFraction, b: ExactFraction): boolean {
  return compare(a, b) === 1;
}

/** Returns true if a >= b. */
export function greaterThanOrEqual(a: ExactFraction, b: ExactFraction): boolean {
  return compare(a, b) >= 0;
}

export function isZero(a: ExactFraction): boolean {
  const valid = assertValidFraction(a, 'a');
  return valid.numerator === 0n;
}

export function isPositive(a: ExactFraction): boolean {
  const valid = assertValidFraction(a, 'a');
  return valid.numerator > 0n;
}

export function isNegative(a: ExactFraction): boolean {
  const valid = assertValidFraction(a, 'a');
  return valid.numerator < 0n;
}

export function isOne(a: ExactFraction): boolean {
  const valid = assertValidFraction(a, 'a');
  return valid.numerator === valid.denominator;
}

export function isInteger(a: ExactFraction): boolean {
  return simplify(a).denominator === 1n;
}

/** Returns the minimum Rational from a non-empty list of fractions. */
export function minRational(values: readonly ExactFraction[]): Rational {
  if (values.length === 0) {
    throw new RationalArithmeticError(
      'INVALID_ARGUMENT',
      'minRational requires at least one fraction.'
    );
  }
  let currentMin = simplify(values[0]!);
  for (let i = 1; i < values.length; i += 1) {
    const candidate = simplify(values[i]!);
    if (lessThan(candidate, currentMin)) {
      currentMin = candidate;
    }
  }
  return currentMin;
}

/** Returns the maximum Rational from a non-empty list of fractions. */
export function maxRational(values: readonly ExactFraction[]): Rational {
  if (values.length === 0) {
    throw new RationalArithmeticError(
      'INVALID_ARGUMENT',
      'maxRational requires at least one fraction.'
    );
  }
  let currentMax = simplify(values[0]!);
  for (let i = 1; i < values.length; i += 1) {
    const candidate = simplify(values[i]!);
    if (greaterThan(candidate, currentMax)) {
      currentMax = candidate;
    }
  }
  return currentMax;
}

/**
 * Classifies two positive integers under classical Al-Nisab al-Arba'ah:
 * Mumathalah (equal), Mudakhalah (divisible), Muwafaqah (common factor > 1), Mubayanah (coprime).
 */
export function classifyNisab(a: bigint, b: bigint): NisabRelation {
  assertBigInt(a, 'a');
  assertBigInt(b, 'b');
  if (a <= 0n || b <= 0n) {
    throw new RationalArithmeticError(
      'INVALID_ARGUMENT',
      'classifyNisab requires strictly positive integers.'
    );
  }
  if (a === b) {
    return 'MUMATHALAH';
  }
  if (a % b === 0n || b % a === 0n) {
    return 'MUDAKHALAH';
  }
  if (gcd(a, b) > 1n) {
    return 'MUWAFAQAH';
  }
  return 'MUBAYANAH';
}

/**
 * Projects exact integer Siham weights onto currency minor units via pure BigInt division,
 * returning per-group allocations and the indivisible minor-unit remainder.
 */
export function allocateMinorUnits(
  netMinorUnits: bigint,
  shareSiham: readonly bigint[],
  totalBase: bigint
): MinorUnitAllocationResult {
  assertBigInt(netMinorUnits, 'netMinorUnits');
  assertBigInt(totalBase, 'totalBase');
  if (netMinorUnits < 0n) {
    throw new RationalArithmeticError(
      'INVALID_ARGUMENT',
      'netMinorUnits cannot be negative.'
    );
  }
  if (totalBase <= 0n) {
    throw new RationalArithmeticError(
      'INVALID_ARGUMENT',
      'totalBase must be a positive integer.'
    );
  }
  if (shareSiham.length === 0) {
    throw new RationalArithmeticError(
      'INVALID_ARGUMENT',
      'shareSiham must contain at least one share.'
    );
  }

  let sihamSum = 0n;
  for (let i = 0; i < shareSiham.length; i += 1) {
    const sahm = shareSiham[i]!;
    assertBigInt(sahm, `shareSiham[${i}]`);
    if (sahm < 0n) {
      throw new RationalArithmeticError(
        'INVALID_ARGUMENT',
        `shareSiham[${i}] cannot be negative.`
      );
    }
    sihamSum += sahm;
  }

  if (sihamSum !== totalBase) {
    throw new RationalArithmeticError(
      'INVALID_ARGUMENT',
      `Sum of shareSiham (${sihamSum}) must equal totalBase (${totalBase}).`
    );
  }

  const allocations: bigint[] = [];
  let allocatedTotal = 0n;
  for (const sahm of shareSiham) {
    const amount = (netMinorUnits * sahm) / totalBase;
    allocations.push(amount);
    allocatedTotal += amount;
  }

  return Object.freeze({
    allocations: Object.freeze(allocations),
    remainderMinorUnits: netMinorUnits - allocatedTotal,
  });
}

/**
 * Formats an ExactFraction for display. Defaults to preserving exact numerator and
 * denominator (simplify: false) unless simplification is explicitly requested.
 */
export function formatFraction(
  fraction: ExactFraction,
  options?: { readonly simplify?: boolean; readonly separator?: string }
): string {
  const valid = assertValidFraction(fraction);
  const target = options?.simplify ? simplify(valid) : valid;
  const separator = options?.separator ?? '/';
  return `${target.numerator}${separator}${target.denominator}`;
}

/**
 * Converts a fraction to a fixed-precision decimal string for display only
 * using pure BigInt scaled integer arithmetic.
 */
export function toDecimalString(
  fraction: ExactFraction,
  decimalPlaces: number = 6,
  rounding: RoundingMode = 'HALF_UP'
): string {
  const valid = assertValidFraction(fraction);
  if (
    !Number.isInteger(decimalPlaces) ||
    decimalPlaces < 0 ||
    decimalPlaces > MAX_DECIMAL_PLACES
  ) {
    throw new RationalArithmeticError(
      'INVALID_ARGUMENT',
      `decimalPlaces must be an integer between 0 and ${MAX_DECIMAL_PLACES}.`
    );
  }

  const negative = valid.numerator < 0n;
  const absNum = absBigInt(valid.numerator);
  const den = valid.denominator;
  const scale = 10n ** BigInt(decimalPlaces);

  const scaledNumerator = absNum * scale;
  let scaledQuotient = scaledNumerator / den;
  const remainder = scaledNumerator % den;

  if (rounding === 'HALF_UP' && remainder * 2n >= den) {
    scaledQuotient += 1n;
  }

  const signPrefix = negative && scaledQuotient > 0n ? '-' : '';
  if (decimalPlaces === 0) {
    return `${signPrefix}${scaledQuotient}`;
  }

  const integerPart = scaledQuotient / scale;
  const fractionalPart = (scaledQuotient % scale)
    .toString()
    .padStart(decimalPlaces, '0');
  return `${signPrefix}${integerPart}.${fractionalPart}`;
}

/**
 * Converts a fraction to a display percentage string (e.g., 1/8 -> "12.50%")
 * using pure BigInt scaled arithmetic.
 */
export function toPercentageString(
  fraction: ExactFraction,
  decimalPlaces: number = 2,
  rounding: RoundingMode = 'HALF_UP'
): string {
  const valid = assertValidFraction(fraction);
  const percentFraction: ExactFraction = {
    numerator: valid.numerator * 100n,
    denominator: valid.denominator,
  };
  return `${toDecimalString(percentFraction, decimalPlaces, rounding)}%`;
}

/**
 * Formats integer currency minor units (e.g., cents) to a decimal display string
 * without floating-point conversion.
 */
export function formatMinorUnits(
  minorUnits: bigint,
  minorUnitScale: number = 2
): string {
  assertBigInt(minorUnits, 'minorUnits');
  if (
    !Number.isInteger(minorUnitScale) ||
    minorUnitScale < 0 ||
    minorUnitScale > MAX_MINOR_UNIT_SCALE
  ) {
    throw new RationalArithmeticError(
      'INVALID_ARGUMENT',
      `minorUnitScale must be an integer between 0 and ${MAX_MINOR_UNIT_SCALE}.`
    );
  }

  const negative = minorUnits < 0n;
  const absUnits = absBigInt(minorUnits);
  const signPrefix = negative && absUnits > 0n ? '-' : '';

  if (minorUnitScale === 0) {
    return `${signPrefix}${absUnits}`;
  }

  const scale = 10n ** BigInt(minorUnitScale);
  const whole = absUnits / scale;
  const fractional = (absUnits % scale)
    .toString()
    .padStart(minorUnitScale, '0');
  return `${signPrefix}${whole}.${fractional}`;
}

/**
 * DISPLAY-ONLY BOUNDARY HELPER (e.g., Recharts SVG plotting).
 * Never use this function for internal share calculations or monetary projections.
 */
export function toDisplayNumber(
  fraction: ExactFraction,
  decimalPlaces: number = 6
): number {
  const decimalText = toDecimalString(fraction, decimalPlaces, 'HALF_UP');
  const numericValue = Number(decimalText);
  if (!Number.isFinite(numericValue)) {
    throw new RationalArithmeticError(
      'UNSAFE_DISPLAY_NUMBER',
      `Fraction ${formatFraction(fraction)} exceeds finite JS Number display range.`
    );
  }
  return numericValue;
}

/** Creates the production BigInt-backed RationalCalculator implementation. */
export function createRationalCalculator(): RationalCalculator {
  return {
    create: createRational,
    gcd,
    lcm,
    add,
    subtract,
    multiply,
    divide,
    compare,
    classifyNisab,
    allocateMinorUnits,
  };
}

/** Default frozen singleton RationalCalculator instance. */
export const rationalCalculator: RationalCalculator = Object.freeze(
  createRationalCalculator()
);

/**
 * Retained for backward compatibility during scaffold transition.
 * @deprecated Use createRationalCalculator() or rationalCalculator instead.
 */
export function createNotImplementedRationalCalculator(): RationalCalculator {
  const fail = (method: string): never => {
    throw new Error(
      `NOT_IMPLEMENTED: RationalCalculator.${method} is pending Phase 2 architecture review.`
    );
  };

  return {
    create: () => fail('create'),
    gcd: () => fail('gcd'),
    lcm: () => fail('lcm'),
    add: () => fail('add'),
    subtract: () => fail('subtract'),
    multiply: () => fail('multiply'),
    divide: () => fail('divide'),
    compare: () => fail('compare'),
    classifyNisab: () => fail('classifyNisab'),
    allocateMinorUnits: () => fail('allocateMinorUnits'),
  };
}
