import type { DeceasedGender, EligibilityStatus, HeirId } from '@/domain';

export type FamilyGenerationRow =
  | 'UPPER_ASCENDANTS'
  | 'PARENTS'
  | 'NUCLEAR_AND_LATERAL'
  | 'DESCENDANTS'
  | 'DISTANT_DESCENDANTS';

export interface FamilyTreeNodeViewModel {
  readonly heirId: HeirId;
  readonly generation: FamilyGenerationRow;
  readonly count: number;
  readonly status: EligibilityStatus | 'UNSELECTED';
  readonly arabicLabel: string;
  readonly englishLabel: string;
  readonly isInteractive: boolean;
}

export interface FamilyTreeState {
  readonly deceasedGender: DeceasedGender;
  readonly nodes: readonly FamilyTreeNodeViewModel[];
  readonly highlightedHeirId: HeirId | null;
}
