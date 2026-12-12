import type { Rational } from '@/lib/math/rational';
import type { DeceasedGender, HeirId } from './heirs';
import type { RuleId } from './rules';
import type { OpenQuestionId, VerificationStatus } from './verification';

export const SUPPORTED_CURRENCIES = [
  'USD',
  'INR',
  'PKR',
  'GBP',
  'EUR',
  'SAR',
  'AED',
] as const;

export type CurrencyCode = (typeof SUPPORTED_CURRENCIES)[number];

export interface EstateInput {
  readonly currency: CurrencyCode;
  /** Stored as non-negative integer minor units (e.g., cents). */
  readonly grossEstateMinorUnits: bigint;
  /** Rights attached to specific assets (e.g., rahn), deducted FIRST. */
  readonly securedAssetRightsMinorUnits: bigint;
  readonly funeralExpensesMinorUnits: bigint;
  readonly humanDebtsMinorUnits: bigint;
  /** Voluntary bequest to non-heirs; subject to 1/3 cap absent heir consent. */
  readonly wasiyyahNonHeirMinorUnits: bigint;
  readonly heirsConsentedToExcessWasiyyah: boolean;
}

export interface NetEstateBreakdown {
  readonly currency: CurrencyCode;
  readonly grossEstateMinorUnits: bigint;
  readonly securedAssetRightsMinorUnits: bigint;
  readonly unencumberedEstateMinorUnits: bigint;
  readonly funeralExpensesMinorUnits: bigint;
  readonly humanDebtsMinorUnits: bigint;
  readonly postDebtEstateMinorUnits: bigint;
  readonly executableWasiyyahMinorUnits: bigint;
  readonly wasiyyahCappedAtOneThird: boolean;
  readonly netDistributableMinorUnits: bigint;
}

export interface HeirImpedimentFlags {
  readonly differenceOfReligionCount: number;
  readonly directUnlawfulHomicideCount: number;
  /** Optional count of claimants with disputed homicide boundaries (minor/insane, tasabbub, self-defense — QATL-DETAILS-01). */
  readonly disputedHomicideCount?: number;
}

export interface HeirInputEntry {
  readonly heirId: HeirId;
  readonly count: number;
  /** Generational depth (e.g., 2 = son's child, 3 = son's son's child). */
  readonly depth?: number;
  readonly impediments?: HeirImpedimentFlags;
}

export interface SpecialCaseFlags {
  readonly unbornFetusHaml: boolean;
  readonly missingPersonMafqud: boolean;
  readonly ambiguousSexKhuntha: boolean;
  readonly deathbedDivorceTalaqAlFarar: boolean;
  readonly simultaneousDeathsGharqaHadma: boolean;
  readonly chainedDeathsMunasakhah: boolean;
  readonly homicideBoundaryDispute: boolean;
  readonly waqfUniversalBequest: boolean;
}

export type EligibilityStatus =
  | 'ELIGIBLE_FARD'
  | 'ELIGIBLE_ASABAH'
  | 'ELIGIBLE_DUAL'
  | 'ELIGIBLE_RADD'
  | 'ELIGIBLE_DHAWU_AL_ARHAM'
  | 'MAHJUB_NUQSAN'
  | 'MAHJUB_HIRMAN'
  | 'MAHRUM'
  | 'RESIDUE_EXHAUSTED'
  | 'SAFEGUARD_BLOCKED';

export interface EligibilityRecord {
  readonly heirId: HeirId;
  readonly depth?: number;
  readonly inputCount: number;
  readonly unimpededCount: number;
  readonly eligibleCount: number;
  readonly mahrumCount: number;
  readonly isEligible: boolean;
  readonly capacity: InheritanceCapacity | null;
  readonly status: EligibilityStatus;
  readonly arabicTerm: string;
  readonly reasonEnglish: string;
  readonly blockedOrReducedBy: readonly HeirId[];
  readonly ruleIds: readonly RuleId[];
  readonly sourceReferences: readonly string[];
  readonly verificationStatus: VerificationStatus;
}

export type QueuedSafeguardCode =
  | 'QUEUED_SPECIAL_CASE'
  | 'QUEUED_RAHN_DEFICIENCY_PRIORITY'
  | 'QUEUED_COMPETING_RAHN_CLAIMS'
  | 'QUEUED_DEBT_PRIORITY_DISPUTE'
  | 'QUEUED_INSOLVENT_MULTI_CREDITOR_GARNISHMENT'
  | 'QUEUED_PARTIAL_HEIR_CONSENT'
  | 'QUEUED_MULTI_WASIYYAH_COMPETITION'
  | 'QUEUED_HAML_UNBORN_FETUS'
  | 'QUEUED_MAFQUD_MISSING_PERSON'
  | 'QUEUED_KHUNTHA_AMBIGUOUS_SEX'
  | 'QUEUED_TALAQ_AL_FARAR'
  | 'QUEUED_SIMULTANEOUS_DEATHS'
  | 'QUEUED_MUNASAKHAH_CHAINED_DEATHS'
  | 'QUEUED_HIGHER_DEGREE_GRANDMOTHER'
  | 'UNSUPPORTED_FARAIZ_SCENARIO'
  | 'FARAIZ_INVARIANT_FAILURE'
  | 'QUEUED_BAYT_AL_MAL_ESCHEAT';

export interface SafeguardNotice {
  readonly code: OpenQuestionId | QueuedSafeguardCode;
  readonly title: string;
  readonly message: string;
  readonly verificationStatus: VerificationStatus;
  readonly requiresScholarReferral: boolean;
  readonly sourceReferences?: readonly string[];
}

export interface EligibilityReport {
  readonly records: readonly EligibilityRecord[];
  readonly eligibleHeirs: readonly EligibilityRecord[];
  readonly blockedHeirs: readonly EligibilityRecord[];
  readonly reducedHeirs: readonly EligibilityRecord[];
  readonly mahrumClaimants: readonly EligibilityRecord[];
  readonly scholarReviewRecords: readonly EligibilityRecord[];
  readonly safeguardNotices: readonly SafeguardNotice[];
  readonly hasBlockingSafeguard: boolean;
  readonly triggeredRuleIds: readonly RuleId[];
}

export type AdjustmentType = 'EXACT' | 'AWL' | 'RADD' | 'PURE_ASABAH';

export type InheritanceCapacity =
  | 'FARD'
  | 'ASABAH_BI_NAFSIHI'
  | 'ASABAH_BI_GHAYRIHI'
  | 'ASABAH_MAA_AL_GHAYR'
  | 'FARD_AND_ASABAH'
  | 'FARD_AND_RADD'
  | 'DHAWU_AL_ARHAM';

export interface HeirDistributionLine {
  readonly heirId: HeirId;
  readonly count: number;
  readonly capacity: InheritanceCapacity;
  readonly groupFraction: Rational;
  readonly perPersonFraction: Rational;
  readonly groupSiham: bigint;
  readonly perPersonSahm: bigint;
  readonly groupMinorUnits: bigint;
  readonly perPersonMinorUnits: bigint;
  readonly ruleIds: readonly RuleId[];
}

export interface CalculationStepTrace {
  readonly stepNumber: number;
  readonly title: string;
  readonly detail: string;
  readonly ruleIds: readonly RuleId[];
}

export interface CalculationInput {
  readonly deceasedGender: DeceasedGender;
  readonly estate: EstateInput;
  readonly heirs: readonly HeirInputEntry[];
  readonly specialCases: SpecialCaseFlags;
}

export type CalculationResult =
  | {
      readonly status: 'BLOCKED_SAFEGUARD';
      readonly netEstate: NetEstateBreakdown;
      readonly eligibilityReport: EligibilityReport;
      readonly safeguardNotices: readonly SafeguardNotice[];
      readonly trace: readonly CalculationStepTrace[];
    }
  | {
      readonly status: 'ZERO_NET_ESTATE';
      readonly netEstate: NetEstateBreakdown;
      readonly eligibilityReport: EligibilityReport;
      readonly trace: readonly CalculationStepTrace[];
    }
  | {
      readonly status: 'COMPLETED';
      readonly netEstate: NetEstateBreakdown;
      readonly eligibilityReport: EligibilityReport;
      readonly aslAlMasalah: bigint;
      readonly adjustmentType: AdjustmentType;
      readonly adjustedBase: bigint;
      readonly juzAlSahm: bigint;
      readonly tashihBase: bigint;
      readonly distributions: readonly HeirDistributionLine[];
      readonly remainderMinorUnits: bigint;
      readonly trace: readonly CalculationStepTrace[];
      readonly triggeredRuleIds: readonly RuleId[];
    };
