import type {
  OpenQuestionId,
  SafeguardPolicy,
  SchoolScope,
  VerificationStatus,
} from './verification';

/**
 * Centralized Phase 1 Rule Registry (ILF-*).
 * Verification statuses match docs/phase-1/01-06 and 17-19 verbatim.
 */

export type RuleId =
  | 'ILF-FND-001'
  | 'ILF-FND-002'
  | 'ILF-FND-003'
  | 'ILF-QUR-001'
  | 'ILF-QUR-002'
  | 'ILF-QUR-003'
  | 'ILF-QUR-004'
  | 'ILF-HAD-001'
  | 'ILF-HAD-002'
  | 'ILF-HAD-003'
  | 'ILF-HAD-004'
  | 'ILF-HAD-005'
  | 'ILF-HAD-006'
  | 'ILF-HAD-007'
  | 'ILF-HAD-008'
  | 'ILF-HAD-009'
  | 'ILF-HAD-010'
  | 'ILF-HAD-011'
  | 'ILF-HAD-012'
  | 'ILF-TRM-001'
  | 'ILF-TRM-002'
  | 'ILF-TRM-003'
  | 'ILF-TRM-004'
  | 'ILF-TRM-005'
  | 'ILF-TRM-006'
  | 'ILF-TRM-007'
  | 'ILF-TRM-008'
  | 'ILF-TRM-009'
  | 'ILF-TRM-010'
  | 'ILF-TRM-011'
  | 'ILF-CLS-001'
  | 'ILF-CLS-002'
  | 'ILF-CLS-003'
  | 'ILF-CLS-004'
  | 'ILF-CLS-005'
  | 'ILF-CLS-006';

export interface RuleDefinition {
  readonly id: RuleId;
  readonly title: string;
  readonly schoolScope: SchoolScope;
  readonly verificationStatus: VerificationStatus;
  readonly safeguardPolicy: SafeguardPolicy;
  readonly openQuestionIds: readonly OpenQuestionId[];
  readonly phase1Doc: string;
}

const SOURCE_BACKED: VerificationStatus =
  'SOURCE-BACKED (PENDING EDITION/PAGE CITATION & SCHOLARLY REVIEW)';
const PARTIALLY_UNVERIFIED: VerificationStatus =
  'PARTIALLY UNVERIFIED (REQUIRES PRIMARY TEXT & SCHOLARLY REVIEW)';

export const RULE_REGISTRY: Readonly<Record<RuleId, RuleDefinition>> = {
  'ILF-FND-001': {
    id: 'ILF-FND-001',
    title: 'Linguistic and Technical Definition of Ilm-ul-Faraiz',
    schoolScope: 'SHARED_SUNNI',
    verificationStatus: SOURCE_BACKED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['ALL-FOUNDATION-01', 'CLS-EDITIONS-01'],
    phase1Doc: 'docs/phase-1/01-ilm-ul-faraiz-fundamentals.md',
  },
  'ILF-FND-002': {
    id: 'ILF-FND-002',
    title: 'Prophetic Emphasis on Learning and Preserving Ilm-ul-Faraiz',
    schoolScope: 'SHARED_SUNNI',
    verificationStatus: SOURCE_BACKED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['ALL-FOUNDATION-01'],
    phase1Doc: 'docs/phase-1/01-ilm-ul-faraiz-fundamentals.md',
  },
  'ILF-FND-003': {
    id: 'ILF-FND-003',
    title: 'Transition from Pre-Islamic Custom to Quranic Inheritance Law',
    schoolScope: 'HANAFI_SPECIFIC',
    verificationStatus: SOURCE_BACKED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['ALL-FOUNDATION-01', 'CLS-EDITIONS-01'],
    phase1Doc: 'docs/phase-1/01-ilm-ul-faraiz-fundamentals.md',
  },
  'ILF-QUR-001': {
    id: 'ILF-QUR-001',
    title: 'Surah An-Nisa 4:7 — Obligatory Inheritance Rights for Both Men and Women',
    schoolScope: 'SHARED_SUNNI',
    verificationStatus: SOURCE_BACKED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['ALL-FOUNDATION-01', 'SECONDARY-CLASSICAL-01'],
    phase1Doc: 'docs/phase-1/02-quranic-foundation.md',
  },
  'ILF-QUR-002': {
    id: 'ILF-QUR-002',
    title: 'Surah An-Nisa 4:11 — Shares of Sons, Daughters, Father, and Mother',
    schoolScope: 'HANAFI_MUFTA_BIHI',
    verificationStatus: SOURCE_BACKED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['ALL-FOUNDATION-01', 'CLS-EDITIONS-01'],
    phase1Doc: 'docs/phase-1/02-quranic-foundation.md',
  },
  'ILF-QUR-003': {
    id: 'ILF-QUR-003',
    title: 'Surah An-Nisa 4:12 — Spousal Shares and Kalalah Uterine Siblings',
    schoolScope: 'HANAFI_SPECIFIC',
    verificationStatus: SOURCE_BACKED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['ALL-FOUNDATION-01', 'CLS-EDITIONS-01'],
    phase1Doc: 'docs/phase-1/02-quranic-foundation.md',
  },
  'ILF-QUR-004': {
    id: 'ILF-QUR-004',
    title: 'Surah An-Nisa 4:176 — Kalalah Full and Consanguine Siblings & Grandfather Blocking',
    schoolScope: 'HANAFI_MUFTA_BIHI',
    verificationStatus: SOURCE_BACKED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['ALL-FOUNDATION-01', 'CLS-EDITIONS-01'],
    phase1Doc: 'docs/phase-1/02-quranic-foundation.md',
  },
  'ILF-HAD-001': {
    id: 'ILF-HAD-001',
    title: 'Faraid as Half of Knowledge (Sunan Ibn Majah 2719 — Daif)',
    schoolScope: 'SHARED_SUNNI',
    verificationStatus: SOURCE_BACKED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['ALL-FOUNDATION-01'],
    phase1Doc: 'docs/phase-1/03-hadith-foundation.md',
  },
  'ILF-HAD-002': {
    id: 'ILF-HAD-002',
    title: 'Allocation of Fixed Shares Followed by Nearest Male Agnatic Relative',
    schoolScope: 'SHARED_SUNNI',
    verificationStatus: SOURCE_BACKED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['ALL-FOUNDATION-01'],
    phase1Doc: 'docs/phase-1/03-hadith-foundation.md',
  },
  'ILF-HAD-003': {
    id: 'ILF-HAD-003',
    title: 'No Mutual Inheritance Between Muslim and Non-Muslim',
    schoolScope: 'SHARED_SUNNI',
    verificationStatus: SOURCE_BACKED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['ALL-FOUNDATION-01'],
    phase1Doc: 'docs/phase-1/03-hadith-foundation.md',
  },
  'ILF-HAD-004': {
    id: 'ILF-HAD-004',
    title: 'Exclusion of a Killer from Inheriting from the Victim',
    schoolScope: 'HANAFI_SPECIFIC',
    verificationStatus: PARTIALLY_UNVERIFIED,
    safeguardPolicy: 'BLOCK_AND_REFER_SCHOLAR',
    openQuestionIds: ['QATL-DETAILS-01'],
    phase1Doc: 'docs/phase-1/03-hadith-foundation.md',
  },
  'ILF-HAD-005': {
    id: 'ILF-HAD-005',
    title: 'No Bequest for an Existing Heir and One-Third Wasiyyah Limit',
    schoolScope: 'SHARED_SUNNI',
    verificationStatus: SOURCE_BACKED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['ALL-FOUNDATION-01'],
    phase1Doc: 'docs/phase-1/03-hadith-foundation.md',
  },
  'ILF-HAD-006': {
    id: 'ILF-HAD-006',
    title: 'Confirmation that Two Daughters Receive Two-Thirds (Case of Sad ibn al-Rabi)',
    schoolScope: 'SHARED_SUNNI',
    verificationStatus: SOURCE_BACKED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['ALL-FOUNDATION-01'],
    phase1Doc: 'docs/phase-1/03-hadith-foundation.md',
  },
  'ILF-HAD-007': {
    id: 'ILF-HAD-007',
    title: 'True Grandmother Share of One-Sixth',
    schoolScope: 'SHARED_SUNNI',
    verificationStatus: SOURCE_BACKED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['ALL-FOUNDATION-01'],
    phase1Doc: 'docs/phase-1/03-hadith-foundation.md',
  },
  'ILF-HAD-008': {
    id: 'ILF-HAD-008',
    title: "Son's Daughter Completing Two-Thirds with One Daughter",
    schoolScope: 'SHARED_SUNNI',
    verificationStatus: SOURCE_BACKED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['ALL-FOUNDATION-01'],
    phase1Doc: 'docs/phase-1/03-hadith-foundation.md',
  },
  'ILF-HAD-009': {
    id: 'ILF-HAD-009',
    title: 'Maternal Uncle / Distant Kindred Inheriting in Absence of Primary Heirs',
    schoolScope: 'HANAFI_SPECIFIC',
    verificationStatus: SOURCE_BACKED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['ALL-FOUNDATION-01'],
    phase1Doc: 'docs/phase-1/03-hadith-foundation.md',
  },
  'ILF-HAD-010': {
    id: 'ILF-HAD-010',
    title: 'Prophetic Endorsement of Zayd ibn Thabit Mastery of Faraid',
    schoolScope: 'SHARED_SUNNI',
    verificationStatus: SOURCE_BACKED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['ALL-FOUNDATION-01'],
    phase1Doc: 'docs/phase-1/03-hadith-foundation.md',
  },
  'ILF-HAD-011': {
    id: 'ILF-HAD-011',
    title: 'Settlement of Debts Prior to Executing Bequests',
    schoolScope: 'SHARED_SUNNI',
    verificationStatus: SOURCE_BACKED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['ALL-FOUNDATION-01'],
    phase1Doc: 'docs/phase-1/03-hadith-foundation.md',
  },
  'ILF-HAD-012': {
    id: 'ILF-HAD-012',
    title: 'Verdict of Muadh ibn Jabal on Daughter and Sister',
    schoolScope: 'SHARED_SUNNI',
    verificationStatus: SOURCE_BACKED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['ALL-FOUNDATION-01'],
    phase1Doc: 'docs/phase-1/03-hadith-foundation.md',
  },
  'ILF-TRM-001': {
    id: 'ILF-TRM-001',
    title: 'Fard (Fixed / Prescribed Share)',
    schoolScope: 'SHARED_SUNNI',
    verificationStatus: SOURCE_BACKED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['ALL-FOUNDATION-01'],
    phase1Doc: 'docs/phase-1/05-inheritance-terminology.md',
  },
  'ILF-TRM-002': {
    id: 'ILF-TRM-002',
    title: 'Ashab-ul-Furood (12 Quranic/Sunnah Sharers)',
    schoolScope: 'SHARED_SUNNI',
    verificationStatus: SOURCE_BACKED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['ALL-FOUNDATION-01'],
    phase1Doc: 'docs/phase-1/05-inheritance-terminology.md',
  },
  'ILF-TRM-003': {
    id: 'ILF-TRM-003',
    title: 'Asabah (Agnatic Residuaries)',
    schoolScope: 'SHARED_SUNNI',
    verificationStatus: SOURCE_BACKED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['ALL-FOUNDATION-01'],
    phase1Doc: 'docs/phase-1/05-inheritance-terminology.md',
  },
  'ILF-TRM-004': {
    id: 'ILF-TRM-004',
    title: 'Hijab (Total Exclusion and Partial Reduction)',
    schoolScope: 'SHARED_SUNNI',
    verificationStatus: SOURCE_BACKED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['ALL-FOUNDATION-01'],
    phase1Doc: 'docs/phase-1/05-inheritance-terminology.md',
  },
  'ILF-TRM-005': {
    id: 'ILF-TRM-005',
    title: 'Mahjub (Excluded / Blocked Heir)',
    schoolScope: 'SHARED_SUNNI',
    verificationStatus: SOURCE_BACKED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['ALL-FOUNDATION-01'],
    phase1Doc: 'docs/phase-1/05-inheritance-terminology.md',
  },
  'ILF-TRM-006': {
    id: 'ILF-TRM-006',
    title: 'Awl (Proportional Reduction via Denominator Increase)',
    schoolScope: 'SHARED_SUNNI',
    verificationStatus: SOURCE_BACKED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['ALL-FOUNDATION-01'],
    phase1Doc: 'docs/phase-1/05-inheritance-terminology.md',
  },
  'ILF-TRM-007': {
    id: 'ILF-TRM-007',
    title: 'Radd (Return of Surplus Excluding Spouses)',
    schoolScope: 'HANAFI_SPECIFIC',
    verificationStatus: PARTIALLY_UNVERIFIED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['RADD-SPOUSE-TIERS-01'],
    phase1Doc: 'docs/phase-1/05-inheritance-terminology.md',
  },
  'ILF-TRM-008': {
    id: 'ILF-TRM-008',
    title: 'Tashih (Arithmetic Correction / Integer Normalization)',
    schoolScope: 'SHARED_SUNNI',
    verificationStatus: SOURCE_BACKED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['ALL-FOUNDATION-01'],
    phase1Doc: 'docs/phase-1/05-inheritance-terminology.md',
  },
  'ILF-TRM-009': {
    id: 'ILF-TRM-009',
    title: 'Masalah and Asl al-Masalah (Seven Standard Bases)',
    schoolScope: 'SHARED_SUNNI',
    verificationStatus: SOURCE_BACKED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['ALL-FOUNDATION-01'],
    phase1Doc: 'docs/phase-1/05-inheritance-terminology.md',
  },
  'ILF-TRM-010': {
    id: 'ILF-TRM-010',
    title: 'Sahm (Unit Share / Numerator Portion)',
    schoolScope: 'SHARED_SUNNI',
    verificationStatus: SOURCE_BACKED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['ALL-FOUNDATION-01'],
    phase1Doc: 'docs/phase-1/05-inheritance-terminology.md',
  },
  'ILF-TRM-011': {
    id: 'ILF-TRM-011',
    title: 'Tarikah (Hanafi Estate Definition and Pre-Distribution Order)',
    schoolScope: 'HANAFI_SPECIFIC',
    verificationStatus: SOURCE_BACKED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['ALL-FOUNDATION-01', 'CLS-EDITIONS-01'],
    phase1Doc: 'docs/phase-1/05-inheritance-terminology.md',
  },
  'ILF-CLS-001': {
    id: 'ILF-CLS-001',
    title: 'Foundational Prerequisites and Impediments (Arkan, Asbab, Shurut, Mawani)',
    schoolScope: 'HANAFI_SPECIFIC',
    verificationStatus: PARTIALLY_UNVERIFIED,
    safeguardPolicy: 'BLOCK_AND_REFER_SCHOLAR',
    openQuestionIds: ['QATL-DETAILS-01'],
    phase1Doc: 'docs/phase-1/06-heir-classification.md',
  },
  'ILF-CLS-002': {
    id: 'ILF-CLS-002',
    title: 'Tier 1 — Ashab-ul-Furood (Quranic / Fixed-Share Heirs)',
    schoolScope: 'SHARED_SUNNI',
    verificationStatus: SOURCE_BACKED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['ALL-FOUNDATION-01'],
    phase1Doc: 'docs/phase-1/06-heir-classification.md',
  },
  'ILF-CLS-003': {
    id: 'ILF-CLS-003',
    title: 'Tier 2 — Asabah Nasabiyyah (Blood Agnatic Residuaries)',
    schoolScope: 'HANAFI_SPECIFIC',
    verificationStatus: SOURCE_BACKED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['ALL-FOUNDATION-01'],
    phase1Doc: 'docs/phase-1/06-heir-classification.md',
  },
  'ILF-CLS-004': {
    id: 'ILF-CLS-004',
    title: 'Tiers 3-5 — Asabah Sababiyyah & Radd (Return Excluding Spouses)',
    schoolScope: 'HANAFI_SPECIFIC',
    verificationStatus: SOURCE_BACKED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['ALL-FOUNDATION-01'],
    phase1Doc: 'docs/phase-1/06-heir-classification.md',
  },
  'ILF-CLS-005': {
    id: 'ILF-CLS-005',
    title: 'Tier 6 — Dhawu al-Arham via Ahl al-Qarabah',
    schoolScope: 'HANAFI_SPECIFIC',
    verificationStatus: PARTIALLY_UNVERIFIED,
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    openQuestionIds: ['DHAWU-ARHAM-01'],
    phase1Doc: 'docs/phase-1/06-heir-classification.md',
  },
  'ILF-CLS-006': {
    id: 'ILF-CLS-006',
    title: 'Tiers 7-10 — Subsidiary & Last-Resort Recipients',
    schoolScope: 'HANAFI_SPECIFIC',
    verificationStatus: PARTIALLY_UNVERIFIED,
    safeguardPolicy: 'BLOCK_AND_REFER_SCHOLAR',
    openQuestionIds: ['RADD-SPOUSE-TIERS-01', 'WAQF-UNIVERSAL-LEGATEE-01'],
    phase1Doc: 'docs/phase-1/06-heir-classification.md',
  },
};
