import type {
  ClassicalTier,
  DeceasedGender,
  EligibilityRecord,
  EligibilityReport,
  EligibilityStatus,
  HeirCategory,
  HeirId,
  HeirImpedimentFlags,
  HeirInputEntry,
  SpecialCaseFlags,
} from '@/domain';

export const DEFAULT_SPECIAL_CASE_FLAGS: SpecialCaseFlags = Object.freeze({
  unbornFetusHaml: false,
  missingPersonMafqud: false,
  ambiguousSexKhuntha: false,
  deathbedDivorceTalaqAlFarar: false,
  simultaneousDeathsGharqaHadma: false,
  chainedDeathsMunasakhah: false,
  homicideBoundaryDispute: false,
  waqfUniversalBequest: false,
});

export type EligibilityValidationErrorCode =
  | 'INVALID_DECEASED_GENDER'
  | 'INVALID_HEIRS_ARRAY'
  | 'UNKNOWN_HEIR_ID'
  | 'INCOMPATIBLE_SPOUSE_FOR_DECEASED_GENDER'
  | 'NON_INTEGER_COUNT'
  | 'NEGATIVE_COUNT'
  | 'COUNT_EXCEEDS_MAX'
  | 'UNSUPPORTED_DEPTH_FOR_HEIR'
  | 'INVALID_GENERATIONAL_DEPTH'
  | 'DUPLICATE_HEIR_ENTRY'
  | 'DUPLICATE_HEIR_DEPTH_ENTRY'
  | 'INVALID_IMPEDIMENT_COUNT'
  | 'IMPEDIMENTS_EXCEED_HEIR_COUNT';

export interface EligibilityValidationError {
  readonly code: EligibilityValidationErrorCode;
  readonly path: string;
  readonly heirId?: HeirId;
  readonly message: string;
}

/** Domain validation error thrown when eligibility inputs violate Hanafi or structural constraints. */
export class EligibilityEngineError extends Error {
  readonly code = 'INVALID_ELIGIBILITY_INPUT' as const;
  readonly errors: readonly EligibilityValidationError[];

  constructor(errors: readonly EligibilityValidationError[]) {
    const summary =
      errors.length === 1
        ? errors[0]!.message
        : `Invalid eligibility input (${errors.length} validation errors).`;
    super(summary);
    this.name = 'EligibilityEngineError';
    this.errors = Object.freeze([...errors]);
  }
}

export type EligibilityEvaluationOutcome =
  | {
      readonly ok: true;
      readonly report: EligibilityReport;
    }
  | {
      readonly ok: false;
      readonly errors: readonly EligibilityValidationError[];
    };

export interface EligibilityTreeNode {
  readonly heirId: HeirId;
  readonly depth?: number;
  readonly englishName: string;
  readonly arabicName: string;
  readonly transliteration: string;
  readonly primaryTier: ClassicalTier;
  readonly category: HeirCategory;
  readonly count: number;
  readonly isSelected: boolean;
  readonly isEligible: boolean;
  readonly status: EligibilityStatus | 'UNSELECTED';
  readonly record: EligibilityRecord | null;
}

export interface RelativeMutationInput {
  readonly heirId: HeirId;
  readonly count: number;
  readonly depth?: number;
  readonly impediments?: HeirImpedimentFlags;
}

export interface DynamicEligibilitySnapshot {
  readonly deceasedGender: DeceasedGender;
  readonly entries: readonly HeirInputEntry[];
  readonly specialCases: SpecialCaseFlags;
  readonly report: EligibilityReport;
  readonly familyTreeNodes: readonly EligibilityTreeNode[];
}

export interface EligibilityEngine {
  validate(
    deceasedGender: DeceasedGender,
    heirs: readonly HeirInputEntry[],
    specialCases?: SpecialCaseFlags
  ): readonly EligibilityValidationError[];
  evaluate(
    deceasedGender: DeceasedGender,
    heirs: readonly HeirInputEntry[],
    specialCases?: SpecialCaseFlags
  ): EligibilityReport;
  tryEvaluate(
    deceasedGender: DeceasedGender,
    heirs: readonly HeirInputEntry[],
    specialCases?: SpecialCaseFlags
  ): EligibilityEvaluationOutcome;
}
