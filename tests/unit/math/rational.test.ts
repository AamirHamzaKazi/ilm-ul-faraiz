import { describe, expect, it } from 'vitest';
import {
  RATIONAL_ONE,
  RATIONAL_ZERO,
  RationalArithmeticError,
  absBigInt,
  absRational,
  add,
  allocateMinorUnits,
  areEquivalent,
  classifyNisab,
  compare,
  createRational,
  createRationalCalculator,
  createUnreducedFraction,
  divide,
  equals,
  formatFraction,
  formatMinorUnits,
  gcd,
  gcdMany,
  greaterThan,
  greaterThanOrEqual,
  isInteger,
  isNegative,
  isOne,
  isPositive,
  isZero,
  lcm,
  lcmMany,
  lessThan,
  lessThanOrEqual,
  maxRational,
  minRational,
  multiply,
  negate,
  parseFractionString,
  rationalCalculator,
  reciprocal,
  scaleByFactor,
  scaleToDenominator,
  simplify,
  subtract,
  sumRationals,
  toDecimalString,
  toDisplayNumber,
  toPercentageString,
} from '@/lib/math';

function expectRationalError(fn: () => unknown, code: string): void {
  try {
    fn();
    expect.fail(`Expected RationalArithmeticError(${code}) to be thrown.`);
  } catch (error) {
    expect(error).toBeInstanceOf(RationalArithmeticError);
    expect((error as RationalArithmeticError).code).toBe(code);
  }
}

describe('Exact BigInt Rational Arithmetic Foundation', () => {
  describe('Creation, normalization, and validation', () => {
    it('creates canonical reduced rationals with default denominator 1n', () => {
      const whole = createRational(5n);
      expect(whole).toEqual({ numerator: 5n, denominator: 1n });
      expect(Object.isFrozen(whole)).toBe(true);

      const reduced = createRational(6n, 24n);
      expect(reduced).toEqual({ numerator: 1n, denominator: 4n });
    });

    it('normalizes negative denominators and double negatives onto numerator', () => {
      expect(createRational(3n, -12n)).toEqual({ numerator: -1n, denominator: 4n });
      expect(createRational(-6n, -8n)).toEqual({ numerator: 3n, denominator: 4n });
    });

    it('normalizes any zero numerator fraction to RATIONAL_ZERO (0n / 1n)', () => {
      expect(createRational(0n, 24n)).toBe(RATIONAL_ZERO);
      expect(createRational(0n, -99n)).toBe(RATIONAL_ZERO);
      expect(RATIONAL_ONE).toEqual({ numerator: 1n, denominator: 1n });
    });

    it('rejects zero denominators and non-bigint inputs', () => {
      expectRationalError(() => createRational(1n, 0n), 'ZERO_DENOMINATOR');
      expectRationalError(() => createRational(0n, 0n), 'ZERO_DENOMINATOR');
      expectRationalError(
        () => createUnreducedFraction(3n, 0n),
        'ZERO_DENOMINATOR'
      );
      expectRationalError(
        () => createRational(1.5 as unknown as bigint, 2n),
        'INVALID_ARGUMENT'
      );
      expectRationalError(
        () => add({ numerator: 1n, denominator: 0n }, RATIONAL_ONE),
        'ZERO_DENOMINATOR'
      );
      expectRationalError(
        () => compare(RATIONAL_ONE, { numerator: 2n, denominator: 0n }),
        'ZERO_DENOMINATOR'
      );
    });
  });

  describe('Simplification, equivalent fractions, and parsing', () => {
    it('preserves exact unreduced numerators and denominators when requested', () => {
      const sahm = createUnreducedFraction(3n, 24n);
      expect(sahm).toEqual({ numerator: 3n, denominator: 24n });
      expect(Object.isFrozen(sahm)).toBe(true);
      expect(formatFraction(sahm)).toBe('3/24');
      expect(formatFraction(sahm, { simplify: true })).toBe('1/8');

      const negDen = createUnreducedFraction(3n, -24n);
      expect(negDen).toEqual({ numerator: -3n, denominator: 24n });
      expect(formatFraction(negDen)).toBe('-3/24');
    });

    it('simplifies and scales fractions cleanly without floating-point loss', () => {
      const eighth = createRational(1n, 8n);
      const scaled = scaleByFactor(eighth, 3n);
      expect(scaled).toEqual({ numerator: 3n, denominator: 24n });
      expect(simplify(scaled)).toEqual(eighth);

      const to24 = scaleToDenominator(createRational(2n, 3n), 24n);
      expect(to24).toEqual({ numerator: 16n, denominator: 24n });
      expect(areEquivalent(to24, createRational(2n, 3n))).toBe(true);
      expect(areEquivalent({ numerator: -4n, denominator: -6n }, { numerator: 2n, denominator: 3n })).toBe(true);
      expect(areEquivalent(eighth, to24)).toBe(false);
    });

    it('rejects invalid scaling targets and factors', () => {
      expectRationalError(() => scaleByFactor(RATIONAL_ONE, 0n), 'INVALID_ARGUMENT');
      expectRationalError(() => scaleByFactor(RATIONAL_ONE, -2n), 'INVALID_ARGUMENT');
      expectRationalError(
        () => scaleToDenominator(createRational(1n, 3n), 10n),
        'INVALID_ARGUMENT'
      );
      expectRationalError(
        () => scaleToDenominator(createRational(1n, 3n), 0n),
        'INVALID_ARGUMENT'
      );
    });

    it('parses integer and fraction strings accurately and rejects malformed strings', () => {
      expect(parseFractionString(' 3 / 24 ')).toEqual({
        numerator: 1n,
        denominator: 8n,
      });
      expect(parseFractionString('-7')).toEqual({
        numerator: -7n,
        denominator: 1n,
      });
      expect(parseFractionString('123456789012345678901234567890/987654321098765432109876543210')).toEqual(
        createRational(
          123456789012345678901234567890n,
          987654321098765432109876543210n
        )
      );

      expectRationalError(() => parseFractionString(''), 'INVALID_ARGUMENT');
      expectRationalError(() => parseFractionString('1.5'), 'INVALID_ARGUMENT');
      expectRationalError(() => parseFractionString('1/2/3'), 'INVALID_ARGUMENT');
      expectRationalError(() => parseFractionString('abc/2'), 'INVALID_ARGUMENT');
      expectRationalError(() => parseFractionString('1/0'), 'ZERO_DENOMINATOR');
    });
  });

  describe('GCD and LCM operations', () => {
    it('computes gcd and lcm across zeros, negatives, coprimes, and multiples', () => {
      expect(absBigInt(-42n)).toBe(42n);
      expect(gcd(0n, 0n)).toBe(0n);
      expect(gcd(0n, -18n)).toBe(18n);
      expect(gcd(-24n, 36n)).toBe(12n);
      expect(gcd(17n, 13n)).toBe(1n);

      expect(lcm(0n, 12n)).toBe(0n);
      expect(lcm(12n, 0n)).toBe(0n);
      expect(lcm(-8n, 6n)).toBe(24n);
      expect(lcm(12n, 8n)).toBe(24n);
    });

    it('computes gcdMany and lcmMany for standard and large integer sets', () => {
      expect(gcdMany([24n, -36n, 60n])).toBe(12n);
      expect(lcmMany([2n, 3n, 4n, 6n, 8n])).toBe(24n);
      expect(lcmMany([4n, 3n, 6n])).toBe(12n);

      const p1 = 1000000000000000000000000000003n;
      const p2 = 1000000000000000000000000000007n;
      expect(gcd(p1 * 17n, p2 * 17n)).toBe(17n);
      expect(lcm(p1, p2)).toBe(p1 * p2);

      expectRationalError(() => gcdMany([]), 'INVALID_ARGUMENT');
      expectRationalError(() => lcmMany([]), 'INVALID_ARGUMENT');
    });
  });

  describe('Arithmetic operations (add, subtract, multiply, divide)', () => {
    it('performs exact rational arithmetic and reduces results', () => {
      const half = createRational(1n, 2n);
      const third = createRational(1n, 3n);
      const sixth = createRational(1n, 6n);
      const eighth = createRational(1n, 8n);

      expect(add(half, third)).toEqual(createRational(5n, 6n));
      expect(add(add(half, sixth), third)).toEqual(RATIONAL_ONE);
      expect(
        sumRationals([eighth, sixth, sixth, half])
      ).toEqual(createRational(23n, 24n));
      expect(
        sumRationals([eighth, sixth, sixth, createRational(2n, 3n)])
      ).toEqual(createRational(27n, 24n));
      expect(sumRationals([])).toBe(RATIONAL_ZERO);

      expect(subtract(RATIONAL_ONE, createRational(23n, 24n))).toEqual(
        createRational(1n, 24n)
      );
      expect(subtract(third, half)).toEqual(createRational(-1n, 6n));

      expect(multiply(createRational(2n, 3n), createRational(3n, 4n))).toEqual(
        half
      );
      expect(multiply(RATIONAL_ZERO, createRational(999n, 7n))).toBe(RATIONAL_ZERO);

      expect(divide(createRational(3n, 4n), createRational(3n, 2n))).toEqual(
        half
      );
      expect(divide(RATIONAL_ZERO, half)).toBe(RATIONAL_ZERO);
    });

    it('supports negate, absRational, reciprocal and blocks division by zero', () => {
      const negThreeQuarter = createRational(-3n, 4n);
      expect(negate(negThreeQuarter)).toEqual(createRational(3n, 4n));
      expect(absRational(negThreeQuarter)).toEqual(createRational(3n, 4n));
      expect(reciprocal(negThreeQuarter)).toEqual(createRational(-4n, 3n));

      expectRationalError(() => divide(RATIONAL_ONE, RATIONAL_ZERO), 'DIVISION_BY_ZERO');
      expectRationalError(() => reciprocal(RATIONAL_ZERO), 'DIVISION_BY_ZERO');
    });

    it('preserves algebraic identities even for large prime denominators', () => {
      const a = createRational(100000000000000000003n, 99999999999999999989n);
      const b = createRational(77777777777777777773n, 88888888888888888871n);
      const c = createRational(-55555555555555555559n, 66666666666666666653n);

      expect(equals(add(a, b), add(b, a))).toBe(true);
      expect(equals(add(add(a, b), c), add(a, add(b, c)))).toBe(true);
      expect(
        equals(multiply(a, add(b, c)), add(multiply(a, b), multiply(a, c)))
      ).toBe(true);
      expect(equals(divide(multiply(a, b), b), a)).toBe(true);
      expect(equals(subtract(add(a, b), b), a)).toBe(true);
    });
  });

  describe('Exact comparisons and predicates', () => {
    it('distinguishes ultra-large rationals differing by 10^-200 without float collapse', () => {
      const baseDen = 10n ** 200n;
      const smallA = createRational(10n ** 199n + 1n, baseDen);
      const smallB = createRational(10n ** 199n + 2n, baseDen);

      expect(Number(smallA.numerator) / Number(smallA.denominator)).toBe(
        Number(smallB.numerator) / Number(smallB.denominator)
      );
      expect(compare(smallA, smallB)).toBe(-1);
      expect(compare(smallB, smallA)).toBe(1);
      expect(lessThan(smallA, smallB)).toBe(true);
      expect(greaterThan(smallB, smallA)).toBe(true);
      expect(equals(smallA, smallA)).toBe(true);
    });

    it('handles negative/positive comparisons, min/max, and predicates', () => {
      const negHalf = createRational(-1n, 2n);
      const negQuarter = createRational(-1n, 4n);
      const posTwo = createRational(4n, 2n);

      expect(compare(negHalf, negQuarter)).toBe(-1);
      expect(lessThanOrEqual(negHalf, negHalf)).toBe(true);
      expect(greaterThanOrEqual(posTwo, RATIONAL_ONE)).toBe(true);

      expect(isZero(RATIONAL_ZERO)).toBe(true);
      expect(isPositive(RATIONAL_ZERO)).toBe(false);
      expect(isNegative(negHalf)).toBe(true);
      expect(isOne(createUnreducedFraction(24n, 24n))).toBe(true);
      expect(isInteger(createUnreducedFraction(12n, 4n))).toBe(true);
      expect(isInteger(createRational(5n, 2n))).toBe(false);

      expect(minRational([posTwo, negHalf, negQuarter, RATIONAL_ZERO])).toEqual(
        negHalf
      );
      expect(maxRational([posTwo, negHalf, negQuarter, RATIONAL_ZERO])).toEqual(
        posTwo
      );
      expectRationalError(() => minRational([]), 'INVALID_ARGUMENT');
      expectRationalError(() => maxRational([]), 'INVALID_ARGUMENT');
    });
  });

  describe('Al-Nisab al-Arbaah and minor-unit allocation', () => {
    it('classifies all four Nisab relations accurately', () => {
      expect(classifyNisab(4n, 4n)).toBe('MUMATHALAH');
      expect(classifyNisab(8n, 2n)).toBe('MUDAKHALAH');
      expect(classifyNisab(3n, 9n)).toBe('MUDAKHALAH');
      expect(classifyNisab(6n, 4n)).toBe('MUWAFAQAH');
      expect(classifyNisab(7n, 3n)).toBe('MUBAYANAH');

      expectRationalError(() => classifyNisab(0n, 4n), 'INVALID_ARGUMENT');
      expectRationalError(() => classifyNisab(4n, -2n), 'INVALID_ARGUMENT');
    });

    it('allocates currency minor units exactly and tracks indivisible remainder', () => {
      const exact = allocateMinorUnits(240000n, [3n, 4n, 12n, 5n], 24n);
      expect(exact.allocations).toEqual([30000n, 40000n, 120000n, 50000n]);
      expect(exact.remainderMinorUnits).toBe(0n);

      const withRemainder = allocateMinorUnits(10000n, [1n, 1n, 1n], 3n);
      expect(withRemainder.allocations).toEqual([3333n, 3333n, 3333n]);
      expect(withRemainder.remainderMinorUnits).toBe(1n);

      const zeroEstate = allocateMinorUnits(0n, [1n, 2n], 3n);
      expect(zeroEstate.allocations).toEqual([0n, 0n]);
      expect(zeroEstate.remainderMinorUnits).toBe(0n);

      const hugeExact = allocateMinorUnits(10n ** 25n + 2n, [1n, 1n, 1n], 3n);
      expect(hugeExact.remainderMinorUnits).toBe(0n);

      const hugeEstate = allocateMinorUnits(10n ** 25n + 1n, [1n, 1n, 1n], 3n);
      const sumHuge = hugeEstate.allocations.reduce((acc, v) => acc + v, 0n);
      expect(sumHuge + hugeEstate.remainderMinorUnits).toBe(10n ** 25n + 1n);
      expect(hugeEstate.remainderMinorUnits).toBe(2n);
    });

    it('rejects invalid minor-unit allocation inputs', () => {
      expectRationalError(
        () => allocateMinorUnits(-1n, [1n], 1n),
        'INVALID_ARGUMENT'
      );
      expectRationalError(
        () => allocateMinorUnits(100n, [], 1n),
        'INVALID_ARGUMENT'
      );
      expectRationalError(
        () => allocateMinorUnits(100n, [1n, 1n], 3n),
        'INVALID_ARGUMENT'
      );
      expectRationalError(
        () => allocateMinorUnits(100n, [2n, -1n], 1n),
        'INVALID_ARGUMENT'
      );
    });
  });

  describe('Display-only formatting and boundary conversions', () => {
    it('formats exact decimal strings up to 40+ digits with HALF_UP and TRUNCATE', () => {
      const oneThird = createRational(1n, 3n);
      expect(toDecimalString(oneThird, 40, 'TRUNCATE')).toBe(
        `0.${'3'.repeat(40)}`
      );

      const twoThirds = createRational(2n, 3n);
      expect(toDecimalString(twoThirds, 4, 'HALF_UP')).toBe('0.6667');
      expect(toDecimalString(twoThirds, 4, 'TRUNCATE')).toBe('0.6666');

      const tinyNeg = createRational(-1n, 1000n);
      expect(toDecimalString(tinyNeg, 2, 'HALF_UP')).toBe('0.00');
      expect(toDecimalString(createRational(-5n, 1000n), 2, 'HALF_UP')).toBe(
        '-0.01'
      );
      expect(toDecimalString(createRational(5n, 2n), 0, 'HALF_UP')).toBe('3');
      expect(toDecimalString(createRational(5n, 2n), 0, 'TRUNCATE')).toBe('2');

      expectRationalError(
        () => toDecimalString(oneThird, -1),
        'INVALID_ARGUMENT'
      );
      expectRationalError(
        () => toDecimalString(oneThird, 101),
        'INVALID_ARGUMENT'
      );
    });

    it('formats percentages, minor units, and safe display numbers', () => {
      expect(toPercentageString(createRational(1n, 8n), 2)).toBe('12.50%');
      expect(toPercentageString(createRational(3n, 27n), 2, 'HALF_UP')).toBe(
        '11.11%'
      );
      expect(formatMinorUnits(123456n, 2)).toBe('1234.56');
      expect(formatMinorUnits(-5n, 2)).toBe('-0.05');
      expect(formatMinorUnits(500n, 0)).toBe('500');
      expect(toDisplayNumber(createRational(3n, 24n), 4)).toBe(0.125);

      expectRationalError(
        () => toDisplayNumber(createRational(10n ** 400n, 1n), 2),
        'UNSAFE_DISPLAY_NUMBER'
      );
    });
  });

  describe('RationalCalculator implementation contract', () => {
    it('exposes working calculator methods matching standalone helpers', () => {
      const calc = createRationalCalculator();
      const a = calc.create(3n, 24n);
      const b = calc.create(1n, 6n);

      expect(a).toEqual({ numerator: 1n, denominator: 8n });
      expect(calc.add(a, b)).toEqual({ numerator: 7n, denominator: 24n });
      expect(calc.subtract(b, a)).toEqual({ numerator: 1n, denominator: 24n });
      expect(calc.multiply(a, b)).toEqual({ numerator: 1n, denominator: 48n });
      expect(calc.divide(a, b)).toEqual({ numerator: 3n, denominator: 4n });
      expect(calc.compare(a, b)).toBe(-1);
      expect(calc.gcd(24n, 36n)).toBe(12n);
      expect(calc.lcm(8n, 6n)).toBe(24n);
      expect(calc.classifyNisab(8n, 6n)).toBe('MUWAFAQAH');
      expect(
        rationalCalculator.allocateMinorUnits(2400n, [3n, 4n, 17n], 24n)
      ).toEqual({
        allocations: [300n, 400n, 1700n],
        remainderMinorUnits: 0n,
      });
    });
  });
});
