import type {
  CalculationStepTrace,
  CurrencyCode,
  EligibilityReport,
  HeirId,
  HeirInputEntry,
  InheritanceCapacity,
  RuleId,
  SafeguardNotice,
  SpecialCaseFlags,
  VerificationStatus,
} from '@/domain';
import type { Rational } from '@/lib/math';

export type FaraizRuleId =
  | 'FEC-INPUT-01'
  | 'FEC-GATE-01'
  | 'FEC-FARD-01'
  | 'FEC-ASABAH-01'
  | 'FEC-DHAWU-01'
  | 'FEC-AWL-01'
  | 'FEC-RADD-01'
  | 'FEC-UMAR-01'
  | 'FEC-MUSHT-01'
  | 'FEC-TASHIH-01'
  | 'FEC-MONEY-01'
  | 'FEC-TRACE-01';

export interface FaraizCalculationInput {
  readonly netEstateMinorUnits: Rational;
  readonly currency: CurrencyCode;
  readonly eligibility: {
    readonly deceasedGender: 'male' | 'female';
    readonly heirs: readonly HeirInputEntry[];
    readonly specialCases: SpecialCaseFlags;
    readonly report: EligibilityReport;
  };
}

export interface FaraizValidationError {
  readonly code:
    | 'INVALID_INPUT'
    | 'INVALID_NET_ESTATE'
    | 'INVALID_CURRENCY'
    | 'INVALID_ELIGIBILITY_CONTEXT'
    | 'ELIGIBILITY_REPORT_MISMATCH';
  readonly path: string;
  readonly message: string;
}

export class FaraizEngineError extends Error {
  readonly code = 'INVALID_FARAIZ_INPUT' as const;
  readonly errors: readonly FaraizValidationError[];

  constructor(errors: readonly FaraizValidationError[]) {
    super(
      errors.length === 1
        ? errors[0]!.message
        : `Invalid Faraiz Engine input (${errors.length} validation errors).`
    );
    this.name = 'FaraizEngineError';
    this.errors = Object.freeze([...errors]);
  }
}

export interface FaraizRuleEvidence {
  readonly faraizRuleId: FaraizRuleId;
  readonly sourceRuleIds: readonly RuleId[];
  readonly sourceReferences: readonly string[];
  readonly verificationStatus: VerificationStatus;
}

export interface FaraizCalculationStepTrace extends CalculationStepTrace {
  readonly faraizRuleIds: readonly FaraizRuleId[];
  readonly ruleEvidence: readonly FaraizRuleEvidence[];
}

export interface ExactHeirDistributionLine {
  readonly heirId: HeirId;
  readonly depth?: number;
  readonly count: number;
  readonly capacity: InheritanceCapacity;
  readonly groupFraction: Rational;
  readonly perPersonFraction: Rational;
  readonly groupSiham: bigint;
  readonly perPersonSahm: bigint;
  readonly groupAmountMinorUnits: Rational;
  readonly perPersonAmountMinorUnits: Rational;
  readonly ruleIds: readonly RuleId[];
}

export type FaraizCalculationResult =
  | {
      readonly status: 'BLOCKED_SAFEGUARD';
      readonly currency: CurrencyCode;
      readonly netEstateMinorUnits: Rational;
      readonly eligibilityReport: EligibilityReport;
      readonly safeguardNotices: readonly SafeguardNotice[];
      readonly distributions: readonly [];
      readonly trace: readonly FaraizCalculationStepTrace[];
    }
  | {
      readonly status: 'ZERO_NET_ESTATE';
      readonly currency: CurrencyCode;
      readonly netEstateMinorUnits: Rational;
      readonly eligibilityReport: EligibilityReport;
      readonly distributions: readonly [];
      readonly trace: readonly FaraizCalculationStepTrace[];
    }
  | {
      readonly status: 'COMPLETED';
      readonly currency: CurrencyCode;
      readonly netEstateMinorUnits: Rational;
      readonly eligibilityReport: EligibilityReport;
      readonly aslAlMasalah: bigint;
      readonly adjustmentType: 'EXACT' | 'AWL' | 'RADD' | 'PURE_ASABAH';
      readonly adjustedBase: bigint;
      readonly juzAlSahm: bigint;
      readonly tashihBase: bigint;
      readonly distributions: readonly ExactHeirDistributionLine[];
      readonly trace: readonly FaraizCalculationStepTrace[];
      readonly triggeredRuleIds: readonly RuleId[];
    };

export type FaraizCalculationOutcome =
  | { readonly ok: true; readonly result: FaraizCalculationResult }
  | { readonly ok: false; readonly errors: readonly FaraizValidationError[] };

export interface FaraizCalculationEngine {
  calculate(input: FaraizCalculationInput): FaraizCalculationResult;
  tryCalculate(input: FaraizCalculationInput): FaraizCalculationOutcome;
}
