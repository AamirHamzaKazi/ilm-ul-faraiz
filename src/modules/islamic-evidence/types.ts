import type { RuleId, VerificationStatus } from '@/domain';

export interface QuranicVerseEvidence {
  readonly ruleId: RuleId;
  readonly surahNumber: 4;
  readonly ayahNumber: 7 | 11 | 12 | 176;
  readonly referenceLabel: string;
  readonly arabicUthmani: string;
  readonly englishSahihInternational: string;
  readonly legalClarificationNote?: string;
  readonly hanafiKeyPoints: readonly string[];
  readonly scholarlyDisagreements: readonly string[];
  readonly verificationStatus: VerificationStatus;
}

export type HadithGradingCategory =
  | 'SAHIH'
  | 'HASAN_SAHIH'
  | 'HASAN'
  | 'MIXED_INCLUDING_DAIF'
  | 'DAIF';

export interface HadithReferenceEntry {
  readonly collection: string;
  readonly hadithNumbers: string;
  readonly grading: string;
}

export interface HadithEvidence {
  readonly ruleId: RuleId;
  readonly title: string;
  readonly references: readonly HadithReferenceEntry[];
  readonly gradingCategory: HadithGradingCategory;
  readonly gradingSummary: string;
  readonly arabicText: string;
  readonly englishTranslation: string;
  readonly hanafiApplication: string;
  readonly classicalHanafiSources: readonly string[];
  readonly verificationStatus: VerificationStatus;
}
