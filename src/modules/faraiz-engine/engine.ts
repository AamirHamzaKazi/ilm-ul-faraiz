import {
  HEIR_DEFINITIONS,
  OPEN_QUESTIONS,
  RULE_REGISTRY,
  SUPPORTED_CURRENCIES,
} from '@/domain';
import type {
  CurrencyCode,
  EligibilityRecord,
  EligibilityReport,
  HeirId,
  OpenQuestionId,
  RuleId,
  SafeguardNotice,
} from '@/domain';
import {
  compare,
  createRational,
  gcd,
  isNegative,
  multiply,
  sumRationals,
} from '@/lib/math';
import type { Rational } from '@/lib/math';
import { validateEligibilityInput } from '@/modules/eligibility-engine/validator';
import { calculateCandidateShares } from './candidate-calculator';
import type { CandidateCalculationResult } from './candidate-calculator';
import { createFaraizRuleEvidence } from './evidence';
import {
  FARAIZ_RULE_READINESS,
  getUnsupportedFaraizRules,
} from './readiness';
import { FaraizEngineError } from './types';
import type {
  FaraizCalculationEngine,
  FaraizCalculationInput,
  FaraizCalculationOutcome,
  FaraizCalculationResult,
  FaraizCalculationStepTrace,
  FaraizRuleId,
  FaraizValidationError,
} from './types';

const SPECIAL_CASE_NOTICE_CODES = [
  ['unbornFetusHaml', 'QUEUED_HAML_UNBORN_FETUS'],
  ['missingPersonMafqud', 'QUEUED_MAFQUD_MISSING_PERSON'],
  ['ambiguousSexKhuntha', 'QUEUED_KHUNTHA_AMBIGUOUS_SEX'],
  ['deathbedDivorceTalaqAlFarar', 'QUEUED_TALAQ_AL_FARAR'],
  ['simultaneousDeathsGharqaHadma', 'QUEUED_SIMULTANEOUS_DEATHS'],
  ['chainedDeathsMunasakhah', 'QUEUED_MUNASAKHAH_CHAINED_DEATHS'],
  ['homicideBoundaryDispute', 'QATL-DETAILS-01'],
  ['waqfUniversalBequest', 'WAQF-UNIVERSAL-LEGATEE-01'],
] as const;

const FIXED_CAPACITIES = new Set([
  'FARD',
  'FARD_AND_ASABAH',
  'FARD_AND_RADD',
]);

const ASABAH_CAPACITIES = new Set([
  'ASABAH_BI_NAFSIHI',
  'ASABAH_BI_GHAYRIHI',
  'ASABAH_MAA_AL_GHAYR',
  'FARD_AND_ASABAH',
]);

const EMPTY_DISTRIBUTIONS: readonly [] = Object.freeze([] as const);

const ELIGIBILITY_STATUSES: ReadonlySet<string> = new Set([
  'ELIGIBLE_FARD',
  'ELIGIBLE_ASABAH',
  'ELIGIBLE_DUAL',
  'ELIGIBLE_RADD',
  'ELIGIBLE_DHAWU_AL_ARHAM',
  'MAHJUB_NUQSAN',
  'MAHJUB_HIRMAN',
  'MAHRUM',
  'RESIDUE_EXHAUSTED',
  'SAFEGUARD_BLOCKED',
]);

const INHERITANCE_CAPACITIES: ReadonlySet<string> = new Set([
  'FARD',
  'ASABAH_BI_NAFSIHI',
  'ASABAH_BI_GHAYRIHI',
  'ASABAH_MAA_AL_GHAYR',
  'FARD_AND_ASABAH',
  'FARD_AND_RADD',
  'DHAWU_AL_ARHAM',
]);

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isKnownRuleId(value: string): value is RuleId {
  return Object.prototype.hasOwnProperty.call(RULE_REGISTRY, value);
}

function isKnownHeirId(value: string): value is HeirId {
  return Object.prototype.hasOwnProperty.call(HEIR_DEFINITIONS, value);
}

function isCurrencyCode(value: unknown): value is CurrencyCode {
  return SUPPORTED_CURRENCIES.some((currency) => currency === value);
}

function recordKey(heirId: HeirId, depth?: number): string {
  return `${heirId}:${depth === undefined ? '' : depth}`;
}

function addValidationError(
  errors: FaraizValidationError[],
  code: FaraizValidationError['code'],
  path: string,
  message: string
): void {
  errors.push(Object.freeze({ code, path, message }));
}

function validateRationalEstate(
  value: unknown,
  errors: FaraizValidationError[]
): value is Rational {
  if (!isObjectRecord(value)) {
    addValidationError(
      errors,
      'INVALID_NET_ESTATE',
      'netEstateMinorUnits',
      'Net estate must be a Rational object.'
    );
    return false;
  }
  const { numerator, denominator } = value;
  if (typeof numerator !== 'bigint' || typeof denominator !== 'bigint') {
    addValidationError(
      errors,
      'INVALID_NET_ESTATE',
      'netEstateMinorUnits',
      'Rational numerator and denominator must be BigInt values.'
    );
    return false;
  }
  if (denominator <= 0n || numerator < 0n) {
    addValidationError(
      errors,
      'INVALID_NET_ESTATE',
      'netEstateMinorUnits',
      'Net estate must have a non-negative numerator and positive denominator.'
    );
    return false;
  }
  if (gcd(numerator, denominator) !== 1n) {
    addValidationError(
      errors,
      'INVALID_NET_ESTATE',
      'netEstateMinorUnits',
      'Net estate Rational must be normalized to lowest terms.'
    );
    return false;
  }
  return true;
}

function isEligibilityRecord(value: unknown): value is EligibilityRecord {
  if (!isObjectRecord(value)) {
    return false;
  }
  if (
    typeof value.heirId !== 'string' ||
    !isKnownHeirId(value.heirId) ||
    !Number.isInteger(value.inputCount) ||
    !Number.isInteger(value.unimpededCount) ||
    !Number.isInteger(value.eligibleCount) ||
    !Number.isInteger(value.mahrumCount) ||
    typeof value.isEligible !== 'boolean' ||
    typeof value.status !== 'string' ||
    !ELIGIBILITY_STATUSES.has(value.status) ||
    (value.capacity !== null &&
      (typeof value.capacity !== 'string' ||
        !INHERITANCE_CAPACITIES.has(value.capacity))) ||
    typeof value.arabicTerm !== 'string' ||
    typeof value.reasonEnglish !== 'string' ||
    !Array.isArray(value.blockedOrReducedBy) ||
    !Array.isArray(value.ruleIds) ||
    !Array.isArray(value.sourceReferences) ||
    typeof value.verificationStatus !== 'string'
  ) {
    return false;
  }
  return (
    value.ruleIds.every(
      (ruleId) => typeof ruleId === 'string' && isKnownRuleId(ruleId)
    ) &&
    value.blockedOrReducedBy.every(
      (heirId) => typeof heirId === 'string' && isKnownHeirId(heirId)
    ) &&
    value.sourceReferences.every(
      (reference) => typeof reference === 'string'
    ) &&
    (value.depth === undefined ||
      (typeof value.depth === 'number' && Number.isInteger(value.depth)))
  );
}

function isSafeguardNotice(value: unknown): value is SafeguardNotice {
  return (
    isObjectRecord(value) &&
    typeof value.code === 'string' &&
    typeof value.title === 'string' &&
    typeof value.message === 'string' &&
    typeof value.verificationStatus === 'string' &&
    typeof value.requiresScholarReferral === 'boolean' &&
    (value.sourceReferences === undefined ||
      (Array.isArray(value.sourceReferences) &&
        value.sourceReferences.every(
          (reference) => typeof reference === 'string'
        )))
  );
}

function isEligibilityReport(value: unknown): value is EligibilityReport {
  if (!isObjectRecord(value)) {
    return false;
  }
  const recordArrays = [
    value.records,
    value.eligibleHeirs,
    value.blockedHeirs,
    value.reducedHeirs,
    value.mahrumClaimants,
    value.scholarReviewRecords,
  ];
  return (
    recordArrays.every(
      (records) => Array.isArray(records) && records.every(isEligibilityRecord)
    ) &&
    Array.isArray(value.safeguardNotices) &&
    value.safeguardNotices.every(isSafeguardNotice) &&
    Array.isArray(value.triggeredRuleIds) &&
    value.triggeredRuleIds.every(
      (ruleId) => typeof ruleId === 'string' && isKnownRuleId(ruleId)
    ) &&
    typeof value.hasBlockingSafeguard === 'boolean'
  );
}

function validateReportArrays(
  report: EligibilityReport,
  errors: FaraizValidationError[]
): void {
  const arrays: readonly (keyof EligibilityReport)[] = [
    'eligibleHeirs',
    'blockedHeirs',
    'reducedHeirs',
    'mahrumClaimants',
    'scholarReviewRecords',
  ];
  const expected: Readonly<Record<string, readonly EligibilityRecord[]>> = {
    eligibleHeirs: report.records.filter((record) => record.isEligible),
    blockedHeirs: report.records.filter(
      (record) => record.status === 'MAHJUB_HIRMAN'
    ),
    reducedHeirs: report.records.filter(
      (record) => record.status === 'MAHJUB_NUQSAN'
    ),
    mahrumClaimants: report.records.filter(
      (record) => record.status === 'MAHRUM'
    ),
    scholarReviewRecords: report.records.filter(
      (record) => record.status === 'SAFEGUARD_BLOCKED'
    ),
  };

  for (const arrayName of arrays) {
    const records = report[arrayName];
    if (!Array.isArray(records)) {
      addValidationError(
        errors,
        'INVALID_ELIGIBILITY_CONTEXT',
        `eligibility.report.${arrayName}`,
        `${arrayName} must be an array.`
      );
      continue;
    }
    const expectedRecords = expected[arrayName] ?? [];
    const actualKeys = records.map((record) =>
      recordKey(record.heirId, record.depth)
    );
    const expectedKeys = expectedRecords.map((record) =>
      recordKey(record.heirId, record.depth)
    );
    if (
      actualKeys.length !== expectedKeys.length ||
      actualKeys.some((key, index) => key !== expectedKeys[index])
    ) {
      addValidationError(
        errors,
        'ELIGIBILITY_REPORT_MISMATCH',
        `eligibility.report.${arrayName}`,
        `${arrayName} does not match the corresponding report records.`
      );
    }
  }
}

function validateEligibilityContext(
  contextValue: unknown,
  errors: FaraizValidationError[]
): contextValue is FaraizCalculationInput['eligibility'] {
  const initialErrorCount = errors.length;
  if (!isObjectRecord(contextValue)) {
    addValidationError(
      errors,
      'INVALID_ELIGIBILITY_CONTEXT',
      'eligibility',
      'Eligibility context must be an object.'
    );
    return false;
  }
  const { deceasedGender, heirs, specialCases, report } = contextValue;
  if (deceasedGender !== 'male' && deceasedGender !== 'female') {
    addValidationError(
      errors,
      'INVALID_ELIGIBILITY_CONTEXT',
      'eligibility.deceasedGender',
      'Deceased gender must be male or female.'
    );
  }
  if (!Array.isArray(heirs)) {
    addValidationError(
      errors,
      'INVALID_ELIGIBILITY_CONTEXT',
      'eligibility.heirs',
      'Heir entries must be an array.'
    );
  }
  if (!isObjectRecord(specialCases)) {
    addValidationError(
      errors,
      'INVALID_ELIGIBILITY_CONTEXT',
      'eligibility.specialCases',
      'Special-case flags must be an object.'
    );
  } else {
    const knownFlags = new Set<string>(
      SPECIAL_CASE_NOTICE_CODES.map(([flag]) => flag)
    );
    for (const [flag, enabled] of Object.entries(specialCases)) {
      if (!knownFlags.has(flag) || typeof enabled !== 'boolean') {
        addValidationError(
          errors,
          'INVALID_ELIGIBILITY_CONTEXT',
          `eligibility.specialCases.${flag}`,
          'Special-case flags must be recognized boolean values.'
        );
      }
    }
    for (const [flag] of SPECIAL_CASE_NOTICE_CODES) {
      if (!Object.prototype.hasOwnProperty.call(specialCases, flag)) {
        addValidationError(
          errors,
          'INVALID_ELIGIBILITY_CONTEXT',
          `eligibility.specialCases.${flag}`,
          'Every supported special-case flag must be provided.'
        );
      }
    }
  }
  if (!isEligibilityReport(report)) {
    addValidationError(
      errors,
      'INVALID_ELIGIBILITY_CONTEXT',
      'eligibility.report',
      'Eligibility Report must be an object.'
    );
    return false;
  }
  validateReportArrays(report, errors);
  return errors.length === initialErrorCount;
}

function validateReportMatchesInput(
  input: FaraizCalculationInput,
  errors: FaraizValidationError[]
): void {
  const validationErrors = validateEligibilityInput(
    input.eligibility.deceasedGender,
    input.eligibility.heirs,
    input.eligibility.specialCases
  );
  for (const error of validationErrors) {
    addValidationError(
      errors,
      'INVALID_ELIGIBILITY_CONTEXT',
      `eligibility.${error.path}`,
      error.message
    );
  }

  const expectedEntries = new Map<string, number>();
  for (const entry of input.eligibility.heirs) {
    if (entry.count === 0) {
      continue;
    }
    const definition = HEIR_DEFINITIONS[entry.heirId];
    const depth = definition.supportsDepth ? entry.depth ?? 2 : undefined;
    expectedEntries.set(recordKey(entry.heirId, depth), entry.count);
  }

  const report = input.eligibility.report;
  const seen = new Set<string>();
  for (const record of report.records) {
    const definition = HEIR_DEFINITIONS[record.heirId];
    const depth = definition.supportsDepth ? record.depth ?? 2 : undefined;
    const key = recordKey(record.heirId, depth);
    const expectedCount = expectedEntries.get(key);
    if (expectedCount === undefined || seen.has(key)) {
      addValidationError(
        errors,
        'ELIGIBILITY_REPORT_MISMATCH',
        'eligibility.report.records',
        `Eligibility record ${key} is missing from, duplicated in, or inconsistent with the input heirs.`
      );
      continue;
    }
    seen.add(key);
    if (
      record.inputCount !== expectedCount ||
      !Number.isInteger(record.eligibleCount) ||
      record.eligibleCount < 0 ||
      record.eligibleCount > expectedCount ||
      !Number.isInteger(record.unimpededCount) ||
      record.unimpededCount < 0 ||
      record.unimpededCount > expectedCount ||
      record.isEligible !== (record.eligibleCount > 0) ||
      (record.eligibleCount > 0 && record.capacity === null) ||
      record.ruleIds.some((ruleId) => !isKnownRuleId(ruleId))
    ) {
      addValidationError(
        errors,
        'ELIGIBILITY_REPORT_MISMATCH',
        `eligibility.report.records.${key}`,
        `Eligibility record ${key} contains inconsistent counts, capacity, or rule identifiers.`
      );
    }
  }
  if (seen.size !== expectedEntries.size) {
    addValidationError(
      errors,
      'ELIGIBILITY_REPORT_MISMATCH',
      'eligibility.report.records',
      'Eligibility Report does not contain exactly one record for each nonzero heir input.'
    );
  }

  const noticeCodes = new Set(
    report.safeguardNotices.map((notice) => notice.code)
  );
  for (const [flag, code] of SPECIAL_CASE_NOTICE_CODES) {
    if (input.eligibility.specialCases[flag] && !noticeCodes.has(code)) {
      addValidationError(
        errors,
        'ELIGIBILITY_REPORT_MISMATCH',
        `eligibility.specialCases.${flag}`,
        'An enabled special-case flag is not represented by its Eligibility Report safeguard.'
      );
    }
  }

  const hasBlockingNotice = report.safeguardNotices.some(
    (notice) => notice.requiresScholarReferral
  );
  if (report.hasBlockingSafeguard !== hasBlockingNotice) {
    addValidationError(
      errors,
      'ELIGIBILITY_REPORT_MISMATCH',
      'eligibility.report.hasBlockingSafeguard',
      'Eligibility Report blocking flag does not match its safeguard notices.'
    );
  }
  validateReportArrays(report, errors);
}

function validateInput(inputValue: unknown): readonly FaraizValidationError[] {
  const errors: FaraizValidationError[] = [];
  if (!isObjectRecord(inputValue)) {
    return Object.freeze([
      Object.freeze({
        code: 'INVALID_INPUT',
        path: '',
        message: 'Faraiz Engine input must be an object.',
      }),
    ]);
  }

  const netEstateMinorUnits = inputValue.netEstateMinorUnits;
  const netEstateIsValid = validateRationalEstate(netEstateMinorUnits, errors);
  const currency = inputValue.currency;
  const currencyIsValid = isCurrencyCode(currency);
  if (!currencyIsValid) {
    addValidationError(
      errors,
      'INVALID_CURRENCY',
      'currency',
      `Unsupported currency "${String(inputValue.currency)}".`
    );
  }
  const eligibilityValue = inputValue.eligibility;
  const eligibilityIsValid = validateEligibilityContext(
    eligibilityValue,
    errors
  );

  if (
    errors.length === 0 &&
    netEstateIsValid &&
    currencyIsValid &&
    eligibilityIsValid
  ) {
    const validatedInput: FaraizCalculationInput = {
      netEstateMinorUnits,
      currency,
      eligibility: eligibilityValue,
    };
    validateReportMatchesInput(validatedInput, errors);
  }
  return Object.freeze(errors);
}

function createOpenQuestionNotice(
  id: OpenQuestionId
): SafeguardNotice {
  const question = OPEN_QUESTIONS[id];
  return Object.freeze({
    code: id,
    title: `Unresolved research rule (${id})`,
    message: `${question.summary} (See ${question.phase1Reference}.)`,
    verificationStatus: question.status,
    requiresScholarReferral: true,
    sourceReferences:
      question.sourceReferences ?? Object.freeze([question.phase1Reference]),
  });
}

function collectUnsupportedNotices(
  report: EligibilityReport
): readonly SafeguardNotice[] {
  const notices = [...report.safeguardNotices];
  const active = report.records.filter((record) => record.eligibleCount > 0);

  const activeDhawuRecords = active.filter(
    (record) => HEIR_DEFINITIONS[record.heirId].category === 'DHAWU_AL_ARHAM'
  );
  for (const record of active) {
    const definition = HEIR_DEFINITIONS[record.heirId];
    if (definition.category === 'DHAWU_AL_ARHAM') {
      if (
        activeDhawuRecords.length > 1 ||
        record.eligibleCount !== 1 ||
        record.depth !== 2 ||
        record.capacity !== 'DHAWU_AL_ARHAM'
      ) {
        notices.push(createOpenQuestionNotice('DHAWU-ARHAM-01'));
      }
    } else if (definition.category === 'SUBSIDIARY') {
      notices.push(createOpenQuestionNotice('RADD-SPOUSE-TIERS-01'));
      if (record.heirId === 'universal_legatee') {
        notices.push(createOpenQuestionNotice('WAQF-UNIVERSAL-LEGATEE-01'));
      }
    }

    for (const ruleId of record.ruleIds) {
      const rule = RULE_REGISTRY[ruleId];
      if (rule.safeguardPolicy === 'BLOCK_AND_REFER_SCHOLAR') {
        for (const questionId of rule.openQuestionIds) {
          notices.push(createOpenQuestionNotice(questionId));
        }
      }
    }
  }

  const hasSpouse = active.some(
    (record) => record.heirId === 'husband' || record.heirId === 'wife'
  );
  const hasBloodPrimary = active.some(
    (record) =>
      record.heirId !== 'husband' &&
      record.heirId !== 'wife' &&
      HEIR_DEFINITIONS[record.heirId].category !== 'DHAWU_AL_ARHAM' &&
      HEIR_DEFINITIONS[record.heirId].category !== 'SUBSIDIARY'
  );
  const isPureSoleSpouseRadd =
    active.length === 1 &&
    hasSpouse &&
    active[0]!.capacity === 'FARD_AND_RADD';
  const hasActiveSubsidiary = active.some(
    (record) => HEIR_DEFINITIONS[record.heirId].category === 'SUBSIDIARY'
  );
  if (
    hasSpouse &&
    !hasBloodPrimary &&
    (hasActiveSubsidiary || (activeDhawuRecords.length === 0 && !isPureSoleSpouseRadd))
  ) {
    notices.push(createOpenQuestionNotice('RADD-SPOUSE-TIERS-01'));
  }

  const byCode = new Map<SafeguardNotice['code'], SafeguardNotice>();
  for (const notice of notices) {
    byCode.set(notice.code, notice);
  }
  return Object.freeze([...byCode.values()]);
}

function createFaraizTrace(
  title: string,
  detail: string,
  ruleIds: readonly RuleId[],
  faraizRuleIds: readonly FaraizRuleId[]
): FaraizCalculationStepTrace {
  return Object.freeze({
    stepNumber: 1,
    title,
    detail,
    ruleIds: Object.freeze([...ruleIds]),
    faraizRuleIds: Object.freeze([...faraizRuleIds]),
    ruleEvidence: Object.freeze(faraizRuleIds.map(createFaraizRuleEvidence)),
  });
}

function createBlockingResult(
  input: FaraizCalculationInput,
  notices: readonly SafeguardNotice[],
  detail: string,
  faraizRuleIds: readonly FaraizRuleId[]
): FaraizCalculationResult {
  const ruleIds = input.eligibility.report.triggeredRuleIds;
  return Object.freeze({
    status: 'BLOCKED_SAFEGUARD',
    currency: input.currency,
    netEstateMinorUnits: input.netEstateMinorUnits,
    eligibilityReport: input.eligibility.report,
    safeguardNotices: Object.freeze([...notices]),
    distributions: EMPTY_DISTRIBUTIONS,
    trace: Object.freeze([
      createFaraizTrace(
        'Safeguard gate blocked share calculation',
        detail,
        ruleIds,
        ['FEC-GATE-01', ...faraizRuleIds]
      ),
    ]),
  });
}

function createUnsupportedScenarioNotice(
  message: string,
  ruleIds: readonly FaraizRuleId[]
): SafeguardNotice {
  const sourceReferences = [
    ...new Set([
      ...ruleIds.flatMap(
        (ruleId) =>
          FARAIZ_RULE_READINESS[ruleId]?.sourceReferences ?? []
      ),
      'docs/phase-1/17-open-questions-and-verification.md',
    ]),
  ];
  return Object.freeze({
    code: 'UNSUPPORTED_FARAIZ_SCENARIO',
    title: 'This inheritance case is not supported',
    message,
    verificationStatus: 'UNVERIFIED',
    requiresScholarReferral: true,
    sourceReferences: Object.freeze(sourceReferences),
  });
}

function createInvariantFailureNotice(message: string): SafeguardNotice {
  return Object.freeze({
    code: 'FARAIZ_INVARIANT_FAILURE',
    title: 'Calculation safety check failed',
    message,
    verificationStatus: 'UNVERIFIED',
    requiresScholarReferral: false,
    sourceReferences: Object.freeze([
      'src/modules/faraiz-engine/engine.ts',
      'src/modules/faraiz-engine/candidate-calculator.ts',
    ]),
  });
}

function requiredRulesForEligibility(
  records: readonly EligibilityRecord[]
): readonly FaraizRuleId[] {
  const active = records.filter((record) => record.eligibleCount > 0);
  const hasFixed = active.some(
    (record) => record.capacity !== null && FIXED_CAPACITIES.has(record.capacity)
  );
  const hasAsabah = active.some(
    (record) => record.capacity !== null && ASABAH_CAPACITIES.has(record.capacity)
  );
  const hasDhawu = active.some(
    (record) => record.capacity === 'DHAWU_AL_ARHAM'
  );
  const required: FaraizRuleId[] = [];
  if (hasFixed) {
    required.push('FEC-FARD-01');
  }
  if (hasAsabah) {
    required.push('FEC-ASABAH-01');
  }
  if (hasDhawu) {
    required.push('FEC-DHAWU-01');
  }
  return Object.freeze(required);
}

function createZeroEstateResult(
  input: FaraizCalculationInput
): FaraizCalculationResult {
  return Object.freeze({
    status: 'ZERO_NET_ESTATE',
    currency: input.currency,
    netEstateMinorUnits: input.netEstateMinorUnits,
    eligibilityReport: input.eligibility.report,
    distributions: EMPTY_DISTRIBUTIONS,
    trace: Object.freeze([
      createFaraizTrace(
        'Zero distributable estate',
        'The exact net distributable estate is zero; no share calculation was run.',
        input.eligibility.report.triggeredRuleIds,
        ['FEC-INPUT-01', 'FEC-TRACE-01']
      ),
    ]),
  });
}

function validateCandidateConservation(
  input: FaraizCalculationInput,
  candidate: CandidateCalculationResult
): boolean {
  const lines = candidate.distributions;
  if (lines.length === 0) {
    return false;
  }
  const shareTotal = sumRationals(lines.map((line) => line.groupFraction));
  const amountTotal = sumRationals(
    lines.map((line) => line.groupAmountMinorUnits)
  );
  if (
    compare(shareTotal, createRational(1n)) !== 0 ||
    compare(amountTotal, input.netEstateMinorUnits) !== 0
  ) {
    return false;
  }
  const keys = new Set<string>();
  for (const line of lines) {
    const key = recordKey(line.heirId, line.depth);
    if (
      keys.has(key) ||
      isNegative(line.groupFraction) ||
      compare(
        multiply(line.perPersonFraction, createRational(BigInt(line.count))),
        line.groupFraction
      ) !== 0
    ) {
      return false;
    }
    keys.add(key);
  }
  return true;
}

function createFaraizEngine(): FaraizCalculationEngine {
  const calculate = (
    input: FaraizCalculationInput
  ): FaraizCalculationResult => {
    const errors = validateInput(input);
    if (errors.length > 0) {
      throw new FaraizEngineError(errors);
    }

    const report = input.eligibility.report;
    const notices = collectUnsupportedNotices(report);
    if (notices.some((notice) => notice.requiresScholarReferral)) {
      return createBlockingResult(
        input,
        notices,
        'One or more unresolved, case-specific safeguards block distribution. No shares were calculated.',
        []
      );
    }

    if (input.netEstateMinorUnits.numerator === 0n) {
      return createZeroEstateResult(input);
    }

    const requiredRules = requiredRulesForEligibility(report.records);
    if (requiredRules.length === 0) {
      const noEligibleNotice = createUnsupportedScenarioNotice(
        'The Eligibility Report has no supported eligible sharer or residuary claimant. No shares were calculated.',
        ['FEC-GATE-01']
      );
      return createBlockingResult(
        input,
        [...notices, noEligibleNotice],
        'The report contains no supported eligible sharer or residuary claimant.',
        []
      );
    }

    const unsupportedBaseRules = getUnsupportedFaraizRules(requiredRules);
    if (unsupportedBaseRules.length > 0) {
      const unsupportedNotice = createUnsupportedScenarioNotice(
        `This case requires unsupported rule(s): ${unsupportedBaseRules.join(', ')}. No shares were calculated.`,
        unsupportedBaseRules
      );
      return createBlockingResult(
        input,
        [...notices, unsupportedNotice],
        'The base share or residuary rule required by this case is not supported.',
        unsupportedBaseRules
      );
    }

    const siblingIds = new Set<HeirId>([
      'full_brother',
      'full_sister',
      'consanguine_brother',
      'consanguine_sister',
      'uterine_brother',
      'uterine_sister',
    ]);
    const unimpededSiblingCount = report.records.reduce(
      (sum, record) =>
        sum +
        (siblingIds.has(record.heirId) ? record.unimpededCount : 0),
      0
    );
    const candidate = calculateCandidateShares({
      currency: input.currency,
      netEstateMinorUnits: input.netEstateMinorUnits,
      eligibilityRecords: report.records,
      unimpededSiblingCount,
    });

    if (!candidate.ok) {
      const candidateNotice = createUnsupportedScenarioNotice(
        `No shares were calculated. ${candidate.reason}`,
        requiredRules
      );
      return createBlockingResult(
        input,
        [...notices, candidateNotice],
        `Unsupported candidate scenario: ${candidate.reason}`,
        requiredRules
      );
    }

    const unsupportedCandidateRules = getUnsupportedFaraizRules(
      candidate.result.faraizRuleIds
    );
    if (unsupportedCandidateRules.length > 0) {
      const unsupportedNotice = createUnsupportedScenarioNotice(
        `This case requires unsupported rule(s): ${unsupportedCandidateRules.join(', ')}. No shares were calculated.`,
        unsupportedCandidateRules
      );
      return createBlockingResult(
        input,
        [...notices, unsupportedNotice],
        'A rule required by this case is not supported.',
        unsupportedCandidateRules
      );
    }

    const eligibleActive = report.records.filter(
      (record) => record.eligibleCount > 0
    );
    const hasSurvivingSpouse = eligibleActive.some(
      (record) => record.heirId === 'husband' || record.heirId === 'wife'
    );
    const hasEligibleBloodNonSpouse = eligibleActive.some(
      (record) =>
        record.heirId !== 'husband' &&
        record.heirId !== 'wife' &&
        HEIR_DEFINITIONS[record.heirId].category !== 'DHAWU_AL_ARHAM' &&
        HEIR_DEFINITIONS[record.heirId].category !== 'SUBSIDIARY'
    );
    if (
      candidate.result.adjustmentType === 'RADD' &&
      hasSurvivingSpouse &&
      hasEligibleBloodNonSpouse
    ) {
      const spouseRaddNotice = createOpenQuestionNotice(
        'RADD-SPOUSE-EXAMPLE-01'
      );
      return createBlockingResult(
        input,
        [...notices, spouseRaddNotice],
        'Radd with a surviving spouse is blocked because the Phase 1 wife-and-daughter example conflicts with the documented descendant-conditioned spouse share.',
        candidate.result.faraizRuleIds
      );
    }

    if (!validateCandidateConservation(input, candidate.result)) {
      const invariantNotice = createInvariantFailureNotice(
        'Exact share or amount conservation, or distribution uniqueness, failed. No shares were returned.'
      );
      return createBlockingResult(
        input,
        [...notices, invariantNotice],
        'Calculation failed an exact conservation or uniqueness invariant.',
        requiredRules
      );
    }

    const triggeredRuleIds = Object.freeze([
      ...new Set([
        ...report.triggeredRuleIds,
        ...candidate.result.triggeredRuleIds,
      ]),
    ]);
    const trace = Object.freeze(
      candidate.result.trace.map((step) =>
        Object.freeze({
          ...step,
          ruleIds:
            step.stepNumber === 1
              ? report.triggeredRuleIds
              : candidate.result.triggeredRuleIds,
        })
      )
    );

    return Object.freeze({
      status: 'COMPLETED',
      currency: input.currency,
      netEstateMinorUnits: input.netEstateMinorUnits,
      eligibilityReport: report,
      aslAlMasalah: candidate.result.aslAlMasalah,
      adjustmentType: candidate.result.adjustmentType,
      adjustedBase: candidate.result.adjustedBase,
      juzAlSahm: candidate.result.juzAlSahm,
      tashihBase: candidate.result.tashihBase,
      distributions: candidate.result.distributions,
      trace,
      triggeredRuleIds,
    });
  };

  return Object.freeze({
    calculate,
    tryCalculate(input: FaraizCalculationInput): FaraizCalculationOutcome {
      try {
        return Object.freeze({ ok: true, result: calculate(input) });
      } catch (error) {
        if (error instanceof FaraizEngineError) {
          return Object.freeze({
            ok: false,
            errors: error.errors,
          });
        }
        throw error;
      }
    },
  });
}

export function createFaraizCalculationEngine(): FaraizCalculationEngine {
  return createFaraizEngine();
}

export const faraizCalculationEngine: FaraizCalculationEngine =
  Object.freeze(createFaraizEngine());

export function getFaraizRuleReadiness(ruleId: FaraizRuleId) {
  return FARAIZ_RULE_READINESS[ruleId];
}

export { FARAIZ_RULE_READINESS };
