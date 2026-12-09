import type { DeceasedGender, HeirInputEntry } from '@/domain';
import { DEFAULT_SPECIAL_CASE_FLAGS } from '@/modules/eligibility-engine';
import {
  DEFAULT_ESTATE_FORM_STATE,
  type EstateFormState,
} from '@/components/workflow/estate-form-state';
import { DEFAULT_SPECIAL_CIRCUMSTANCE_DETAILS } from '@/components/workflow/special-circumstance-types';
import {
  DEFAULT_RELATIONSHIP_PATH_COUNTS,
  createWorkflowDraft,
  type WorkflowDraft,
} from '@/components/workflow/workflow-draft';

export interface SampleCaseDefinition {
  readonly id: string;
  readonly numeral: string;
  readonly title: string;
  readonly arabicTitle: string;
  readonly concept: string;
  readonly summary: string;
  readonly highlights: readonly string[];
  readonly deceasedGender: DeceasedGender;
  readonly estateLabel: string;
  readonly heirs: readonly HeirInputEntry[];
  readonly estateForm: EstateFormState;
}

export const SAMPLE_CASES: readonly SampleCaseDefinition[] = [
  {
    id: 'nuclear-family',
    numeral: '01',
    title: 'Nuclear Family with Funeral & Debt Deductions',
    arabicTitle: 'الأسرة المباشرة',
    concept: 'Fard + Asabah (2:1)',
    summary:
      'A husband passes away leaving a wife, two sons, and one daughter. Funeral costs and an outstanding loan are settled before dividing the net estate.',
    highlights: [
      'Wife receives 1/8 (prescribed share with descendants)',
      'Two sons and one daughter share the remaining 7/8 as Asabah in a 2:1 ratio',
      'Demonstrates exact Tashih without floating-point rounding',
    ],
    deceasedGender: 'male',
    estateLabel: 'Sample Case 01 · Nuclear Family',
    heirs: [
      { heirId: 'wife', count: 1 },
      { heirId: 'son', count: 2 },
      { heirId: 'daughter', count: 1 },
    ],
    estateForm: {
      ...DEFAULT_ESTATE_FORM_STATE,
      currency: 'USD',
      assets: [
        {
          id: 'sample-01-asset-1',
          label: 'Savings & Liquid Accounts',
          category: 'PROPRIETARY_MAL',
          grossValue: '240000.00',
          isJointlyOwned: false,
          ownershipNumerator: '1',
          ownershipDenominator: '1',
        },
      ],
      funeralExpenses: '4000.00',
      debts: [
        {
          id: 'sample-01-debt-1',
          creditorLabel: 'Personal Loan',
          category: 'HUMAN_DEBT',
          amount: '16000.00',
        },
      ],
    },
  },
  {
    id: 'father-and-daughter',
    numeral: '02',
    title: 'Wife, Parents & One Daughter',
    arabicTitle: 'الفرض والتعصيب معًا',
    concept: 'Combined Fard & Asabah',
    summary:
      'A deceased man leaves a wife, mother, father, and one daughter. The father inherits both his fixed 1/6 share and the residual balance after fixed shares.',
    highlights: [
      'Wife receives 1/8, Mother receives 1/6, Daughter receives 1/2',
      'Father takes 1/6 fixed share plus 1/24 residue (= 5/24 total)',
      'Base of 24 distributes cleanly into whole integer Siham',
    ],
    deceasedGender: 'male',
    estateLabel: 'Sample Case 02 · Wife, Parents & Daughter',
    heirs: [
      { heirId: 'wife', count: 1 },
      { heirId: 'mother', count: 1 },
      { heirId: 'father', count: 1 },
      { heirId: 'daughter', count: 1 },
    ],
    estateForm: {
      ...DEFAULT_ESTATE_FORM_STATE,
      currency: 'USD',
      assets: [
        {
          id: 'sample-02-asset-1',
          label: 'Estate Portfolio',
          category: 'PROPRIETARY_MAL',
          grossValue: '240000.00',
          isJointlyOwned: false,
          ownershipNumerator: '1',
          ownershipDenominator: '1',
        },
      ],
    },
  },
  {
    id: 'awl-proportional-reduction',
    numeral: '03',
    title: 'Proportional Reduction (‘Awl)',
    arabicTitle: 'مسألة العول',
    concept: '‘Awl (6 → 8)',
    summary:
      'A deceased woman leaves a husband, mother, and two full sisters. Prescribed fixed shares sum to 8/6, exceeding the whole estate, so the denominator increases from 6 to 8.',
    highlights: [
      'Initial shares: Husband 1/2 (3/6), Mother 1/6 (1/6), 2 Full Sisters 2/3 (4/6)',
      'Denominator increases via ‘Awl from 6 to 8, preserving exact proportionality',
      'Final shares: Husband 3/8, Mother 1/8, Full Sisters 4/8 (2/8 each)',
    ],
    deceasedGender: 'female',
    estateLabel: 'Sample Case 03 · ‘Awl (6 → 8)',
    heirs: [
      { heirId: 'husband', count: 1 },
      { heirId: 'mother', count: 1 },
      { heirId: 'full_sister', count: 2 },
    ],
    estateForm: {
      ...DEFAULT_ESTATE_FORM_STATE,
      currency: 'USD',
      assets: [
        {
          id: 'sample-03-asset-1',
          label: 'Net Cash Estate',
          category: 'PROPRIETARY_MAL',
          grossValue: '160000.00',
          isJointlyOwned: false,
          ownershipNumerator: '1',
          ownershipDenominator: '1',
        },
      ],
    },
  },
  {
    id: 'grandfather-blocks-siblings',
    numeral: '04',
    title: 'True Grandfather Blocking Siblings',
    arabicTitle: 'حجب الإخوة بالجد',
    concept: 'Hijab al-Hirman (Hanafi Mufta-Bihi)',
    summary:
      'A deceased man leaves a wife, true paternal grandfather, one full brother, and one full sister. Under the adopted Hanafi fatwa (Imam Abu Hanifah), the true grandfather stands in place of the father and completely blocks all siblings.',
    highlights: [
      'Wife receives 1/4 (no descendants)',
      'True Paternal Grandfather takes the entire 3/4 residue as Asabah',
      'Full Brother and Full Sister remain visible in the tree as blocked (Mahjub)',
    ],
    deceasedGender: 'male',
    estateLabel: 'Sample Case 04 · Grandfather Blocking Siblings',
    heirs: [
      { heirId: 'wife', count: 1 },
      { heirId: 'paternal_grandfather', count: 1, depth: 2 },
      { heirId: 'full_brother', count: 1 },
      { heirId: 'full_sister', count: 1 },
    ],
    estateForm: {
      ...DEFAULT_ESTATE_FORM_STATE,
      currency: 'USD',
      assets: [
        {
          id: 'sample-04-asset-1',
          label: 'Family Property Value',
          category: 'PROPRIETARY_MAL',
          grossValue: '120000.00',
          isJointlyOwned: false,
          ownershipNumerator: '1',
          ownershipDenominator: '1',
        },
      ],
    },
  },
  {
    id: 'umariyyatayn',
    numeral: '05',
    title: 'Al-‘Umariyyatayn (Husband & Both Parents)',
    arabicTitle: 'العمريتان',
    concept: 'One-Third of the Remainder',
    summary:
      'A deceased woman leaves only her husband, mother, and father. To preserve the 2:1 balance between parents after the spouse’s share, the mother receives 1/3 of the remainder rather than 1/3 of the gross estate.',
    highlights: [
      'Husband receives 1/2 (no descendants)',
      'Mother receives 1/3 of the remaining 1/2 (= 1/6 of the estate)',
      'Father receives the remaining 2/6 (= 1/3 of the estate)',
    ],
    deceasedGender: 'female',
    estateLabel: 'Sample Case 05 · Al-‘Umariyyatayn',
    heirs: [
      { heirId: 'husband', count: 1 },
      { heirId: 'mother', count: 1 },
      { heirId: 'father', count: 1 },
    ],
    estateForm: {
      ...DEFAULT_ESTATE_FORM_STATE,
      currency: 'USD',
      assets: [
        {
          id: 'sample-05-asset-1',
          label: 'Estate Balance',
          category: 'PROPRIETARY_MAL',
          grossValue: '180000.00',
          isJointlyOwned: false,
          ownershipNumerator: '1',
          ownershipDenominator: '1',
        },
      ],
    },
  },
  {
    id: 'al-mushtarakah',
    numeral: '06',
    title: 'Al-Mushtarakah (Exhausted Residue)',
    arabicTitle: 'المسألة المشتركة',
    concept: 'Hanafi Asabah Exhaustion',
    summary:
      'A deceased woman leaves a husband, mother, one uterine brother, one uterine sister, and one full brother. Fixed shares consume 100% of the estate, leaving zero residue for the full brother under Hanafi jurisprudence.',
    highlights: [
      'Husband 1/2, Mother 1/6, Uterine Brother & Sister share 1/3 equally (1/6 each)',
      'Prescribed shares sum to 6/6 = 1, exhausting the estate completely',
      'Full Brother is explicitly recorded with a 0 share (Sahih al-Bukhari 6732)',
    ],
    deceasedGender: 'female',
    estateLabel: 'Sample Case 06 · Al-Mushtarakah',
    heirs: [
      { heirId: 'husband', count: 1 },
      { heirId: 'mother', count: 1 },
      { heirId: 'uterine_brother', count: 1 },
      { heirId: 'uterine_sister', count: 1 },
      { heirId: 'full_brother', count: 1 },
    ],
    estateForm: {
      ...DEFAULT_ESTATE_FORM_STATE,
      currency: 'USD',
      assets: [
        {
          id: 'sample-06-asset-1',
          label: 'Estate Savings',
          category: 'PROPRIETARY_MAL',
          grossValue: '120000.00',
          isJointlyOwned: false,
          ownershipNumerator: '1',
          ownershipDenominator: '1',
        },
      ],
    },
  },
  {
    id: 'rahn-and-wasiyyah',
    numeral: '07',
    title: 'Secured Lien (Rahn) & One-Third Wasiyyah Cap',
    arabicTitle: 'الرهن والوصية بالثلث',
    concept: 'Full 5-Stage Tarikah Waterfall',
    summary:
      'Demonstrates the complete Hanafi pre-distribution sequence: a $300,000 home carrying a $60,000 mortgage (Rahn), funeral costs, personal debt, and a $90,000 charitable bequest automatically capped at one-third without heir consent.',
    highlights: [
      'Rahn ($60,000) attaches directly to the property first',
      'Funeral ($5,000) and debt ($15,000) settle next, leaving $220,000 post-debt',
      '$90,000 non-heir bequest is capped at exactly 1/3 ($73,333.33 1/3) with exact remainder preserved',
    ],
    deceasedGender: 'male',
    estateLabel: 'Sample Case 07 · Rahn & Wasiyyah Cap',
    heirs: [
      { heirId: 'wife', count: 1 },
      { heirId: 'son', count: 1 },
      { heirId: 'daughter', count: 1 },
    ],
    estateForm: {
      ...DEFAULT_ESTATE_FORM_STATE,
      currency: 'USD',
      assets: [
        {
          id: 'sample-07-home',
          label: 'Residential Property',
          category: 'PROPRIETARY_MAL',
          grossValue: '300000.00',
          isJointlyOwned: false,
          ownershipNumerator: '1',
          ownershipDenominator: '1',
        },
      ],
      securedClaims: [
        {
          id: 'sample-07-rahn',
          label: 'Property Mortgage (Rahn)',
          attachedAssetId: 'sample-07-home',
          amount: '60000.00',
        },
      ],
      funeralExpenses: '5000.00',
      debts: [
        {
          id: 'sample-07-debt',
          creditorLabel: 'Medical Balance',
          category: 'HUMAN_DEBT',
          amount: '15000.00',
        },
      ],
      wasiyyah: [
        {
          id: 'sample-07-bequest',
          beneficiaryLabel: 'Community Education Fund (Non-Heir)',
          beneficiaryType: 'NON_HEIR',
          assignmentKind: 'FIXED_MINOR_UNITS',
          amount: '90000.00',
          fractionNumerator: '1',
          fractionDenominator: '3',
        },
      ],
      heirConsent: 'NONE',
    },
  },
];

export function buildSampleWorkflowDraft(
  sample: SampleCaseDefinition
): WorkflowDraft {
  return createWorkflowDraft({
    deceasedGender: sample.deceasedGender,
    estateLabel: sample.estateLabel,
    specialCases: DEFAULT_SPECIAL_CASE_FLAGS,
    specialCircumstanceDetails: DEFAULT_SPECIAL_CIRCUMSTANCE_DETAILS,
    wasiyyah: { hasUniversalWaqfBequest: false },
    heirs: sample.heirs,
    relationshipPaths: DEFAULT_RELATIONSHIP_PATH_COUNTS,
  });
}
