import type {
  DeceasedGender,
  HeirId,
  HeirInputEntry,
  SpecialCaseFlags,
} from '@/domain';

export interface HeirSelectionValidationError {
  readonly heirId?: HeirId;
  readonly code:
    | 'INVALID_SPOUSE_FOR_GENDER'
    | 'COUNT_BELOW_MIN'
    | 'COUNT_ABOVE_MAX'
    | 'NON_INTEGER_COUNT';
  readonly message: string;
}

export interface HeirSelectionPreset {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly deceasedGender: DeceasedGender;
  readonly heirs: readonly HeirInputEntry[];
  readonly expectedCaseTag: string;
}

export interface HeirSelectionValidator {
  validate(
    deceasedGender: DeceasedGender,
    heirs: readonly HeirInputEntry[],
    specialCases: SpecialCaseFlags
  ): readonly HeirSelectionValidationError[];
}
