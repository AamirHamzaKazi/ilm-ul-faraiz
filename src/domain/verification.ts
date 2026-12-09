/**
 * Controlled Verification Statuses & Safeguard Policies.
 * Mirrors docs/phase-1/00-research-methodology.md (Section 5) and
 * docs/phase-1/17-open-questions-and-verification.md verbatim.
 */

export type VerificationStatus =
  | 'SOURCE-BACKED (PENDING EDITION/PAGE CITATION & SCHOLARLY REVIEW)'
  | 'PARTIALLY UNVERIFIED (REQUIRES PRIMARY TEXT & SCHOLARLY REVIEW)'
  | 'UNVERIFIED'
  | 'SCHOLARLY VERIFIED';

export type OpenQuestionId =
  | 'ALL-FOUNDATION-01'
  | 'CLS-EDITIONS-01'
  | 'SECONDARY-CLASSICAL-01'
  | 'RADD-SPOUSE-TIERS-01'
  | 'RADD-SPOUSE-EXAMPLE-01'
  | 'WAQF-UNIVERSAL-LEGATEE-01'
  | 'QATL-DETAILS-01'
  | 'DHAWU-ARHAM-01';

export type SchoolScope =
  | 'SHARED_SUNNI'
  | 'HANAFI_SPECIFIC'
  | 'HANAFI_MUFTA_BIHI';

export type SafeguardPolicy =
  | 'ALLOW_WITH_PROVISIONAL_NOTICE'
  | 'BLOCK_AND_REFER_SCHOLAR';

export interface OpenQuestionRecord {
  readonly id: OpenQuestionId;
  readonly summary: string;
  readonly status: VerificationStatus;
  readonly safeguardPolicy: SafeguardPolicy;
  readonly phase1Reference: string;
  readonly sourceReferences?: readonly string[];
}

export const OPEN_QUESTIONS: Readonly<Record<OpenQuestionId, OpenQuestionRecord>> = {
  'ALL-FOUNDATION-01': {
    id: 'ALL-FOUNDATION-01',
    summary:
      'Formal review and sign-off by a qualified Hanafi scholar (Mufti / Faraid specialist) on Phase 1 baseline (01-06).',
    status: 'PARTIALLY UNVERIFIED (REQUIRES PRIMARY TEXT & SCHOLARLY REVIEW)',
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    phase1Reference: 'docs/phase-1/17-open-questions-and-verification.md',
  },
  'CLS-EDITIONS-01': {
    id: 'CLS-EDITIONS-01',
    summary:
      'Exact Arabic print edition volume, page, and publisher citations for Al-Mukhtasar al-Quduri, Al-Sirajiyyah/Al-Sharifiyyah, Al-Durr al-Mukhtar, Qurrat Uyun al-Akhyar, and Al-Hidayah.',
    status: 'UNVERIFIED',
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    phase1Reference: 'docs/phase-1/17-open-questions-and-verification.md',
  },
  'SECONDARY-CLASSICAL-01': {
    id: 'SECONDARY-CLASSICAL-01',
    summary:
      'Direct primary-text verification of Al-Mabsut, Badai al-Sanai, Al-Fatawa al-Hindiyyah, and Ahkam al-Quran.',
    status: 'UNVERIFIED',
    safeguardPolicy: 'ALLOW_WITH_PROVISIONAL_NOTICE',
    phase1Reference: 'docs/phase-1/17-open-questions-and-verification.md',
  },
  'RADD-SPOUSE-TIERS-01': {
    id: 'RADD-SPOUSE-TIERS-01',
    summary:
      'Exact precedence between later Hanafi mutaakhkhirun fatwa permitting Radd to a sole surviving spouse and Tiers 7-9 (Mawla al-Muwalah, Muqarr Lahu, Universal Legatee).',
    status: 'PARTIALLY UNVERIFIED (REQUIRES PRIMARY TEXT & SCHOLARLY REVIEW)',
    safeguardPolicy: 'BLOCK_AND_REFER_SCHOLAR',
    phase1Reference: 'docs/phase-1/17-open-questions-and-verification.md',
  },
  'RADD-SPOUSE-EXAMPLE-01': {
    id: 'RADD-SPOUSE-EXAMPLE-01',
    summary:
      'Phase 1 gives conflicting spouse shares in the wife-and-daughter Radd example: 05 says 1/4 while 02 prescribes 1/8 when descendants exist.',
    status: 'PARTIALLY UNVERIFIED (REQUIRES PRIMARY TEXT & SCHOLARLY REVIEW)',
    safeguardPolicy: 'BLOCK_AND_REFER_SCHOLAR',
    phase1Reference: 'docs/phase-1/17-open-questions-and-verification.md',
    sourceReferences: Object.freeze([
      'docs/phase-1/02-quranic-foundation.md',
      'docs/phase-1/05-inheritance-terminology.md',
      'docs/phase-1/17-open-questions-and-verification.md',
    ]),
  },
  'WAQF-UNIVERSAL-LEGATEE-01': {
    id: 'WAQF-UNIVERSAL-LEGATEE-01',
    summary:
      'Whether Tier 9 (Al-Musa Lahu bi-Jami al-Mal beyond 1/3 when Tiers 1-8 are absent) applies identically to a charitable trust/waqf or strictly to a specific legal recipient.',
    status: 'UNVERIFIED',
    safeguardPolicy: 'BLOCK_AND_REFER_SCHOLAR',
    phase1Reference: 'docs/phase-1/17-open-questions-and-verification.md',
  },
  'QATL-DETAILS-01': {
    id: 'QATL-DETAILS-01',
    summary:
      'Exact Hanafi boundaries of homicide barring inheritance (minor/insane killer, indirect causation tasabbub, qatl al-khata vs. qatl bi-haqq).',
    status: 'PARTIALLY UNVERIFIED (REQUIRES PRIMARY TEXT & SCHOLARLY REVIEW)',
    safeguardPolicy: 'BLOCK_AND_REFER_SCHOLAR',
    phase1Reference: 'docs/phase-1/17-open-questions-and-verification.md',
  },
  'DHAWU-ARHAM-01': {
    id: 'DHAWU-ARHAM-01',
    summary:
      'Intra-Hanafi disagreement between Imam Abu Yusuf and Imam Muhammad al-Shaybani within Ahl al-Qarabah across all 4 asnaf of Dhawu al-Arham.',
    status: 'PARTIALLY UNVERIFIED (REQUIRES PRIMARY TEXT & SCHOLARLY REVIEW)',
    safeguardPolicy: 'BLOCK_AND_REFER_SCHOLAR',
    phase1Reference: 'docs/phase-1/17-open-questions-and-verification.md',
  },
};
