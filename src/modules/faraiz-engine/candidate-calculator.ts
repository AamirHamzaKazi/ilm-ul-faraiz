import { HEIR_DEFINITIONS } from '@/domain';
import type {
  CurrencyCode,
  EligibilityRecord,
  HeirId,
  InheritanceCapacity,
  RuleId,
} from '@/domain';
import {
  add,
  compare,
  createRational,
  divide,
  lcmMany,
  multiply,
  RATIONAL_ONE,
  RATIONAL_ZERO,
  subtract,
  sumRationals,
} from '@/lib/math';
import type { Rational } from '@/lib/math';
import { createFaraizRuleEvidence } from './evidence';
import type {
  ExactHeirDistributionLine,
  FaraizCalculationStepTrace,
  FaraizRuleId,
} from './types';

export interface CandidateCalculationInput {
  readonly currency: CurrencyCode;
  readonly netEstateMinorUnits: Rational;
  readonly eligibilityRecords: readonly EligibilityRecord[];
  readonly unimpededSiblingCount: number;
}

export interface CandidateCalculationResult {
  readonly aslAlMasalah: bigint;
  readonly adjustmentType: 'EXACT' | 'AWL' | 'RADD' | 'PURE_ASABAH';
  readonly adjustedBase: bigint;
  readonly juzAlSahm: bigint;
  readonly tashihBase: bigint;
  readonly distributions: readonly ExactHeirDistributionLine[];
  readonly triggeredRuleIds: readonly RuleId[];
  readonly faraizRuleIds: readonly FaraizRuleId[];
  readonly trace: readonly FaraizCalculationStepTrace[];
}

export type CandidateCalculationOutcome =
  | { readonly ok: true; readonly result: CandidateCalculationResult }
  | {
      readonly ok: false;
      readonly code: 'UNSUPPORTED_CANDIDATE_SCENARIO';
      readonly reason: string;
    };

interface MutableShareLine {
  readonly record: EligibilityRecord;
  readonly capacity: InheritanceCapacity;
  fraction: Rational;
}

interface MutableDistribution {
  readonly record: EligibilityRecord;
  readonly capacity: InheritanceCapacity;
  fraction: Rational;
}

type FixedShareResolution =
  | { readonly ok: true; readonly lines: readonly MutableShareLine[] }
  | {
      readonly ok: false;
      readonly code: 'UNSUPPORTED_CANDIDATE_SCENARIO';
      readonly reason: string;
    };

const FIXED_CAPACITIES: ReadonlySet<InheritanceCapacity> = new Set([
  'FARD',
  'FARD_AND_ASABAH',
  'FARD_AND_RADD',
]);

const FIXED_OR_RADD_CAPACITIES: ReadonlySet<InheritanceCapacity> = new Set([
  'FARD',
  'FARD_AND_RADD',
]);

const ASABAH_CAPACITIES: ReadonlySet<InheritanceCapacity> = new Set([
  'ASABAH_BI_NAFSIHI',
  'ASABAH_BI_GHAYRIHI',
  'ASABAH_MAA_AL_GHAYR',
  'FARD_AND_ASABAH',
]);

const SIBLING_IDS: ReadonlySet<HeirId> = new Set([
  'full_brother',
  'full_sister',
  'consanguine_brother',
  'consanguine_sister',
  'uterine_brother',
  'uterine_sister',
]);

const DESCENDANT_IDS: ReadonlySet<HeirId> = new Set([
  'son',
  'daughter',
  'sons_son',
  'sons_daughter',
]);

function blocked(reason: string): CandidateCalculationOutcome {
  return {
    ok: false,
    code: 'UNSUPPORTED_CANDIDATE_SCENARIO',
    reason,
  };
}

function fixedBlocked(reason: string): FixedShareResolution {
  return {
    ok: false,
    code: 'UNSUPPORTED_CANDIDATE_SCENARIO',
    reason,
  };
}

function hasCapacity(
  record: EligibilityRecord,
  capacities: ReadonlySet<InheritanceCapacity>
): boolean {
  return record.capacity !== null && capacities.has(record.capacity);
}

function hasFixedOrRaddCapacity(record: EligibilityRecord): boolean {
  return hasCapacity(record, FIXED_OR_RADD_CAPACITIES);
}

function recordsFor(
  records: readonly EligibilityRecord[],
  heirId: HeirId
): readonly EligibilityRecord[] {
  return records.filter(
    (record) => record.heirId === heirId && record.eligibleCount > 0
  );
}

function oneRecordFor(
  records: readonly EligibilityRecord[],
  heirId: HeirId
): EligibilityRecord | undefined {
  const found = recordsFor(records, heirId);
  return found.length === 1 ? found[0] : undefined;
}

function uniqueRules(records: readonly EligibilityRecord[]): readonly RuleId[] {
  const seen = new Set<RuleId>();
  const rules: RuleId[] = [];
  for (const record of records) {
    for (const ruleId of record.ruleIds) {
      if (!seen.has(ruleId)) {
        seen.add(ruleId);
        rules.push(ruleId);
      }
    }
  }
  return Object.freeze(rules);
}

function uniqueFaraizRules(
  rules: readonly FaraizRuleId[]
): readonly FaraizRuleId[] {
  return Object.freeze([...new Set(rules)]);
}

function isUmariyyatayn(
  records: readonly EligibilityRecord[],
  unimpededSiblingCount: number
): boolean {
  if (unimpededSiblingCount >= 2) {
    return false;
  }

  const eligible = records.filter((record) => record.eligibleCount > 0);
  const ids = new Set(eligible.map((record) => record.heirId));
  const spouseCount =
    (oneRecordFor(eligible, 'husband')?.eligibleCount ?? 0) +
    (oneRecordFor(eligible, 'wife')?.eligibleCount ?? 0);

  return (
    eligible.length === 3 &&
    ids.has('mother') &&
    ids.has('father') &&
    spouseCount > 0 &&
    eligible.every((record) =>
      ['husband', 'wife', 'mother', 'father'].includes(record.heirId)
    )
  );
}

function isMushtarakah(records: readonly EligibilityRecord[]): boolean {
  const eligible = records.filter((record) => record.eligibleCount > 0);
  const ids = new Set(eligible.map((record) => record.heirId));
  const uterineCount = eligible
    .filter(
      (record) =>
        record.heirId === 'uterine_brother' ||
        record.heirId === 'uterine_sister'
    )
    .reduce((sum, record) => sum + record.eligibleCount, 0);

  return (
    ids.size >= 4 &&
    ids.has('husband') &&
    ids.has('mother') &&
    ids.has('full_brother') &&
    uterineCount >= 2 &&
    eligible.every((record) =>
      [
        'husband',
        'mother',
        'uterine_brother',
        'uterine_sister',
        'full_brother',
      ].includes(record.heirId)
    )
  );
}

function addFixed(
  target: MutableShareLine[],
  record: EligibilityRecord | undefined,
  fraction: Rational
): void {
  if (record && hasCapacity(record, FIXED_CAPACITIES)) {
    target.push({
      record,
      capacity: record.capacity!,
      fraction,
    });
  }
}

function resolveFixedShares(
  input: CandidateCalculationInput,
  eligible: readonly EligibilityRecord[]
): FixedShareResolution {
  const lines: MutableShareLine[] = [];
  const hasDescendant = eligible.some((record) =>
    DESCENDANT_IDS.has(record.heirId)
  );
  const spouseId = input.eligibilityRecords.find(
    (record) =>
      record.eligibleCount > 0 &&
      (record.heirId === 'husband' || record.heirId === 'wife')
  )?.heirId;

  for (const record of eligible) {
    if (record.heirId === 'husband' && hasCapacity(record, FIXED_CAPACITIES)) {
      addFixed(
        lines,
        record,
        createRational(1n, hasDescendant ? 4n : 2n)
      );
    } else if (
      record.heirId === 'wife' &&
      hasCapacity(record, FIXED_CAPACITIES)
    ) {
      addFixed(
        lines,
        record,
        createRational(1n, hasDescendant ? 8n : 4n)
      );
    }
  }

  for (const heirId of ['father', 'paternal_grandfather'] as const) {
    const record = oneRecordFor(eligible, heirId);
    if (
      record &&
      (record.capacity === 'FARD' ||
        record.capacity === 'FARD_AND_ASABAH')
    ) {
      addFixed(lines, record, createRational(1n, 6n));
    }
  }

  const mother = oneRecordFor(eligible, 'mother');
  if (mother && hasCapacity(mother, FIXED_CAPACITIES)) {
    const reduced =
      hasDescendant || input.unimpededSiblingCount >= 2;
    if (isUmariyyatayn(eligible, input.unimpededSiblingCount)) {
      const spouse = eligible.find(
        (record) =>
          record.heirId === 'husband' || record.heirId === 'wife'
      );
      if (!spouse) {
        return fixedBlocked('Umariyyatayn trigger lacks its spouse record.');
      }
      const spouseShare =
        spouse.heirId === 'husband'
          ? createRational(1n, 2n)
          : createRational(1n, 4n);
      addFixed(
        lines,
        mother,
        divide(subtract(RATIONAL_ONE, spouseShare), createRational(3n))
      );
    } else {
      addFixed(
        lines,
        mother,
        createRational(1n, reduced ? 6n : 3n)
      );
    }
  }

  const eligibleGrandmothers = eligible.filter(
    (record) =>
      (record.heirId === 'maternal_grandmother' ||
        record.heirId === 'paternal_grandmother') &&
      hasCapacity(record, FIXED_CAPACITIES)
  );
  const grandmotherCount = eligibleGrandmothers.reduce(
    (sum, record) => sum + record.eligibleCount,
    0
  );
  if (grandmotherCount > 0) {
    for (const record of eligibleGrandmothers) {
      const share = divide(
        createRational(1n, 6n),
        createRational(BigInt(grandmotherCount))
      );
      addFixed(
        lines,
        record,
        multiply(share, createRational(BigInt(record.eligibleCount)))
      );
    }
  }

  const daughters = oneRecordFor(eligible, 'daughter');
  if (daughters && hasFixedOrRaddCapacity(daughters)) {
    addFixed(
      lines,
      daughters,
      createRational(
        daughters.eligibleCount === 1 ? 1n : 2n,
        daughters.eligibleCount === 1 ? 2n : 3n
      )
    );
  }

  const sonsDaughters = recordsFor(eligible, 'sons_daughter').filter(
    hasFixedOrRaddCapacity
  );
  if (sonsDaughters.length > 1) {
  return {
    ok: false,
    code: 'UNSUPPORTED_CANDIDATE_SCENARIO',
    reason:
      'Multiple eligible son’s-daughter depth groups need the queued degree rules.',
  };
  }
  if (sonsDaughters.length === 1) {
    const record = sonsDaughters[0]!;
    if (record.depth !== 2) {
      return {
        ok: false,
        code: 'UNSUPPORTED_CANDIDATE_SCENARIO',
        reason: 'Only the reviewed immediate son’s-daughter candidate is modeled.',
      };
    }
    const hasDaughter = (daughters?.eligibleCount ?? 0) > 0;
    const share = hasDaughter
      ? createRational(1n, 6n)
      : createRational(
          record.eligibleCount === 1 ? 1n : 2n,
          record.eligibleCount === 1 ? 2n : 3n
        );
    addFixed(lines, record, share);
  }

  const uterineSiblings = eligible.filter(
    (record) =>
      (record.heirId === 'uterine_brother' ||
        record.heirId === 'uterine_sister') &&
      hasCapacity(record, FIXED_CAPACITIES)
  );
  const uterineCount = uterineSiblings.reduce(
    (sum, record) => sum + record.eligibleCount,
    0
  );
  if (uterineCount > 0) {
    const groupShare = createRational(1n, uterineCount === 1 ? 6n : 3n);
    for (const record of uterineSiblings) {
      addFixed(
        lines,
        record,
        multiply(
          groupShare,
          createRational(BigInt(record.eligibleCount), BigInt(uterineCount))
        )
      );
    }
  }

  const fullSisters = oneRecordFor(eligible, 'full_sister');
  const consanguineSisters = oneRecordFor(eligible, 'consanguine_sister');
  if (fullSisters && hasFixedOrRaddCapacity(fullSisters)) {
    const fullShare = createRational(
      fullSisters.eligibleCount === 1 ? 1n : 2n,
      3n
    );
    addFixed(
      lines,
      fullSisters,
      fullSisters.eligibleCount === 1
        ? createRational(1n, 2n)
        : fullShare
    );
    if (
      fullSisters.eligibleCount === 1 &&
      consanguineSisters !== undefined &&
      hasFixedOrRaddCapacity(consanguineSisters)
    ) {
      addFixed(
        lines,
        consanguineSisters,
        createRational(1n, 6n)
      );
    }
  } else if (
    consanguineSisters &&
    hasFixedOrRaddCapacity(consanguineSisters)
  ) {
    addFixed(
      lines,
      consanguineSisters,
      consanguineSisters.eligibleCount === 1
        ? createRational(1n, 2n)
        : createRational(2n, 3n)
    );
  }

  const handledFixed = new Set<HeirId>([
    'husband',
    'wife',
    'father',
    'paternal_grandfather',
    'mother',
    'maternal_grandmother',
    'paternal_grandmother',
    'daughter',
    'sons_daughter',
    'uterine_brother',
    'uterine_sister',
    'full_sister',
    'consanguine_sister',
  ]);
  for (const record of eligible) {
    if (
      hasCapacity(record, FIXED_CAPACITIES) &&
      !handledFixed.has(record.heirId)
    ) {
      return fixedBlocked(
        `No fixed-share candidate rule is defined for ${record.heirId}.`
      );
    }
  }

  if (spouseId === 'husband' && eligible.some((r) => r.heirId === 'wife')) {
    return fixedBlocked(
      'A deceased cannot have both a husband and wife claimant.'
    );
  }

  return { ok: true, lines: Object.freeze(lines) };
}

function makeAsabahWeights(
  records: readonly EligibilityRecord[]
): readonly { readonly record: EligibilityRecord; readonly weight: bigint }[] {
  const active = records.filter(
    (record) =>
      record.eligibleCount > 0 &&
      record.capacity !== null &&
      ASABAH_CAPACITIES.has(record.capacity)
  );
  const hasMale = active.some(
    (record) => HEIR_DEFINITIONS[record.heirId].gender === 'male'
  );
  const hasPairedFemale = active.some(
    (record) =>
      HEIR_DEFINITIONS[record.heirId].gender === 'female' &&
      record.capacity === 'ASABAH_BI_GHAYRIHI'
  );
  const applyTwoToOne = hasMale && hasPairedFemale;

  return Object.freeze(
    active.map((record) => ({
      record,
      weight:
        applyTwoToOne && HEIR_DEFINITIONS[record.heirId].gender === 'male'
          ? 2n
          : 1n,
    }))
  );
}

function isIntegerRational(value: Rational): boolean {
  return value.denominator === 1n;
}

function addAsabahShare(
  lines: MutableDistribution[],
  item: { readonly record: EligibilityRecord; readonly weight: bigint },
  fraction: Rational
): void {
  const existing = lines.find(
    (line) =>
      line.record.heirId === item.record.heirId &&
      line.record.depth === item.record.depth
  );
  if (existing) {
    existing.fraction = add(existing.fraction, fraction);
    return;
  }
  lines.push({
    record: item.record,
    capacity: item.record.capacity!,
    fraction,
  });
}

export function calculateCandidateShares(
  input: CandidateCalculationInput
): CandidateCalculationOutcome {
  if (
    input.netEstateMinorUnits.numerator < 0n ||
    input.netEstateMinorUnits.denominator <= 0n
  ) {
    return blocked('Candidate calculation requires a non-negative Rational estate.');
  }
  if (
    !Number.isInteger(input.unimpededSiblingCount) ||
    input.unimpededSiblingCount < 0
  ) {
    return blocked('Candidate sibling count must be a non-negative integer.');
  }

  const records = input.eligibilityRecords;
  const eligible = records.filter(
    (record) => record.eligibleCount > 0 && record.capacity !== null
  );
  if (eligible.length === 0) {
    return blocked('No eligible candidate claimant is available for allocation.');
  }

  const dhawuRecords = eligible.filter(
    (record) => HEIR_DEFINITIONS[record.heirId].category === 'DHAWU_AL_ARHAM'
  );
  if (dhawuRecords.length > 0) {
    const soleDhawu = dhawuRecords[0]!;
    if (
      dhawuRecords.length > 1 ||
      soleDhawu.eligibleCount !== 1 ||
      soleDhawu.depth !== 2 ||
      soleDhawu.capacity !== 'DHAWU_AL_ARHAM'
    ) {
      return blocked(
        'Multi-claimant, multi-branch, or deeper Dhawu al-Arham allocation requires explicit gender and lineage resolution.'
      );
    }
  }

  for (const record of eligible) {
    if (HEIR_DEFINITIONS[record.heirId].category === 'SUBSIDIARY') {
      return blocked(
        'Subsidiary Tier 7–9 claimant allocation is unresolved and must be safeguarded.'
      );
    }
    if (
      (record.heirId === 'maternal_grandmother' ||
        record.heirId === 'paternal_grandmother') &&
      record.depth !== undefined &&
      record.depth !== 2
    ) {
      return blocked(
        'Higher-degree grandmother shares require queued research.'
      );
    }
    if (
      record.heirId === 'paternal_grandfather' &&
      record.depth !== undefined &&
      record.depth !== 2
    ) {
      return blocked(
        'Only the immediate true paternal grandfather degree is supported; higher degrees require Phase 1 module 11.'
      );
    }
    if (record.heirId === 'sons_daughter' && record.depth !== 2) {
      return blocked(
        'Only the documented immediate son’s-daughter degree is supported; other degrees require Phase 1 module 11.'
      );
    }
  }

  const activeDepths = new Map<HeirId, Set<number>>();
  for (const record of eligible) {
    if (record.depth !== undefined) {
      const depths = activeDepths.get(record.heirId) ?? new Set<number>();
      depths.add(record.depth);
      activeDepths.set(record.heirId, depths);
    }
  }
  for (const [heirId, depths] of activeDepths) {
    if (depths.size > 1) {
      return blocked(
        `Multiple eligible ${heirId} degrees require a reviewed depth rule.`
      );
    }
  }

  const fixedResult = resolveFixedShares(input, eligible);
  if (!fixedResult.ok) {
    return fixedResult;
  }
  const fixedLines = [...fixedResult.lines];
  const asabahWeights = makeAsabahWeights(eligible);
  const dhawuLine =
    eligible.find(
      (record) => HEIR_DEFINITIONS[record.heirId].category === 'DHAWU_AL_ARHAM'
    ) ?? null;
  const fixedTotal = sumRationals(fixedLines.map((line) => line.fraction));
  const fixedBase =
    fixedLines.length > 0
      ? lcmMany(fixedLines.map((line) => line.fraction.denominator))
      : 0n;

  let aslAlMasalah = fixedBase;
  let adjustedBase = fixedBase;
  let adjustmentType: CandidateCalculationResult['adjustmentType'] = 'EXACT';
  const finalLines: MutableDistribution[] = fixedLines.map((line) => ({
    record: line.record,
    capacity: line.capacity,
    fraction: line.fraction,
  }));
  const faraizRuleIds: FaraizRuleId[] = [];

  if (fixedLines.length > 0) {
    faraizRuleIds.push('FEC-FARD-01');
  }
  if (asabahWeights.length > 0) {
    faraizRuleIds.push('FEC-ASABAH-01');
  }
  if (dhawuLine) {
    faraizRuleIds.push('FEC-DHAWU-01');
  }

  const comparisonToOne = compare(fixedTotal, RATIONAL_ONE);
  if (fixedLines.length === 0) {
    if (asabahWeights.length === 0 && dhawuLine) {
      aslAlMasalah = 1n;
      adjustedBase = 1n;
      adjustmentType = 'EXACT';
      finalLines.push({
        record: dhawuLine,
        capacity: 'DHAWU_AL_ARHAM',
        fraction: RATIONAL_ONE,
      });
    } else {
      if (asabahWeights.length === 0) {
        return blocked('No supported fixed sharer or residuary claimant exists.');
      }
      const totalWeight = asabahWeights.reduce(
        (sum, item) => sum + item.weight * BigInt(item.record.eligibleCount),
        0n
      );
      if (totalWeight <= 0n) {
        return blocked('Pure Asabah case has no positive person weight.');
      }
      aslAlMasalah = totalWeight;
      adjustedBase = totalWeight;
      adjustmentType = 'PURE_ASABAH';
      for (const item of asabahWeights) {
        const groupWeight =
          item.weight * BigInt(item.record.eligibleCount);
        finalLines.push({
          record: item.record,
          capacity: item.record.capacity!,
          fraction: createRational(groupWeight, totalWeight),
        });
      }
    }
  } else if (comparisonToOne > 0) {
    adjustmentType = 'AWL';
    const rawUnits: bigint[] = [];
    for (const line of fixedLines) {
      const units = multiply(line.fraction, createRational(fixedBase));
      if (!isIntegerRational(units)) {
        return blocked('Fixed shares do not reconcile to the proposed base.');
      }
      rawUnits.push(units.numerator);
    }
    const totalUnits = rawUnits.reduce((sum, units) => sum + units, 0n);
    if (totalUnits <= 0n) {
      return blocked('Awl has no positive fixed-share units.');
    }
    adjustedBase = totalUnits;
    for (let index = 0; index < fixedLines.length; index += 1) {
      finalLines[index]!.fraction = createRational(rawUnits[index]!, totalUnits);
    }
    faraizRuleIds.push('FEC-AWL-01');
    for (const item of asabahWeights) {
      addAsabahShare(finalLines, item, RATIONAL_ZERO);
    }
  } else if (comparisonToOne === 0) {
    for (const item of asabahWeights) {
      addAsabahShare(finalLines, item, RATIONAL_ZERO);
    }
  } else if (asabahWeights.length > 0) {
    const totalWeight = asabahWeights.reduce(
      (sum, item) => sum + item.weight * BigInt(item.record.eligibleCount),
      0n
    );
    if (totalWeight <= 0n) {
      return blocked('Asabah residue has no positive person weight.');
    }
    const residue = subtract(RATIONAL_ONE, fixedTotal);
    for (const item of asabahWeights) {
      const groupWeight =
        item.weight * BigInt(item.record.eligibleCount);
      const fraction = multiply(
        residue,
        createRational(groupWeight, totalWeight)
      );
      addAsabahShare(finalLines, item, fraction);
    }
  } else if (dhawuLine) {
    const residue = subtract(RATIONAL_ONE, fixedTotal);
    finalLines.push({
      record: dhawuLine,
      capacity: 'DHAWU_AL_ARHAM',
      fraction: residue,
    });
  } else {
    const spouseLines = finalLines.filter(
      (line) =>
        line.record.heirId === 'husband' || line.record.heirId === 'wife'
    );
    const bloodLines = finalLines.filter(
      (line) =>
        line.record.heirId !== 'husband' && line.record.heirId !== 'wife'
    );
    const soleSpouseRaddLine =
      spouseLines.length === 1 &&
      bloodLines.length === 0 &&
      spouseLines[0]!.capacity === 'FARD_AND_RADD'
        ? spouseLines[0]!
        : null;

    if (soleSpouseRaddLine) {
      soleSpouseRaddLine.fraction = RATIONAL_ONE;
      adjustmentType = 'RADD';
      adjustedBase = 1n;
      faraizRuleIds.push('FEC-RADD-01');
    } else {
      const bloodTotal = sumRationals(bloodLines.map((line) => line.fraction));
      if (bloodLines.length === 0 || compare(bloodTotal, RATIONAL_ZERO) <= 0) {
        return blocked(
          'Radd to a spouse or an unrepresented recipient is unresolved.'
        );
      }

      const surplus = subtract(RATIONAL_ONE, fixedTotal);
      if (spouseLines.length === 0) {
        for (const line of bloodLines) {
          line.fraction = divide(line.fraction, fixedTotal);
        }
      } else {
        for (const line of bloodLines) {
          const returnShare = multiply(surplus, divide(line.fraction, bloodTotal));
          line.fraction = add(line.fraction, returnShare);
        }
      }
      adjustmentType = 'RADD';
      adjustedBase = lcmMany(finalLines.map((line) => line.fraction.denominator));
      faraizRuleIds.push('FEC-RADD-01');
    }
  }

  if (isUmariyyatayn(eligible, input.unimpededSiblingCount)) {
    faraizRuleIds.push('FEC-UMAR-01');
  }
  if (isMushtarakah(eligible)) {
    faraizRuleIds.push('FEC-MUSHT-01');
  }

  const finalFractionTotal = sumRationals(
    finalLines.map((line) => line.fraction)
  );
  if (compare(finalFractionTotal, RATIONAL_ONE) !== 0) {
    return blocked(
      'Candidate share fractions do not conserve exactly to the estate.'
    );
  }

  const perPersonFractions = finalLines.map((line) =>
    divide(line.fraction, createRational(BigInt(line.record.eligibleCount)))
  );
  const tashihBase = lcmMany([
    adjustedBase,
    ...perPersonFractions.map((fraction) => fraction.denominator),
  ]);
  if (tashihBase % adjustedBase !== 0n) {
    return blocked(
      'Person-level shares do not yield an integer Tashih multiplier.'
    );
  }
  const juzAlSahm = tashihBase / adjustedBase;
  if (juzAlSahm > 1n) {
    faraizRuleIds.push('FEC-TASHIH-01');
  }

  const originalIndex = new Map<EligibilityRecord, number>();
  input.eligibilityRecords.forEach((record, index) => {
    originalIndex.set(record, index);
  });
  finalLines.sort(
    (left, right) =>
      (originalIndex.get(left.record) ?? Number.MAX_SAFE_INTEGER) -
      (originalIndex.get(right.record) ?? Number.MAX_SAFE_INTEGER)
  );

  const distributions: ExactHeirDistributionLine[] = [];
  for (const line of finalLines) {
    const perPersonFraction = divide(
      line.fraction,
      createRational(BigInt(line.record.eligibleCount))
    );
    const perPersonSahmFraction = multiply(
      perPersonFraction,
      createRational(tashihBase)
    );
    const groupSihamFraction = multiply(
      line.fraction,
      createRational(tashihBase)
    );
    if (
      !isIntegerRational(perPersonSahmFraction) ||
      !isIntegerRational(groupSihamFraction)
    ) {
      return blocked('Tashih did not produce integer Siham.');
    }

    const groupAmountMinorUnits = multiply(
      input.netEstateMinorUnits,
      line.fraction
    );
    const perPersonAmountMinorUnits = multiply(
      input.netEstateMinorUnits,
      perPersonFraction
    );
    const distributionBase = {
      heirId: line.record.heirId,
      count: line.record.eligibleCount,
      capacity: line.capacity,
      groupFraction: line.fraction,
      perPersonFraction,
      groupSiham: groupSihamFraction.numerator,
      perPersonSahm: perPersonSahmFraction.numerator,
      groupAmountMinorUnits,
      perPersonAmountMinorUnits,
      ruleIds: line.record.ruleIds,
    };
    distributions.push(
      line.record.depth === undefined
        ? Object.freeze(distributionBase)
        : Object.freeze({ ...distributionBase, depth: line.record.depth })
    );
  }

  if (
    compare(fixedTotal, RATIONAL_ONE) < 0 &&
    asabahWeights.length === 0 &&
    !dhawuLine
  ) {
    const bloodRules = finalLines
      .filter(
        (line) =>
          line.record.heirId !== 'husband' && line.record.heirId !== 'wife'
      )
      .map((line) => line.record);
    if (bloodRules.length > 0) {
      faraizRuleIds.push('FEC-RADD-01');
    }
  }
  faraizRuleIds.push('FEC-MONEY-01', 'FEC-TRACE-01');

  const usedFaraizRuleIds = uniqueFaraizRules(faraizRuleIds);
  const triggeredRuleIds = uniqueRules(
    finalLines.map((line) => line.record)
  );
  const trace: FaraizCalculationStepTrace[] = [
    Object.freeze({
      stepNumber: 1,
      title: 'Use eligibility results',
      detail:
        'Candidate calculation consumes only claimants and capacities already marked eligible; it does not recalculate impediments or Hijab.',
      ruleIds: triggeredRuleIds,
      faraizRuleIds: Object.freeze(['FEC-INPUT-01'] as const),
      ruleEvidence: Object.freeze([
        createFaraizRuleEvidence('FEC-INPUT-01'),
      ]),
    }),
    Object.freeze({
      stepNumber: 2,
      title: 'Resolve candidate shares',
      detail: `Candidate fractions conserve exactly to 1/1 using ${adjustmentType} allocation.`,
      ruleIds: triggeredRuleIds,
      faraizRuleIds: usedFaraizRuleIds,
      ruleEvidence: Object.freeze(
        usedFaraizRuleIds.map(createFaraizRuleEvidence)
      ),
    }),
  ];
  const normalizationRuleIds: FaraizRuleId[] = [];
  if (juzAlSahm > 1n) {
    normalizationRuleIds.push('FEC-TASHIH-01');
  }
  normalizationRuleIds.push('FEC-MONEY-01');
  trace.push(
    Object.freeze({
      stepNumber: 3,
      title: 'Normalize Siham and exact amounts',
      detail: `Tashih multiplier ${juzAlSahm}; corrected base ${tashihBase}; monetary entitlements remain Rational.`,
      ruleIds: triggeredRuleIds,
      faraizRuleIds: Object.freeze(normalizationRuleIds),
      ruleEvidence: Object.freeze([
        ...(juzAlSahm > 1n
          ? [createFaraizRuleEvidence('FEC-TASHIH-01')]
          : []),
        createFaraizRuleEvidence('FEC-MONEY-01'),
      ]),
    })
  );

  return {
    ok: true,
    result: Object.freeze({
      aslAlMasalah,
      adjustmentType,
      adjustedBase,
      juzAlSahm,
      tashihBase,
      distributions: Object.freeze(distributions),
      triggeredRuleIds,
      faraizRuleIds: usedFaraizRuleIds,
      trace: Object.freeze(trace),
    }),
  };
}
